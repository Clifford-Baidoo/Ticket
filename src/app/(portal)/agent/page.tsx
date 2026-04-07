import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { redirect } from 'next/navigation'

export default async function AgentDashboard({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user?.id).single()

  if (profile?.role !== 'agent' && profile?.role !== 'admin') {
    redirect('/dashboard')
  }

  const { status } = await searchParams
  
  let query = supabase.from('tickets').select('*, categories(name), profiles!tickets_requester_id_fkey(full_name)').order('created_at', { ascending: false })
  
  if (status) {
    query = query.eq('status', status)
  }

  const { data: tickets } = await query

  // Stats
  const { count: openCount } = await supabase.from('tickets').select('id', { count: 'exact' }).eq('status', 'open')
  const { count: criticalCount } = await supabase.from('tickets').select('id', { count: 'exact' }).eq('priority', 'critical')
  const { count: resolvedCount } = await supabase.from('tickets').select('id', { count: 'exact' }).eq('status', 'resolved')

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Agent Dashboard</h1>
          <p className="text-gray-500 mt-1">Manage all support tickets and workflows.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
         <div className="bg-white dark:bg-zinc-900 border dark:border-zinc-800 rounded-lg p-4 shadow-sm">
           <h3 className="text-gray-500 text-sm font-medium">Open Tickets</h3>
           <p className="text-3xl font-bold text-[--color-primary]">{openCount || 0}</p>
         </div>
         <div className="bg-white dark:bg-zinc-900 border dark:border-zinc-800 rounded-lg p-4 shadow-sm">
           <h3 className="text-gray-500 text-sm font-medium">Critical Priority</h3>
           <p className="text-3xl font-bold text-red-600">{criticalCount || 0}</p>
         </div>
         <div className="bg-white dark:bg-zinc-900 border dark:border-zinc-800 rounded-lg p-4 shadow-sm">
           <h3 className="text-gray-500 text-sm font-medium">To Be Assigned</h3>
           <p className="text-3xl font-bold text-orange-500">-</p>
         </div>
         <div className="bg-white dark:bg-zinc-900 border dark:border-zinc-800 rounded-lg p-4 shadow-sm">
           <h3 className="text-gray-500 text-sm font-medium">Resolved (Total)</h3>
           <p className="text-3xl font-bold text-green-600">{resolvedCount || 0}</p>
         </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg overflow-hidden shadow-sm">
        <div className="p-4 border-b dark:border-zinc-800 flex gap-2">
          <Link href="/agent" className={`px-3 py-1 rounded ${!status ? 'bg-gray-200 dark:bg-zinc-800 font-medium' : 'hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-600 dark:text-gray-400'}`}>All</Link>
          <Link href="/agent?status=open" className={`px-3 py-1 rounded ${status === 'open' ? 'bg-green-100 text-green-800 font-medium' : 'hover:bg-green-50 text-gray-600'}`}>Open</Link>
          <Link href="/agent?status=pending" className={`px-3 py-1 rounded ${status === 'pending' ? 'bg-yellow-100 text-yellow-800 font-medium' : 'hover:bg-yellow-50 text-gray-600'}`}>Pending</Link>
          <Link href="/agent?status=resolved" className={`px-3 py-1 rounded ${status === 'resolved' ? 'bg-gray-200 dark:bg-zinc-800 font-medium text-gray-900 dark:text-white' : 'hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-600 dark:text-gray-400'}`}>Resolved</Link>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-zinc-800">
            <thead className="bg-gray-50 dark:bg-zinc-950">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ticket #</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title & Requester</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Priority</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-zinc-900 divide-y divide-gray-200 dark:divide-zinc-800">
              {tickets && tickets.length > 0 ? (
                tickets.map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-gray-50 dark:hover:bg-zinc-800">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-[--color-primary]">
                      <Link href={`/agent/tickets/${ticket.id}`}>{ticket.ticket_number || '...'}</Link>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium line-clamp-1">{ticket.title}</div>
                      <div className="text-xs text-gray-500">{ticket.profiles?.full_name || 'Unknown User'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {ticket.categories?.name || 'Unknown'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                        ${ticket.priority === 'critical' ? 'bg-red-100 text-red-800' : 
                          ticket.priority === 'high' ? 'bg-orange-100 text-orange-800' : 
                          ticket.priority === 'medium' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                        {ticket.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 dark:bg-zinc-800 border dark:border-zinc-700 text-gray-700 dark:text-gray-300">
                        {ticket.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-500">
                    No tickets found matching criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
