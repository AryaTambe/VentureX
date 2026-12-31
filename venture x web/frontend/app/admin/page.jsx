import { redirect } from 'next/navigation'
import { getCurrentAccount } from '../../src/lib/server/current-account'
import { getAdminRegistrationData } from '../../src/lib/server/admin-registration-data'
import { EVENTS } from '../../src/data/events'
import AccountNavigation from '../account-navigation'
import AdminConsole from './admin-console'

export default async function AdminPage() {
  const account = await getCurrentAccount()

  if (!account) {
    redirect('/sign-in?mode=login')
  }

  if (account.profile?.role !== 'admin') {
    redirect('/my-passes')
  }

  const { attendees, eventRegistrations } = await getAdminRegistrationData()
  const events = EVENTS.map((event) => ({
    ...event,
    registrations: eventRegistrations.filter((registration) => registration.eventId === event.id),
  }))

  return (
    <>
      <AccountNavigation isAdmin currentPage="admin" />
      <main className="min-h-[calc(100dvh-4rem)] bg-[#050507]">
        <AdminConsole adminEmail={account.user.email} attendees={attendees} events={events} />
      </main>
    </>
  )
}
