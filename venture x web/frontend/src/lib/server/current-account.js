import 'server-only'

import { createSupabaseAdminClient } from './supabase-admin'
import { createSupabaseUserClient } from './supabase-user'

export async function getCurrentAccount() {
  const supabase = await createSupabaseUserClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error && error.name !== 'AuthSessionMissingError') {
    throw error
  }

  if (!user) {
    return null
  }

  const admin = createSupabaseAdminClient()
  const { data: profile, error: profileError } = await admin
    .from('profiles')
    .select('full_name, username, phone, college, role')
    .eq('id', user.id)
    .maybeSingle()

  if (profileError) {
    throw profileError
  }

  return { user, profile }
}
