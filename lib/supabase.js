import 'react-native-url-polyfill/auto'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl  = process.env.EXPO_PUBLIC_SUPABASE_URL
const supabaseAnon = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnon) {
  throw new Error('Missing Supabase env variables. Check your .env file.')
}

export const supabase = createClient(supabaseUrl, supabaseAnon, {
  auth: {
    storage: AsyncStorage,        // persist session on device
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,    // must be false for React Native
  },
})

export const BUCKETS = {
  QUESTION_PAPERS: 'question-papers',
  NOTES: 'notes',
}

export async function getSignedUrl(bucket, path) {
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, 3600)
  if (error) throw error
  return data.signedUrl
}
