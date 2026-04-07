'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export async function submitTicket(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const newTicket = {
    title: formData.get('title') as string,
    description: formData.get('description') as string,
    category_id: formData.get('category_id') as string,
    priority: formData.get('priority') as string,
    requester_id: user.id,
    status: 'new'
  }

  const { data, error } = await supabase.from('tickets').insert(newTicket).select().single()

  if (error) {
    console.error('Error creating ticket:', error)
    // could return error to client in a complex implementation
    // for now we will just redirect to dashboard
  }

  revalidatePath('/dashboard')
  redirect('/dashboard')
}
