import { createClient } from '@supabase/supabase-js'

// These two values come from the .env.local file.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// Only a publishable key is safe in a website, so any other kind is ignored.
const isReady = Boolean(url && key?.startsWith('sb_publishable_'))

export const supabase = isReady ? createClient(url, key) : null

// Row Level Security in the database decides which rows visitors can read.
export async function loadFaqs() {
  const { data, error } = await supabase
    .from('faq_entries')
    .select('id, question, answer')
    .order('id')

  if (error) throw error
  return data
}

const requestColumns = 'id, subject, details, status, created_at'

// The database returns only the logged-in person's own requests.
export async function loadRequests() {
  const { data, error } = await supabase
    .from('support_requests')
    .select(requestColumns)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

// The database fills in who sent it, the status and the date.
export async function addRequest(subject, details) {
  const { data, error } = await supabase
    .from('support_requests')
    .insert({ subject, details })
    .select(requestColumns)
    .single()

  if (error) throw error
  return data
}
