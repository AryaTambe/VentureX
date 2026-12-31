import { redirect } from 'next/navigation'
import { getCurrentAccount } from '../../src/lib/server/current-account'

export default async function DashboardPage() {
  const account = await getCurrentAccount()
  if (!account) redirect('/sign-in?mode=login')
  redirect(account.profile?.role === 'admin' ? '/admin' : '/my-passes')
}
