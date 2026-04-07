import { login, signup } from './actions'

export default async function LoginPage({ 
  searchParams 
}: { 
  searchParams: Promise<{ message?: string; error?: string }> 
}) {
  const params = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-background text-foreground">
      <div className="w-full max-w-md p-8 space-y-6 bg-white dark:bg-zinc-900 rounded-lg shadow-md border dark:border-zinc-800">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-[--color-primary]">UMaT</h1>
          <h2 className="text-xl font-semibold mt-1">IT Helpdesk</h2>
          <p className="text-sm text-gray-500 mt-2">Sign in to your account</p>
        </div>

        {params?.error && (
          <div className="p-3 bg-red-100 text-red-700 text-sm rounded">
            {params.error}
          </div>
        )}
        
        {params?.message && (
          <div className="p-3 bg-green-100 text-green-700 text-sm rounded">
            {params.message}
          </div>
        )}

        <form className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="email">Email (@umat.edu.gh)</label>
            <input 
              className="w-full border dark:border-zinc-700 rounded px-3 py-2 bg-transparent focus:ring-2 focus:ring-[--color-primary] outline-none" 
              id="email" 
              name="email" 
              type="email" 
              placeholder="id@umat.edu.gh"
              required 
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="password">Password</label>
            <input 
              className="w-full border dark:border-zinc-700 rounded px-3 py-2 bg-transparent focus:ring-2 focus:ring-[--color-primary] outline-none" 
              id="password" 
              name="password" 
              type="password" 
              required 
            />
          </div>
          <div className="flex gap-4 mt-6 pt-2">
            <button 
              formAction={login} 
              className="flex-1 bg-[--color-primary] text-white py-2 rounded focus:ring-2 focus:ring-offset-2 focus:ring-[--color-primary] hover:opacity-90 transition"
            >
              Log in
            </button>
            <button 
              formAction={signup} 
              className="flex-1 bg-[--color-secondary] text-white py-2 rounded focus:ring-2 focus:ring-offset-2 focus:ring-[--color-secondary] hover:opacity-90 transition"
            >
              Sign up
            </button>
          </div>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300 dark:border-zinc-700"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white dark:bg-zinc-900 text-gray-500">Or continue with</span>
            </div>
          </div>

          <button 
            type="button"
            className="w-full flex items-center justify-center gap-3 py-2 px-4 border border-gray-300 dark:border-zinc-700 rounded shadow-sm bg-white dark:bg-zinc-800 text-sm font-medium hover:bg-gray-50 dark:hover:bg-zinc-700 transition"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Sign in with UMaT Workspace
          </button>
        </form>
      </div>
    </div>
  )
}
