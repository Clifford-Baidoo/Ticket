import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/login')
  }

  // Get user profile to check role
  const { data: profile } = await supabase.from('profiles').select('role, full_name, email').eq('id', user.id).single()

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-zinc-950 text-foreground">
      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-zinc-900 border-r border-gray-200 dark:border-zinc-800 flex flex-col">
        <div className="p-6">
          <h2 className="text-xl font-bold text-[--color-primary]">UMaT Helpdesk</h2>
          <span className="text-xs uppercase font-semibold tracking-wider text-gray-500 mt-1 block">Portal</span>
        </div>
        
        <nav className="flex-1 px-4 space-y-2">
          <Link href="/dashboard" className="block px-3 py-2 rounded-md hover:bg-gray-100 dark:hover:bg-zinc-800 font-medium">
            My Tickets
          </Link>
          <Link href="/dashboard/tickets/new" className="block px-3 py-2 rounded-md hover:bg-gray-100 dark:hover:bg-zinc-800 font-medium text-[--color-primary]">
            + Submit New Ticket
          </Link>
          <Link href="/kb" className="block px-3 py-2 rounded-md hover:bg-gray-100 dark:hover:bg-zinc-800 font-medium">
            Knowledge Base
          </Link>
          
          {profile?.role === 'agent' || profile?.role === 'admin' ? (
            <>
              <div className="pt-4 mt-4 border-t border-gray-200 dark:border-zinc-800">
                <span className="text-xs font-semibold text-gray-500 px-3 uppercase">Staff Area</span>
                <Link href="/agent" className="block mt-2 px-3 py-2 rounded-md hover:bg-gray-100 dark:hover:bg-zinc-800 font-medium text-[--color-secondary]">
                  Agent Dashboard
                </Link>
              </div>
            </>
          ) : null}
        </nav>

        <div className="p-4 border-t border-gray-200 dark:border-zinc-800">
          <div className="text-sm font-medium">{profile?.full_name || 'User'}</div>
          <div className="text-xs text-gray-500 truncate">{profile?.email || user.email}</div>
          <form action="/auth/signout" method="post" className="mt-2">
            <button type="submit" className="text-xs text-red-600 hover:text-red-700 font-medium">Sign out</button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-8">
        {children}
      </main>
    </div>
  )
}
