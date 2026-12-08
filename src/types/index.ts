/**
 * Types partagés de l'application BEAUTY BY OTHNEY.
 * À garder strict : aucun `any`, toutes les unions sont exhaustives.
 */

export type UniverseType =
  | "capillaire"
  | "accessoires"
  | "packaging"
  | "box-cadeaux"

export interface Product {
  id: string
  name: string
  slug: string
  description: string
  /** Prix en francs CFA (entier, sans décimales). */
  price_fcfa: number
  universe: UniverseType
  images: string[]
  stock: number
  is_featured: boolean
  is_customizable: boolean
  /** Date ISO 8601. */
  created_at: string
}

export interface SeasonalCampaign {
  id: string
  title: string
  subtitle: string
  slug: string
  banner_image: string
  is_active: boolean
  discount_label?: string
}

/** Élément de panier côté client. */
export interface CartItem {
  product: Product
  quantity: number
}
