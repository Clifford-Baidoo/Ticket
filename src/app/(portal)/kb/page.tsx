import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function KnowledgeBasePage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const supabase = await createClient()
  const { q } = await searchParams
  
  let query = supabase.from('kb_articles').select('*').order('view_count', { ascending: false })
  
  if (q) {
    query = query.ilike('title', `%${q}%`)
  }

  const { data: articles } = await query

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Knowledge Base</h1>
        <p className="text-gray-500 mt-2">Search our articles before creating a ticket to find quick solutions to common IT problems.</p>
      </div>

      <form className="flex gap-2">
        <input 
          type="search" 
          name="q" 
          defaultValue={q}
          placeholder="Search for articles (e.g., Wi-Fi, password)..." 
          className="flex-1 p-3 border rounded-lg focus:ring-2 focus:ring-[--color-primary] outline-none dark:bg-zinc-900 border-gray-300 dark:border-zinc-700" 
        />
        <button type="submit" className="px-6 bg-[--color-primary] text-white rounded-lg hover:opacity-90 font-medium">
          Search
        </button>
      </form>

      <div className="space-y-4">
        {articles && articles.length > 0 ? (
          articles.map((article) => (
            <div key={article.id} className="p-6 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg shadow-sm">
              <h2 className="text-xl font-semibold mb-2">{article.title}</h2>
              <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">{article.content}</p>
              <Link href={`/kb/${article.id}`} className="text-[--color-primary] font-medium hover:underline">
                Read full article &rarr;
              </Link>
            </div>
          ))
        ) : (
          <div className="text-center py-12 text-gray-500 bg-white dark:bg-zinc-900 rounded-lg border border-dashed border-gray-300 dark:border-zinc-700">
            {q ? (
               `No articles found matching "${q}". Try a different search term or create a ticket.`
            ) : "No articles published yet."}
          </div>
        )}
      </div>
    </div>
  )
}
