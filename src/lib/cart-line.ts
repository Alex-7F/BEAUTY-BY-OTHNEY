import type { CartItem, CartPersonalization } from "@/types"

/** Construit un identifiant de ligne stable à partir des options choisies. */
export function buildCartLineId(
  productId: string,
  selectedVariants?: Record<string, string>,
  personalization?: CartPersonalization,
): string {
  const variantPart = selectedVariants
    ? Object.entries(selectedVariants)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, value]) => `${key}:${value}`)
        .join("|")
    : ""

  const personalPart = personalization
    ? [
        personalization.customText?.trim() ?? "",
        personalization.ribbonColor ?? "",
      ]
        .filter(Boolean)
        .join("||")
    : ""

  return [productId, variantPart, personalPart].filter(Boolean).join("::")
}

export function formatSelectedVariants(
  selectedVariants?: Record<string, string>,
): string {
  if (!selectedVariants) return ""
  return Object.entries(selectedVariants)
    .map(([key, value]) => `${key} : ${value}`)
    .join(" · ")
}

export function formatPersonalization(
  personalization?: CartPersonalization,
): string {
  if (!personalization) return ""
  const parts: string[] = []
  if (personalization.customText?.trim()) {
    parts.push(`Texte : ${personalization.customText.trim()}`)
  }
  if (personalization.ribbonColor) {
    parts.push(`Finition/Ruban : ${personalization.ribbonColor}`)
  }
  return parts.join(" · ")
}

export type AddToCartInput = Omit<CartItem, "lineId"> & { lineId?: string }

export function createCartLine(input: AddToCartInput): CartItem {
  const lineId =
    input.lineId ??
    buildCartLineId(input.product.id, input.selectedVariants, input.personalization)

  return {
    lineId,
    product: input.product,
    quantity: input.quantity,
    selectedVariants: input.selectedVariants,
    personalization: input.personalization,
  }
}
