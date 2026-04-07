import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { redirect } from 'next/navigation'

export default async function AdminDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user?.id).single()

  if (profile?.role !== 'admin') {
    redirect('/dashboard') // fallback to regular dashboard
  }

  // Admin sees overview and management lists (Agents, Categories, Workflows)
  const { data: agents } = await supabase.from('profiles').select('*').in('role', ['agent', 'admin'])
  const { data: categories } = await supabase.from('categories').select('*').order('name')

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-gray-500 mt-2">Platform configuration and staff management.</p>
      </div>

      {/* Agents Section */}
      <section className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg shadow-sm overflow-hidden">
        <div className="p-4 border-b dark:border-zinc-800 flex justify-between items-center bg-gray-50 dark:bg-zinc-950">
          <h2 className="text-lg font-semibold text-[--color-primary]">Staff / Agents</h2>
          <button className="text-sm bg-[--color-primary] text-white px-3 py-1.5 rounded hover:opacity-90">+ Invite Staff</button>
        </div>
        <table className="min-w-full divide-y divide-gray-200 dark:divide-zinc-800">
          <thead className="bg-white dark:bg-zinc-900">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-zinc-800">
            {agents?.map(agent => (
              <tr key={agent.id} className="hover:bg-gray-50 dark:hover:bg-zinc-800">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{agent.full_name || 'Pending'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{agent.email}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm capitalize">{agent.role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Categories Section */}
      <section className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg shadow-sm overflow-hidden">
        <div className="p-4 border-b dark:border-zinc-800 flex justify-between items-center bg-gray-50 dark:bg-zinc-950">
          <h2 className="text-lg font-semibold text-[--color-primary]">IT Categories</h2>
          <button className="text-sm bg-[--color-primary] text-white px-3 py-1.5 rounded hover:opacity-90">+ Add Category</button>
        </div>
        <table className="min-w-full divide-y divide-gray-200 dark:divide-zinc-800">
          <thead className="bg-white dark:bg-zinc-900">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-zinc-800">
            {categories?.map(cat => (
              <tr key={cat.id} className="hover:bg-gray-50 dark:hover:bg-zinc-800">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{cat.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{cat.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

    </div>
  )
}
