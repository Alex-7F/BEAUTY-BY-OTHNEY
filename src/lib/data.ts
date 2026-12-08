import { CAMPAIGNS, PRODUCTS, getActiveCampaign, getCampaignBySlug, getProductBySlug } from "@/lib/constants"
import {
  mapCampaignRow,
  mapProductRow,
  supabase,
  supabaseAdmin,
  type CampaignRow,
  type ProductRow,
} from "@/lib/supabase"
import type { Product, SeasonalCampaign } from "@/types"
import type { AdminCampaign } from "@/types/admin"

/* -------------------------------------------------------------------------- */
/*  Seed automatique                                                          */
/* -------------------------------------------------------------------------- */

let seedPromise: Promise<boolean> | null = null

async function runSeed(): Promise<boolean> {
  const client = supabaseAdmin
  if (!client) return false

  const productsCount = await client
    .from("products")
    .select("id", { count: "exact", head: true })
  if (productsCount.error) return false

  if ((productsCount.count ?? 0) === 0) {
    const rows = PRODUCTS.map((product) => ({
      name: product.name,
      slug: product.slug,
      description: product.description,
      price_fcfa: product.price_fcfa,
      universe: product.universe,
      images: product.images,
      stock: product.stock,
      is_featured: product.is_featured,
      is_customizable: product.is_customizable,
      is_visible: true,
      variants: product.variants ?? null,
      care_advice: product.care_advice ?? null,
      delivery_timeline: product.delivery_timeline ?? null,
      created_at: product.created_at,
    }))

    const { error } = await client
      .from("products")
      .upsert(rows, { onConflict: "slug", ignoreDuplicates: true })
    if (error) return false
  }

  const campaignsCount = await client
    .from("campaigns")
    .select("id", { count: "exact", head: true })
  if (campaignsCount.error) return false

  if ((campaignsCount.count ?? 0) === 0) {
    const active = getActiveCampaign() ?? CAMPAIGNS[0]
    const row = {
      title: active.title,
      subtitle: active.subtitle,
      slug: active.slug,
      banner_message: `${active.title}${
        active.discount_label ? ` — ${active.discount_label}` : ""
      }`,
      banner_image: active.banner_image,
      discount_label: active.discount_label ?? null,
      ends_at: null,
      is_active: true,
      product_ids: [],
    }

    const { error } = await client
      .from("campaigns")
      .upsert([row], { onConflict: "slug", ignoreDuplicates: true })
    if (error) return false
  }

  return true
}

/**
 * Remplit Supabase avec les 16 produits et la campagne initiale si les tables
 * sont vides. Le résultat est mémorisé par instance serveur.
 */
export function ensureSeedData(): Promise<boolean> {
  if (!supabaseAdmin) return Promise.resolve(false)
  if (!seedPromise) {
    seedPromise = runSeed().catch(() => {
      seedPromise = null
      return false
    })
  }
  return seedPromise
}

/* -------------------------------------------------------------------------- */
/*  Lecture vitrine (fallback constants)                                      */
/* -------------------------------------------------------------------------- */

function normalizeCampaign(
  campaign: SeasonalCampaign | undefined,
): AdminCampaign | undefined {
  if (!campaign) return undefined
  return {
    ...campaign,
    banner_message: `${campaign.title}${
      campaign.discount_label ? ` — ${campaign.discount_label}` : ""
    }`,
    product_ids: [],
  }
}

export async function getStorefrontProducts(): Promise<Product[]> {
  const client = supabase
  if (!client) return PRODUCTS

  try {
    await ensureSeedData()
    const { data, error } = await client
      .from("products")
      .select("*")
      .eq("is_visible", true)
      .order("created_at", { ascending: false })

    if (error || !data || data.length === 0) return PRODUCTS
    return (data as ProductRow[]).map(mapProductRow)
  } catch {
    return PRODUCTS
  }
}

export async function getStorefrontProductBySlug(
  slug: string,
): Promise<Product | undefined> {
  const client = supabase
  if (!client) return getProductBySlug(slug)

  try {
    await ensureSeedData()
    const { data, error } = await client
      .from("products")
      .select("*")
      .eq("slug", slug)
      .eq("is_visible", true)
      .maybeSingle()

    if (error || !data) return getProductBySlug(slug)
    return mapProductRow(data as ProductRow)
  } catch {
    return getProductBySlug(slug)
  }
}

export async function getStorefrontActiveCampaign(): Promise<
  AdminCampaign | undefined
> {
  const client = supabase
  if (!client) return normalizeCampaign(getActiveCampaign())

  try {
    await ensureSeedData()
    const { data, error } = await client
      .from("campaigns")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error) return normalizeCampaign(getActiveCampaign())
    return data ? mapCampaignRow(data as CampaignRow) : undefined
  } catch {
    return normalizeCampaign(getActiveCampaign())
  }
}

export async function getStorefrontCampaignBySlug(
  slug: string,
): Promise<AdminCampaign | undefined> {
  const client = supabase
  if (!client) return normalizeCampaign(getCampaignBySlug(slug))

  try {
    await ensureSeedData()
    const { data, error } = await client
      .from("campaigns")
      .select("*")
      .eq("slug", slug)
      .maybeSingle()

    if (error) return normalizeCampaign(getCampaignBySlug(slug))
    if (!data) return undefined
    return mapCampaignRow(data as CampaignRow)
  } catch {
    return normalizeCampaign(getCampaignBySlug(slug))
  }
}
