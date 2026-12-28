import type { CartItem } from "@/types"
import type { AdminOrder } from "@/types/admin"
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

export function buildDirectOrderMessage(options: {
  reference: string
  customerName: string
  customerPhone: string
  items: CartItem[]
  note?: string
  paymentIntent?: boolean
}): string {
  const subtotal = options.items.reduce(
    (sum, item) => sum + item.product.price_fcfa * item.quantity,
    0,
  )

  const lines: string[] = [
    `Bonjour BEAUTY BY OTHNEY, je souhaite confirmer ma commande #${options.reference}.`,
    "",
    `• Nom : ${options.customerName}`,
    `• Téléphone : ${options.customerPhone}`,
    "• Articles :",
  ]

  for (const item of options.items) {
    lines.push(
      `  • ${item.quantity} × ${item.product.name} — ${formatFCFA(
        item.product.price_fcfa * item.quantity,
      )}`,
    )
    const variants = formatSelectedVariants(item.selectedVariants)
    if (variants) lines.push(`    Variantes : ${variants}`)
    const personalization = formatPersonalization(item.personalization)
    if (personalization) lines.push(`    Personnalisation : ${personalization}`)
  }

  lines.push("")
  lines.push(`• Total : ${formatFCFA(subtotal)}`)

  if (options.note?.trim()) {
    lines.push("")
    lines.push(`Note : ${options.note.trim()}`)
  }

  lines.push("")
  lines.push("Lieu de livraison à convenir ensemble sur WhatsApp.")

  if (options.paymentIntent) {
    lines.push("")
    lines.push("Je souhaite préparer le paiement via Mobile Money.")
  }

  return lines.join("\n")
}

export function buildConfirmedOrderMessage(order: AdminOrder): string {
  const lines: string[] = [
    `Bonjour BEAUTY BY OTHNEY, je souhaite confirmer ma commande #${order.reference}.`,
    "",
    `• Nom : ${order.customer_name}`,
    `• Téléphone : ${order.customer_phone}`,
    "• Articles :",
  ]

  for (const item of order.items) {
    lines.push(
      `  • ${item.quantity} × ${item.productName} — ${formatFCFA(
        item.unitPriceFcfa * item.quantity,
      )}`,
    )
    const variants = item.variants
      ? Object.entries(item.variants)
          .map(([key, value]) => `${key} : ${value}`)
          .join(" · ")
      : ""
    if (variants) lines.push(`    Variantes : ${variants}`)
    const personalization = formatPersonalization(item.personalization)
    if (personalization) {
      lines.push(`    Personnalisation : ${personalization}`)
    }
  }

  lines.push("")
  lines.push(`• Total : ${formatFCFA(order.total_fcfa)}`)

  if (order.note?.trim()) {
    lines.push("")
    lines.push(`Note : ${order.note.trim()}`)
  }

  lines.push("")
  lines.push("Lieu de livraison à convenir ensemble sur WhatsApp.")

  return lines.join("\n")
}
