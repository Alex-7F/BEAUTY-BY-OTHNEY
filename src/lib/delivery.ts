import type { DeliveryZoneId } from "@/types"

export interface DeliveryZone {
  id: DeliveryZoneId
  label: string
  /** Prix de livraison en FCFA (0 pour retrait). */
  price_fcfa: number
}

export const DELIVERY_ZONES: DeliveryZone[] = [
  {
    id: "cotonou",
    label: "Cotonou",
    price_fcfa: 1500,
  },
  {
    id: "abomey-calavi",
    label: "Abomey-Calavi",
    price_fcfa: 2000,
  },
  {
    id: "autres-villes",
    label: "Autres villes du Bénin",
    price_fcfa: 3500,
  },
  {
    id: "retrait-atelier",
    label: "Retrait en présentiel (gratuit)",
    price_fcfa: 0,
  },
]

export function getDeliveryZone(zoneId: DeliveryZoneId): DeliveryZone {
  const zone = DELIVERY_ZONES.find((item) => item.id === zoneId)
  return zone ?? DELIVERY_ZONES[0]
}
