/**
 * Types partagés de l'application BEAUTY BY OTHNEY.
 * À garder strict : aucun `any`, toutes les unions sont exhaustives.
 */

export type UniverseType =
  | "capillaire"
  | "accessoires"
  | "packaging"
  | "box-cadeaux"

export interface ProductVariant {
  label: string
  options: string[]
}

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
  /** Variantes optionnelles (taille, longueur, couleur…). */
  variants?: ProductVariant[]
  /** Conseil d'entretien / détails de confection. */
  care_advice?: string
  /** Délais de livraison au Bénin. */
  delivery_timeline?: string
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

export type DeliveryZoneId =
  | "cotonou"
  | "abomey-calavi"
  | "autres-villes"
  | "retrait-atelier"

/** Détails de personnalisation saisis par le client. */
export interface CartPersonalization {
  /** Texte personnalisé (nom/prénom/message/nom de marque). */
  customText?: string
  /** Choix de couleur/ruban/finition. */
  ribbonColor?: string
}

export interface CartItem {
  /** Identifiant stable unique par ligne (produit + variante + personnalisation). */
  lineId: string
  product: Product
  quantity: number
  /** Variantes sélectionnées, par libellé (ex: "Longueur" -> "24 pouces"). */
  selectedVariants?: Record<string, string>
  personalization?: CartPersonalization
}

