// import { createClient } from '@supabase/supabase-js'

// // initialize supabase client from env (Vite prefixes env vars with VITE_)
// const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
// const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

// let supabase = null
// if (SUPABASE_URL && SUPABASE_ANON_KEY) {
//   supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
//     auth: { persistSession: false },
//     global: { headers: { 'x-app-name': 'rwh-prototype' } }
//   })
// }

// export default supabase


// claude 
import { createClient } from '@supabase/supabase-js'
 
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY
const useSupabase = import.meta.env.VITE_USE_SUPABASE === 'true'
 
if (useSupabase && (!supabaseUrl || !supabaseAnonKey)) {
  console.error(
    '[supabaseClient] VITE_USE_SUPABASE is true but VITE_SUPABASE_URL or ' +
    'VITE_SUPABASE_ANON_KEY is missing. Check your .env file.'
  )
}
 
export const supabase =
  useSupabase && supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null
 
export const isSupabaseEnabled = Boolean(supabase)