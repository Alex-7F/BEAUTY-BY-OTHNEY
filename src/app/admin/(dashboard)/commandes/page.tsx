"use client"

import { useEffect, useMemo, useState } from "react"
import { Loader2, MapPin, MessageCircle, Trash2, X } from "lucide-react"
import { toast } from "sonner"

import { useAdminStore } from "@/components/admin/admin-store"
import {
  AdminPageHeader,
  ORDER_STATUS_META,
  StatusBadge,
} from "@/components/admin/admin-ui"
import { formatFCFA } from "@/lib/format"
import { getDeliveryZone } from "@/lib/delivery"
import { cn } from "cn"
import type { AdminOrder, OrderStatus } from "@/types/admin"

const STATUS_ORDER: OrderStatus[] = [
  "nouvelle",
  "en-preparation",
  "expediee",
  "annulee",
]

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "medium",
  timeStyle: "short",
})

function whatsappLink(order: AdminOrder): string {
  const raw = order.customer_phone.replace(/\D/g, "")
  const digits = raw.length === 10 ? `229${raw}` : raw
  const message = encodeURIComponent(
    `Bonjour ${order.customer_name}, c'est Beauty by Othney au sujet de votre commande ${order.reference}.`,
  )
  return `https://wa.me/${digits}?text=${message}`
}

