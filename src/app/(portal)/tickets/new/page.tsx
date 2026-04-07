import { createClient } from '@/lib/supabase/server'
import { submitTicket } from './actions'

export default async function NewTicketPage() {
  const supabase = await createClient()
  const { data: categories } = await supabase.from('categories').select('*').order('name')

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Submit a New Ticket</h1>
        <p className="text-gray-500 mt-2">Please describe your issue in detail so we can help you as quickly as possible.</p>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-6 shadow-sm">
        <form action={submitTicket} className="space-y-6">
          <div>
            <label htmlFor="title" className="block text-sm font-medium mb-1">Issue Title <span className="text-red-500">*</span></label>
            <input 
              required
              id="title"
              name="title"
              type="text"
              placeholder="E.g., Cannot connect to UMaT Wi-Fi"
              className="w-full border dark:border-zinc-700 rounded-lg px-4 py-2 bg-transparent focus:ring-2 focus:ring-[--color-primary] outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="category_id" className="block text-sm font-medium mb-1">Category <span className="text-red-500">*</span></label>
              <select 
                required
                id="category_id"
                name="category_id"
                className="w-full border dark:border-zinc-700 rounded-lg px-4 py-2 bg-transparent focus:ring-2 focus:ring-[--color-primary] outline-none"
              >
                <option value="">Select a category</option>
                {categories?.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="priority" className="block text-sm font-medium mb-1">Priority</label>
              <select 
                id="priority"
                name="priority"
                className="w-full border dark:border-zinc-700 rounded-lg px-4 py-2 bg-transparent focus:ring-2 focus:ring-[--color-primary] outline-none"
              >
                <option value="low">Low (General inquiries)</option>
                <option value="medium">Medium (Annoying issues)</option>
                <option value="high">High (Unable to work)</option>
                <option value="critical">Critical (System down)</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium mb-1">Description <span className="text-red-500">*</span></label>
            <textarea 
              required
              id="description"
              name="description"
              rows={6}
              placeholder="Provide as much detail as possible..."
              className="w-full border dark:border-zinc-700 rounded-lg px-4 py-2 bg-transparent focus:ring-2 focus:ring-[--color-primary] outline-none"
            ></textarea>
          </div>

          <div className="flex justify-end pt-4 border-t border-gray-200 dark:border-zinc-800">
            <button 
              type="submit" 
              className="bg-[--color-primary] text-white px-6 py-2 rounded-lg font-medium hover:opacity-90"
            >
              Submit Ticket
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
