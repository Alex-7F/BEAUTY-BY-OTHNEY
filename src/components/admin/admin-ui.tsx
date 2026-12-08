import type { LucideIcon } from "lucide-react"

import { cn } from "cn"

import type { OrderStatus } from "@/types/admin"

export const inputClass =
  "min-h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none transition-colors focus:border-champagne focus-visible:ring-2 focus-visible:ring-champagne/40"

export const labelClass =
  "mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted-foreground"

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badge: string; dot: string }
> = {
  nouvelle: {
    label: "Nouvelle",
    badge: "border-champagne/50 bg-champagne/15 text-espresso",
    dot: "bg-champagne",
  },
  "en-preparation": {
    label: "En préparation",
    badge: "border-amber-200 bg-amber-50 text-amber-800",
    dot: "bg-amber-500",
  },
  expediee: {
    label: "Expédiée / Livrée",
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  annulee: {
    label: "Annulée",
    badge: "border-destructive/20 bg-destructive/10 text-destructive",
    dot: "bg-destructive",
  },
}

interface PageHeaderProps {
  title: string
  description?: string
  action?: React.ReactNode
}

export function AdminPageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}

interface StatCardProps {
  label: string
  value: React.ReactNode
  hint?: string
  icon: LucideIcon
  tone?: "default" | "warning" | "danger" | "success"
}

const STAT_TONES: Record<NonNullable<StatCardProps["tone"]>, string> = {
  default: "bg-primary/30 text-espresso",
  warning: "bg-amber-100 text-amber-700",
  danger: "bg-destructive/10 text-destructive",
  success: "bg-emerald-50 text-emerald-600",
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <span
          className={cn(
            "flex size-9 items-center justify-center rounded-xl",
            STAT_TONES[tone],
          )}
        >
          <Icon className="size-4" aria-hidden />
        </span>
      </div>
      <p className="mt-3 font-heading text-2xl font-semibold sm:text-3xl">
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  )
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  const meta = ORDER_STATUS_META[status]
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
        meta.badge,
      )}
    >
      <span className={cn("size-1.5 rounded-full", meta.dot)} aria-hidden />
      {meta.label}
    </span>
  )
}

export function AdminSection({
  title,
  description,
  children,
  action,
}: {
  title: string
  description?: string
  children: React.ReactNode
  action?: React.ReactNode
}) {
  return (
    <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-semibold">{title}</h2>
          {description ? (
            <p className="mt-0.5 text-sm text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}
