import { createClient } from "@supabase/supabase-js"

import type {
  AdminCampaign,
  AdminOrder,
  AdminProduct,
  AdminState,
} from "@/types/admin"
import type { Product } from "@/types"

/**
 * Client Supabase partagé.
 *
 * L'application reste 100 % fonctionnelle sans Supabase : les pages admin
 * s'appuient sur un store local (localStorage) tant que les variables
 * d'environnement ne sont pas renseignées. Dès qu'elles le sont, ce client
 * peut être branché sur les mêmes types sans refonte.
 */
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null

interface ProductRow extends Omit<Product, "id"> {
  id: string
  is_visible?: boolean | null
}

interface CampaignRow {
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
}

function mapProduct(row: ProductRow): AdminProduct {
  return {
    ...row,
    is_visible: row.is_visible ?? true,
  }
}

function mapCampaign(row: CampaignRow): AdminCampaign {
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

/**
 * Récupère un instantané complet (produits, commandes, campagne courante)
 * depuis Supabase. Renvoie `null` si Supabase n'est pas configuré ou en cas
 * d'erreur réseau, afin de laisser le store local prendre le relais.
 */
export async function fetchSupabaseSnapshot(): Promise<AdminState | null> {
  if (!supabase) return null

  const [productsResult, ordersResult, campaignsResult] = await Promise.all([
    supabase.from("products").select("*").order("created_at", {
      ascending: false,
    }),
    supabase.from("orders").select("*").order("created_at", {
      ascending: false,
    }),
    supabase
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
    products: (productsResult.data as ProductRow[]).map(mapProduct),
    orders: ordersResult.data as AdminOrder[],
    campaign: mapCampaign(campaignsResult.data[0] as CampaignRow),
  }
}
