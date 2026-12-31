import 'server-only'

import { getCurrentAccount } from './current-account'

export async function isCurrentAccountAdmin() {
  const account = await getCurrentAccount()
  return account?.profile?.role === 'admin'
}

export function isSameOriginRequest(request) {
  return request.headers.get('origin') === new URL(request.url).origin
}
