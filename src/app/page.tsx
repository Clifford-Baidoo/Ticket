import Link from 'next/link'

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="px-6 py-4 border-b flex justify-between items-center bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800">
        <h1 className="text-xl font-bold text-[--color-primary]">UMaT Helpdesk</h1>
        <nav>
          <Link href="/login" className="px-4 py-2 bg-[--color-secondary] text-white rounded font-medium hover:opacity-90">
            Sign In
          </Link>
        </nav>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-6">
        <div className="space-y-2">
          <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            IT Support, Simplified.
          </h2>
          <p className="max-w-2xl mx-auto text-lg text-gray-600 dark:text-gray-400">
            Welcome to the University of Mines and Technology IT Helpdesk. Sign in with your UMaT account to submit tickets, check system statuses, or read knowledge base articles.
          </p>
        </div>

        <div className="flex justify-center gap-4">
          <Link href="/login" className="px-6 py-3 border border-transparent text-base font-medium rounded shadow-sm text-white bg-[--color-primary] hover:opacity-90">
            Student / Staff Login
          </Link>
          <Link href="/login" className="px-6 py-3 border text-base font-medium rounded shadow-sm border-[--color-primary] text-[--color-primary] dark:text-white dark:border-white hover:bg-gray-50 dark:hover:bg-zinc-800">
            Agent Portal
          </Link>
        </div>
      </main>

      <footer className="py-6 text-center text-sm text-gray-500 border-t border-zinc-200 dark:border-zinc-800">
        &copy; {new Date().getFullYear()} University of Mines and Technology. All Rights Reserved.
      </footer>
    </div>
  )
}
