import { redirect } from "next/navigation"

import { AdminShell } from "@/components/admin/admin-shell"
import { getSession } from "@/lib/auth"

export const metadata = {
  title: {
    default: "Administration",
    template: "%s — Admin · Beauty by Othney",
  },
  robots: { index: false, follow: false },
}

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()
  if (!session) redirect("/admin/login")

  return <AdminShell email={session.email}>{children}</AdminShell>
}
