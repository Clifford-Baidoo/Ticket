import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { redirect } from 'next/navigation'
// import { addComment, updateTicketStatus } from './actions' // To be implemented

export default async function AgentTicketDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  // Get ticket
  const { data: ticket } = await supabase
    .from('tickets')
    .select('*, categories(name), profiles!tickets_requester_id_fkey(full_name, email)')
    .eq('id', id)
    .single()

  if (!ticket) {
    redirect('/agent')
  }

  // Get comments
  const { data: comments } = await supabase
    .from('comments')
    .select('*, profiles(full_name, role)')
    .eq('ticket_id', id)
    .order('created_at', { ascending: true })

  return (
    <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-6">
      
      {/* Main Conversation Area */}
      <div className="flex-1 space-y-6">
        <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-sm font-semibold text-[--color-primary]">{ticket.ticket_number}</span>
            <span className="px-2 py-1 text-xs font-semibold rounded bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-gray-300">{ticket.status}</span>
          </div>
          <h1 className="text-2xl font-bold mb-4">{ticket.title}</h1>
          <div className="prose dark:prose-invert max-w-none text-gray-700 dark:text-gray-300">
            <p className="whitespace-pre-wrap">{ticket.description}</p>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Conversation</h3>
          {comments?.map(comment => (
            <div key={comment.id} className={`p-4 rounded-lg border ${comment.is_internal ? 'bg-yellow-50 dark:bg-yellow-900/10 border-yellow-200 dark:border-yellow-900/30' : 'bg-white dark:bg-zinc-900 border-gray-200 dark:border-zinc-800'} shadow-sm`}>
              <div className="flex justify-between mb-2">
                <span className="font-semibold text-sm">
                  {comment.profiles?.full_name} 
                  {comment.is_internal && <span className="ml-2 text-xs bg-yellow-200 text-yellow-800 px-1 py-0.5 rounded">Internal Note</span>}
                </span>
                <span className="text-xs text-gray-500">{new Date(comment.created_at).toLocaleString()}</span>
              </div>
              <p className="whitespace-pre-wrap text-sm text-gray-700 dark:text-gray-300">{comment.body}</p>
            </div>
          ))}
        </div>

        {/* Reply Form */}
        <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-4 shadow-sm">
          <form className="space-y-4">
            <input type="hidden" name="ticket_id" value={ticket.id} />
            <textarea 
              name="body" 
              rows={4} 
              placeholder="Type your reply here..." 
              required
              className="w-full border dark:border-zinc-700 rounded p-3 bg-transparent focus:ring-2 focus:ring-[--color-primary] outline-none"
            ></textarea>
            
            <div className="flex items-center justify-between">
              <label className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                <input type="checkbox" name="is_internal" value="true" className="rounded border-gray-300 dark:border-zinc-700 text-[--color-primary] focus:ring-[--color-primary]" />
                <span>Internal Comment (visible to agents only)</span>
              </label>
              <button type="submit" className="bg-[--color-primary] text-white px-6 py-2 rounded font-medium hover:opacity-90">
                Post Reply
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Sidebar Properties */}
      <div className="w-full md:w-80 space-y-6">
        <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-5 shadow-sm">
          <h3 className="font-semibold border-b dark:border-zinc-800 pb-2 mb-4 text-[--color-primary]">Ticket Properties</h3>
          
          <form className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase">Status</label>
              <select name="status" defaultValue={ticket.status} className="mt-1 w-full border dark:border-zinc-700 rounded py-1 px-2 text-sm bg-transparent">
                <option value="new">New</option>
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="pending">Pending</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>
            
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase">Priority</label>
              <select name="priority" defaultValue={ticket.priority} className="mt-1 w-full border dark:border-zinc-700 rounded py-1 px-2 text-sm bg-transparent">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            
            <button type="submit" className="w-full bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-gray-300 border dark:border-zinc-700 py-1.5 rounded text-sm font-medium hover:bg-gray-200 dark:hover:bg-zinc-700">
              Update Properties
            </button>
          </form>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-5 shadow-sm">
          <h3 className="font-semibold border-b dark:border-zinc-800 pb-2 mb-4 text-[--color-primary]">Contact Info</h3>
          <div className="space-y-2 text-sm">
            <div>
              <span className="text-gray-500 block text-xs">Name</span>
              <span className="font-medium">{ticket.profiles?.full_name}</span>
            </div>
            <div>
              <span className="text-gray-500 block text-xs">Email</span>
              <span className="text-blue-600 dark:text-blue-400 break-all">{ticket.profiles?.email}</span>
            </div>
          </div>
        </div>
      </div>
      
    </div>
  )
}
