import { createClient, type SupabaseClient } from "@supabase/supabase-js"

import {
  SUPABASE_ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY,
  SUPABASE_URL,
  isSupabaseConfigured,
} from "@/lib/env"
import type { Product, ProductVariant, UniverseType } from "@/types"
import type {
  AdminCampaign,
  AdminOrder,
  AdminProduct,
  AdminState,
} from "@/types/admin"

export { isSupabaseConfigured }

/**
 * Client public (clé anon) : soumis aux politiques RLS « public read ».
 * Utilisé par la vitrine pour lire produits visibles et campagne active.
 */
function createSupabaseClient(key: string): SupabaseClient {
  return createClient(SUPABASE_URL as string, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

export const supabase: SupabaseClient | null =
  SUPABASE_URL && SUPABASE_ANON_KEY
    ? createSupabaseClient(SUPABASE_ANON_KEY)
    : null

/**
 * Client administration. Utilise `SUPABASE_SERVICE_ROLE_KEY` s'il est fourni
 * (recommandé en production pour contourner la RLS côté serveur uniquement).
 * À défaut, retombe sur la clé anon : utile si les politiques autorisent
 * l'écriture, sinon les actions admin renvoient une erreur lisible.
 */
const adminKey = SUPABASE_SERVICE_ROLE_KEY ?? SUPABASE_ANON_KEY

export const supabaseAdmin: SupabaseClient | null =
  SUPABASE_URL && adminKey ? createSupabaseClient(adminKey) : null

export const hasServiceRoleKey = Boolean(SUPABASE_SERVICE_ROLE_KEY)

/* -------------------------------------------------------------------------- */
/*  Lignes renvoyées par PostgREST                                            */
/* -------------------------------------------------------------------------- */

export interface ProductRow {
  id: string
  name: string
  slug: string
  description: string | null
  price_fcfa: number
  universe: string
  images: string[] | null
  stock: number
  is_featured: boolean | null
  is_customizable: boolean | null
  is_visible: boolean | null
  variants: ProductVariant[] | null
  care_advice: string | null
  delivery_timeline: string | null
  created_at: string
}

export interface CampaignRow {
  id: string
  title: string
  subtitle: string | null
  slug: string
  banner_message: string | null
  banner_image: string | null
  discount_label: string | null
  ends_at: string | null
  is_active: boolean | null
  product_ids: string[] | null
  created_at?: string
}

const UNIVERSES: UniverseType[] = [
  "capillaire",
  "accessoires",
  "packaging",
  "box-cadeaux",
]

function toUniverse(value: string): UniverseType {
  return (UNIVERSES as string[]).includes(value)
    ? (value as UniverseType)
    : "capillaire"
}

export function mapProductRow(row: ProductRow): AdminProduct {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description ?? "",
    price_fcfa: row.price_fcfa,
    universe: toUniverse(row.universe),
    images: row.images ?? [],
    stock: row.stock,
    is_featured: row.is_featured ?? false,
    is_customizable: row.is_customizable ?? false,
    is_visible: row.is_visible ?? true,
    created_at: row.created_at,
    variants: row.variants ?? undefined,
    care_advice: row.care_advice ?? undefined,
    delivery_timeline: row.delivery_timeline ?? undefined,
  }
}

export function mapCampaignRow(row: CampaignRow): AdminCampaign {
  return {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle ?? "",
    slug: row.slug,
    banner_message: row.banner_message ?? "",
    banner_image: row.banner_image ?? "",
    discount_label: row.discount_label ?? undefined,
    ends_at: row.ends_at ?? undefined,
    is_active: row.is_active ?? false,
    product_ids: row.product_ids ?? [],
  }
}

/* -------------------------------------------------------------------------- */
/*  Lecture complète pour l'admin (produits masqués + commandes inclus)       */
/* -------------------------------------------------------------------------- */

export async function fetchAdminSnapshot(): Promise<AdminState | null> {
  const client = supabaseAdmin
  if (!client) return null

  const [productsResult, ordersResult, campaignsResult] = await Promise.all([
    client.from("products").select("*").order("created_at", {
      ascending: false,
    }),
    client.from("orders").select("*").order("created_at", {
      ascending: false,
    }),
    client
      .from("campaigns")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1),
  ])

  if (
    productsResult.error ||
    ordersResult.error ||
    campaignsResult.error ||
    !productsResult.data ||
    !ordersResult.data ||
    !campaignsResult.data ||
    campaignsResult.data.length === 0
  ) {
    return null
  }

  return {
    products: (productsResult.data as ProductRow[]).map(mapProductRow),
    orders: ordersResult.data as unknown as AdminOrder[],
    campaign: mapCampaignRow(campaignsResult.data[0] as CampaignRow),
  }
}

/** Utilitaire de mapping pour la vitrine (produit visible -> type public). */
export function toPublicProduct(row: ProductRow): Product {
  return mapProductRow(row)
}
