"use client"

import Link from "next/link"
import {
  ArrowRight,
  ExternalLink,
  Package,
  PackagePlus,
  Plus,
  ShoppingBag,
  Sparkles,
  TriangleAlert,
} from "lucide-react"

import { useAdminStore } from "@/components/admin/admin-store"
import {
  AdminPageHeader,
  AdminSection,
  StatCard,
  StatusBadge,
} from "@/components/admin/admin-ui"
import { formatFCFA } from "@/lib/format"

function DashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-9 w-56 rounded-lg bg-muted" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-32 rounded-2xl bg-muted" />
        ))}
      </div>
      <div className="h-48 rounded-2xl bg-muted" />
    </div>
  )
}

export default function AdminDashboardPage() {
  const { products, campaign, orders, hydrated } = useAdminStore()

  if (!hydrated) return <DashboardSkeleton />

  const totalProducts = products.length
  const outOfStock = products.filter((product) => product.stock <= 0)
  const lowStock = products.filter(
    (product) => product.stock > 0 && product.stock < 3,
  )
  const pendingOrders = orders.filter(
    (order) => order.status === "nouvelle",
  )
  const alertProducts = [...outOfStock, ...lowStock].slice(0, 5)
  const recentOrders = orders.slice(0, 3)

  return (
    <div>
      <AdminPageHeader
        title="Tableau de bord"
        description="Vue d'ensemble de votre boutique en un coup d'œil."
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          label="Articles au catalogue"
          value={totalProducts}
          hint="Tous univers confondus"
          icon={Package}
          tone="default"
        />
        <StatCard
          label="Alertes stock"
          value={lowStock.length + outOfStock.length}
          hint={`${outOfStock.length} rupture(s) · ${lowStock.length} stock faible`}
          icon={TriangleAlert}
          tone={outOfStock.length > 0 ? "danger" : "warning"}
        />
        <StatCard
          label="Campagne en cours"
          value={campaign.is_active ? "Active" : "Inactive"}
          hint={campaign.title}
          icon={Sparkles}
          tone={campaign.is_active ? "success" : "default"}
        />
        <StatCard
          label="Commandes en attente"
          value={pendingOrders.length}
          hint="Statut « Nouvelle »"
          icon={ShoppingBag}
          tone={pendingOrders.length > 0 ? "warning" : "success"}
        />
      </div>

      {/* Raccourcis */}
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Link
          href="/admin/produits#nouveau"
          className="group flex min-h-24 flex-col justify-between rounded-2xl border border-border bg-espresso p-4 text-cream transition-transform hover:-translate-y-0.5"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-cream/10">
            <Plus className="size-4.5" aria-hidden />
          </span>
          <span className="mt-3 flex items-center justify-between text-sm font-medium">
            Ajouter un produit
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </span>
        </Link>
        <Link
          href="/admin/campagnes"
          className="group flex min-h-24 flex-col justify-between rounded-2xl border border-border bg-card p-4 transition-transform hover:-translate-y-0.5"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-champagne/20 text-espresso">
            <Sparkles className="size-4.5" aria-hidden />
          </span>
          <span className="mt-3 flex items-center justify-between text-sm font-medium">
            Gérer la campagne
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </span>
        </Link>
        <Link
          href="/"
          target="_blank"
          className="group flex min-h-24 flex-col justify-between rounded-2xl border border-border bg-card p-4 transition-transform hover:-translate-y-0.5"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary/40 text-espresso">
            <ExternalLink className="size-4.5" aria-hidden />
          </span>
          <span className="mt-3 flex items-center justify-between text-sm font-medium">
            Voir la boutique
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </span>
        </Link>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {/* Commandes récentes */}
        <AdminSection
          title="Dernières commandes"
          description="Les demandes les plus récentes."
          action={
            <Link
              href="/admin/commandes"
              className="text-xs font-medium text-rose-deep underline-offset-4 hover:underline"
            >
              Tout voir
            </Link>
          }
        >
          {recentOrders.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Aucune commande pour le moment.
            </p>
          ) : (
            <ul className="space-y-2">
              {recentOrders.map((order) => (
                <li
                  key={order.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {order.customer_name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {order.reference} · {formatFCFA(order.total_fcfa)}
                    </p>
                  </div>
                  <StatusBadge status={order.status} />
                </li>
              ))}
            </ul>
          )}
        </AdminSection>

        {/* Alertes stock */}
        <AdminSection
          title="Réassort à prévoir"
          description="Ruptures et stocks faibles."
          action={
            <Link
              href="/admin/produits"
              className="text-xs font-medium text-rose-deep underline-offset-4 hover:underline"
            >
              Gérer
            </Link>
          }
        >
          {alertProducts.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Tous vos stocks sont confortables.
            </p>
          ) : (
            <ul className="space-y-2">
              {alertProducts.map((product) => (
                <li
                  key={product.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border p-3"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <PackagePlus className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                    <p className="truncate text-sm font-medium">
                      {product.name}
                    </p>
                  </div>
                  <span
                    className={
                      product.stock <= 0
                        ? "shrink-0 rounded-full bg-destructive/10 px-2.5 py-1 text-xs font-medium text-destructive"
                        : "shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700"
                    }
                  >
                    {product.stock <= 0 ? "Rupture" : `${product.stock} restant(s)`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </AdminSection>
      </div>
    </div>
  )
}
