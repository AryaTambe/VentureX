import 'server-only'

import { getCurrentAccount } from './current-account'

export { isSameOriginRequest } from './request-origin'

export async function isCurrentAccountAdmin() {
  const account = await getCurrentAccount()
  return account?.profile?.role === 'admin'
}
