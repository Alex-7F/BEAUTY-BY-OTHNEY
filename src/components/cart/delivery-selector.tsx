"use client"

import { Check } from "lucide-react"

import { useCart } from "@/components/cart/cart-provider"
import { DELIVERY_ZONES } from "@/lib/delivery"
import { formatFCFA } from "@/lib/format"

interface DeliverySelectorProps {
  compact?: boolean
}

export function DeliverySelector({ compact = false }: DeliverySelectorProps) {
  const { deliveryZone, setDeliveryZone } = useCart()

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-semibold text-foreground">
        Zone de livraison
      </legend>
      {DELIVERY_ZONES.map((zone) => {
        const active = zone.id === deliveryZone
        return (
          <button
            key={zone.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setDeliveryZone(zone.id)}
            className={`flex min-h-11 items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition-colors ${
              active
                ? "border-champagne bg-primary/30"
                : "border-border hover:bg-muted"
            }`}
          >
            <span className="flex items-center gap-2">
              <span
                className={`flex size-4 shrink-0 items-center justify-center rounded-full border ${
                  active
                    ? "border-champagne bg-champagne text-espresso"
                    : "border-muted-foreground/40"
                }`}
              >
                {active ? <Check className="size-3" /> : null}
              </span>
              <span className={active ? "font-medium" : "text-muted-foreground"}>
                {zone.label}
              </span>
            </span>
            <span
              className={`shrink-0 text-xs font-semibold ${
                zone.price_fcfa === 0
                  ? "text-emerald-600"
                  : "text-muted-foreground"
              }`}
            >
              {zone.price_fcfa === 0 ? "Gratuit" : formatFCFA(zone.price_fcfa)}
            </span>
          </button>
        )
      })}
      {compact ? null : (
        <p className="mt-1 text-xs text-muted-foreground">
          Estimation indicative. Le tarif exact est confirmé à la commande.
        </p>
      )}
    </fieldset>
  )
}
