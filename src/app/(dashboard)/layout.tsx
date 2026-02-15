import { redirect } from 'next/navigation'
import { headers as getHeaders } from 'next/headers'
import { getPayload } from '@/lib/payload'
import { DashboardShell } from './DashboardShell'

export const metadata = {
  title: {
    default: 'Dashboard',
    template: '%s | Dashboard - Tri-Cities Business Directory',
  },
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const payload = await getPayload()
  const headers = await getHeaders()

  let user: { id: string; email: string; firstName?: string | null; lastName?: string | null; role: string } | null = null

  try {
    const { user: authUser } = await payload.auth({ headers })
    if (authUser) {
      user = {
        id: String(authUser.id),
        email: authUser.email ?? '',
        firstName: (authUser as Record<string, unknown>).firstName as string | null,
        lastName: (authUser as Record<string, unknown>).lastName as string | null,
        role: (authUser as Record<string, unknown>).role as string,
      }
    }
  } catch {
    // Auth failed -- user is not logged in
  }

  if (!user) {
    redirect('/login')
  }

  return (
    <DashboardShell user={user}>
      {children}
    </DashboardShell>
  )
}
