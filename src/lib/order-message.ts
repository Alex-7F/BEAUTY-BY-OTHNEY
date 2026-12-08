import type { CartItem } from "@/types"
import { formatFCFA } from "@/lib/format"
import { formatPersonalization, formatSelectedVariants } from "@/lib/cart-line"
// import { getDeliveryZone } from "@/lib/delivery"

/**
 * Construit un message WhatsApp propre et complet à partir du panier.
 * (Zone de livraison désactivée pour le moment : à convenir sur WhatsApp.)
 */
export function buildOrderMessage(items: CartItem[]): string {
  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price_fcfa * item.quantity,
    0,
  )

  const lines: string[] = [
    "Bonjour BEAUTY BY OTHNEY, je souhaite commander :",
    "",
  ]

  for (const item of items) {
    lines.push(
      `• ${item.quantity} × ${item.product.name} — ${formatFCFA(
        item.product.price_fcfa * item.quantity,
      )}`,
    )
    const variants = formatSelectedVariants(item.selectedVariants)
    if (variants) lines.push(`   Variantes : ${variants}`)
    const personalization = formatPersonalization(item.personalization)
    if (personalization) lines.push(`   Personnalisation : ${personalization}`)
  }

  lines.push("")
  // lines.push(`Sous-total : ${formatFCFA(subtotal)}`)
  // lines.push(`Livraison (${zone.label}) : ${zone.price_fcfa === 0 ? "Gratuit" : formatFCFA(zone.price_fcfa)}`)
  lines.push(`Total : ${formatFCFA(subtotal)}`)
  lines.push("")
  lines.push("Lieu de livraison à convenir ensemble sur WhatsApp.")

  return lines.join("\n")
}
