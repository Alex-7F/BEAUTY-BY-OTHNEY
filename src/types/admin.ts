import type {
  CartPersonalization,
  DeliveryZoneId,
  Product,
  UniverseType,
} from "@/types"

/** Produit tel que manipulé dans l'espace d'administration. */
export interface AdminProduct extends Product {
  /** Visibilité sur la boutique publique. */
  is_visible: boolean
}

/** Statuts du cycle de vie d'une commande. */
export type OrderStatus =
  | "nouvelle"
  | "en-preparation"
  | "expediee"
  | "annulee"

export interface AdminOrderItem {
  productId: string
  productName: string
  quantity: number
  unitPriceFcfa: number
  variants?: Record<string, string>
  personalization?: CartPersonalization
}

export interface AdminOrder {
  id: string
  /** Référence lisible affichée à la cliente (ex: BBO-2026-014). */
  reference: string
  customer_name: string
  customer_phone: string
  delivery_zone: DeliveryZoneId
  delivery_fee_fcfa: number
  items: AdminOrderItem[]
  total_fcfa: number
  status: OrderStatus
  created_at: string
  note?: string | null
}

/** Campagne éphémère pilotée depuis l'admin. */
export interface AdminCampaign {
  id: string
  title: string
  subtitle: string
  slug: string
  /** Message affiché dans le bandeau supérieur du site. */
  banner_message: string
  banner_image: string
  discount_label?: string
  /** Date de fin indicative au format ISO (yyyy-mm-dd). */
  ends_at?: string
  is_active: boolean
  /** Produits rattachés à la capsule. */
  product_ids: string[]
}

export interface AdminState {
  products: AdminProduct[]
  campaign: AdminCampaign
  orders: AdminOrder[]
}

/** Champs éditables d'un produit depuis l'admin. */
export interface AdminProductInput {
  name: string
  universe: UniverseType
  description: string
  price_fcfa: number
  stock: number
  images: string[]
  is_customizable: boolean
  is_featured: boolean
  is_visible: boolean
}

/** Correctif partiel d'une campagne (envoyé à Supabase). */
export interface CampaignPatch {
  title?: string
  subtitle?: string
  banner_message?: string
  discount_label?: string | null
  ends_at?: string | null
  is_active?: boolean
  product_ids?: string[]
}

/** Résultat normalisé d'une mutation admin. */
export interface MutationResult {
  ok: boolean
  error?: string
  product?: AdminProduct
  campaign?: AdminCampaign
}