function OrderCard({
  order,
  onRequestDelete,
}: {
  order: AdminOrder
  onRequestDelete: (order: AdminOrder) => void
}) {
  const { updateOrderStatus } = useAdminStore()
  const zone = getDeliveryZone(order.delivery_zone)

  const changeStatus = (status: OrderStatus) => {
    if (status === order.status) return
    updateOrderStatus(order.id, status)
    toast.success(`Statut mis à jour : ${ORDER_STATUS_META[status].label}`)
  }

  return (
    <article className="rounded-2xl border border-border bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-heading text-lg font-semibold">
            {order.reference}
          </p>
          <p className="text-xs text-muted-foreground">
            {dateFormatter.format(new Date(order.created_at))}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={order.status} />
          <button
            type="button"
            onClick={() => onRequestDelete(order)}
            aria-label={`Supprimer la commande ${order.reference}`}
            title="Supprimer la commande"
            className="flex size-9 items-center justify-center rounded-full border border-destructive/20 text-destructive transition-colors hover:bg-destructive/10"
          >
            <Trash2 className="size-4" aria-hidden />
          </button>
        </div>
      </div>

      <div className="mt-3 grid gap-2 rounded-xl bg-muted/40 p-3 text-sm sm:grid-cols-2">
        <div>
          <p className="font-medium">{order.customer_name}</p>
          <a
            href={whatsappLink(order)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex items-center gap-1.5 text-emerald-700 underline-offset-4 hover:underline"
          >
            <MessageCircle className="size-4" aria-hidden />
            {order.customer_phone}
          </a>
        </div>
        <div className="sm:text-right">
          <p className="inline-flex items-center gap-1.5 text-muted-foreground sm:justify-end">
            <MapPin className="size-4" aria-hidden />
            {zone.label}
          </p>
          <p className="text-xs text-muted-foreground">
            Livraison :{" "}
            {order.delivery_fee_fcfa === 0
              ? "gratuite"
              : formatFCFA(order.delivery_fee_fcfa)}
          </p>
        </div>
      </div>

      <ul className="mt-3 space-y-2">
        {order.items.map((item, index) => (
          <li
            key={`${order.id}-${item.productId}-${index}`}
            className="rounded-xl border border-border p-3 text-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="font-medium">
                <span className="text-rose-deep">{item.quantity}×</span>{" "}
                {item.productName}
              </p>
              <p className="shrink-0 text-muted-foreground">
                {formatFCFA(item.unitPriceFcfa * item.quantity)}
              </p>
            </div>

            {item.variants && Object.keys(item.variants).length > 0 ? (
              <div className="mt-1.5 flex flex-wrap gap-1">
                {Object.entries(item.variants).map(([label, value]) => (
                  <span
                    key={label}
                    className="rounded-full bg-muted px-2 py-0.5 text-[0.65rem] text-muted-foreground"
                  >
                    {label} : {value}
                  </span>
                ))}
              </div>
            ) : null}

            {item.personalization?.customText ||
            item.personalization?.ribbonColor ? (
              <div className="mt-1.5 rounded-lg bg-primary/20 px-2.5 py-1.5 text-xs">
                {item.personalization?.customText ? (
                  <p>
                    <span className="font-medium">Message :</span>{" "}
                    « {item.personalization.customText} »
                  </p>
                ) : null}
                {item.personalization?.ribbonColor ? (
                  <p>
                    <span className="font-medium">Ruban :</span>{" "}
                    {item.personalization.ribbonColor}
                  </p>
                ) : null}
              </div>
            ) : null}
          </li>
        ))}
      </ul>

      {order.note?.trim() ? (
        <div className="mt-3 rounded-xl border border-[#FACBF1] bg-[#FACBF1]/30 p-3 text-xs">
          <p className="font-semibold text-[#1A1A1A]">Note client</p>
          <p className="mt-1 leading-relaxed text-[#1A1A1A]/80">
            {order.note}
          </p>
        </div>
      ) : null}

      <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
        <span className="text-sm text-muted-foreground">Total commande</span>
        <span className="font-heading text-lg font-semibold">
          {formatFCFA(order.total_fcfa)}
        </span>
      </div>

      <div className="mt-3">
        <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Mettre à jour le statut
        </p>
        <div className="flex flex-wrap gap-1.5">
          {STATUS_ORDER.map((status) => {
            const meta = ORDER_STATUS_META[status]
            const active = order.status === status
            return (
              <button
                key={status}
                type="button"
                onClick={() => changeStatus(status)}
                aria-pressed={active}
                className={cn(
                  "min-h-9 rounded-full border px-3 text-xs font-medium transition-colors",
                  active
                    ? meta.badge
                    : "border-border text-muted-foreground hover:bg-muted",
                )}
              >
                {meta.label}
              </button>
            )
          })}
        </div>
      </div>
    </article>
  )
}

function DeleteConfirmationModal({
  order,
  deleting,
  onCancel,
  onConfirm,
}: {
  order: AdminOrder | null
  deleting: boolean
  onCancel: () => void
  onConfirm: () => void
}) {
  useEffect(() => {
    if (!order || deleting) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel()
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [order, deleting, onCancel])

  if (!order) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        onClick={() => {
          if (!deleting) onCancel()
        }}
        className="absolute inset-0 bg-espresso/50 backdrop-blur-sm"
      />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-order-title"
        aria-describedby="delete-order-description"
        className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <Trash2 className="size-5" aria-hidden />
            </span>
            <div>
              <h2
                id="delete-order-title"
                className="font-heading text-lg font-semibold"
              >
                Supprimer cette commande ?
              </h2>
              <p
                id="delete-order-description"
                className="mt-1 text-sm leading-relaxed text-muted-foreground"
              >
                Cette action est irréversible. La commande sera définitivement
                effacée de la base.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            aria-label="Fermer"
            className="rounded-full p-1.5 text-muted-foreground hover:bg-muted disabled:opacity-50"
          >
            <X className="size-4" />
          </button>
        </div>

        <p className="mt-4 rounded-xl bg-muted/50 px-3 py-2 text-xs font-medium">
          {order.reference} · {order.customer_name}
        </p>

        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            className="min-h-10 rounded-full border border-border px-4 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-destructive px-4 text-sm font-semibold text-destructive-foreground transition-opacity hover:opacity-90 disabled:opacity-70"
          >
            {deleting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden />
                Suppression...
              </>
            ) : (
              "Supprimer définitivement"
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function AdminOrdersPage() {
  const { orders, hydrated, deleteOrder } = useAdminStore()
  const [filter, setFilter] = useState<"all" | OrderStatus>("all")
  const [orderToDelete, setOrderToDelete] = useState<AdminOrder | null>(null)
  const [deleting, setDeleting] = useState(false)

  const confirmDelete = async () => {
    if (!orderToDelete || deleting) return
    setDeleting(true)
    const result = await deleteOrder(orderToDelete.id)
    setDeleting(false)
    if (!result.ok) return
    setOrderToDelete(null)
    toast.success("Commande supprimée avec succès")
  }

  const counts = useMemo(() => {
    return STATUS_ORDER.reduce<Record<OrderStatus, number>>(
      (acc, status) => {
        acc[status] = orders.filter((order) => order.status === status).length
        return acc
      },
      {
        nouvelle: 0,
        "en-preparation": 0,
        expediee: 0,
        annulee: 0,
      },
    )
  }, [orders])

  const filtered = useMemo(() => {
    if (filter === "all") return orders
    return orders.filter((order) => order.status === filter)
  }, [orders, filter])

  return (
    <div>
      <AdminPageHeader
        title="Suivi des commandes"
        description="Traitez vos commandes et contactez vos clientes en un clic."
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={cn(
            "min-h-10 rounded-full border px-3.5 text-sm font-medium transition-colors",
            filter === "all"
              ? "border-espresso bg-espresso text-cream"
              : "border-border hover:bg-muted",
          )}
        >
          Toutes ({orders.length})
        </button>
        {STATUS_ORDER.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(status)}
            className={cn(
              "min-h-10 rounded-full border px-3.5 text-sm font-medium transition-colors",
              filter === status
                ? "border-espresso bg-espresso text-cream"
                : "border-border hover:bg-muted",
            )}
          >
            {ORDER_STATUS_META[status].label} ({counts[status]})
          </button>
        ))}
      </div>

      {!hydrated ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-44 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border py-16 text-center">
          <p className="font-heading text-lg">Aucune commande dans ce statut.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Les nouvelles demandes apparaîtront ici automatiquement.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 xl:grid-cols-2">
          {filtered.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onRequestDelete={setOrderToDelete}
            />
          ))}
        </div>
      )}

      <div className="mt-4 rounded-2xl border border-dashed border-border p-3 text-xs text-muted-foreground">
        Astuce : le numéro de téléphone ouvre directement WhatsApp avec un
        message pré-rempli mentionnant la référence de la commande.
      </div>

      <DeleteConfirmationModal
        order={orderToDelete}
        deleting={deleting}
        onCancel={() => setOrderToDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  )
}
