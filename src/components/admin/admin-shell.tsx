"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react"

import { AdminStoreProvider } from "@/components/admin/admin-store"
import { logoutAction } from "@/app/admin/actions"
import { cn } from "cn"

const NAV_ITEMS = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/admin/produits", label: "Produits", icon: Package },
  { href: "/admin/campagnes", label: "Campagnes", icon: Sparkles },
  { href: "/admin/commandes", label: "Commandes", icon: ShoppingBag },
] as const

function isActive(pathname: string, href: string): boolean {
  if (href === "/admin") return pathname === "/admin"
  return pathname === href || pathname.startsWith(`${href}/`)
}

function Brand() {
  return (
    <Link href="/admin" className="flex items-center gap-3">
      <span className="flex size-10 items-center justify-center rounded-xl bg-espresso font-heading text-lg font-semibold text-champagne">
        B
      </span>
      <span>
        <span className="block font-heading text-base font-semibold leading-tight">
          Beauty by Othney
        </span>
        <span className="block text-[0.6rem] font-medium uppercase tracking-[0.25em] text-rose-deep">
          Administration
        </span>
      </span>
    </Link>
  )
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()

  return (
    <nav className="space-y-1">
      {NAV_ITEMS.map((item) => {
        const active = isActive(pathname, item.href)
        const Icon = item.icon
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors",
              active
                ? "bg-espresso text-cream"
                : "text-foreground hover:bg-muted",
            )}
          >
            <Icon className="size-4.5 shrink-0" aria-hidden />
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

function SidebarFooter({ email }: { email: string }) {
  return (
    <div className="mt-auto space-y-2 border-t border-border pt-4">
      <Link
        href="/"
        target="_blank"
        className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-foreground hover:bg-muted"
      >
        <ExternalLink className="size-4.5 shrink-0" aria-hidden />
        Voir la boutique
      </Link>
      <form action={logoutAction}>
        <button
          type="submit"
          className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="size-4.5 shrink-0" aria-hidden />
          Se déconnecter
        </button>
      </form>
      <p className="truncate px-3 pt-1 text-xs text-muted-foreground">
        {email}
      </p>
    </div>
  )
}

export function AdminShell({
  email,
  children,
}: {
  email: string
  children: React.ReactNode
}) {
  const [drawerOpen, setDrawerOpen] = useState(false)

  return (
    <AdminStoreProvider>
      <div className="min-h-svh bg-muted/30">
        {/* Barre supérieure mobile */}
        <header className="sticky top-0 z-40 flex items-center justify-between border-b border-border bg-cream/95 px-4 py-3 backdrop-blur lg:hidden">
          <Brand />
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Ouvrir le menu"
            aria-expanded={drawerOpen}
            className="flex size-11 items-center justify-center rounded-xl border border-border bg-background"
          >
            <Menu className="size-5" aria-hidden />
          </button>
        </header>

        {/* Sidebar desktop */}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-border bg-cream p-5 lg:flex">
          <div className="mb-8">
            <Brand />
          </div>
          <NavLinks />
          <SidebarFooter email={email} />
        </aside>

        {/* Tiroir mobile */}
        {drawerOpen ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              aria-label="Fermer le menu"
              onClick={() => setDrawerOpen(false)}
              className="absolute inset-0 bg-espresso/40 backdrop-blur-sm"
            />
            <div className="absolute inset-y-0 left-0 flex w-[85%] max-w-xs flex-col border-r border-border bg-cream p-5 shadow-2xl">
              <div className="mb-8 flex items-center justify-between">
                <Brand />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Fermer le menu"
                  className="flex size-10 items-center justify-center rounded-xl border border-border bg-background"
                >
                  <X className="size-5" aria-hidden />
                </button>
              </div>
              <NavLinks onNavigate={() => setDrawerOpen(false)} />
              <SidebarFooter email={email} />
            </div>
          </div>
        ) : null}

        {/* Contenu */}
        <div className="lg:pl-72">
          <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-10">
            {children}
          </main>
        </div>
      </div>
    </AdminStoreProvider>
  )
}
