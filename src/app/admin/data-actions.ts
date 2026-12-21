"use server"

import { revalidatePath } from "next/cache"

import { getSession } from "@/lib/auth"
import { ensureSeedData } from "@/lib/data"
import { uniqueSlug } from "@/lib/slug"
import {
  fetchAdminSnapshot,
  mapCampaignRow,
  mapProductRow,
  supabaseAdmin,
  type CampaignRow,
  type ProductRow,
} from "@/lib/supabase"
import type {
  AdminProductInput,
  AdminState,
  CampaignPatch,
  MutationResult,
  OrderStatus,
} from "@/types/admin"

async function requireAdmin(): Promise<void> {
  const session = await getSession()
  if (!session) {
    throw new Error("Accès non autorisé")
  }
}

function revalidateStorefront() {
  revalidatePath("/", "layout")
  revalidatePath("/")
  revalidatePath("/univers/[slug]", "page")
  revalidatePath("/produit/[slug]", "page")
  revalidatePath("/campagnes/[slug]", "page")
}

const NOT_CONFIGURED =
  "Supabase n'est pas configuré : les modifications restent locales."

/** Charge l'état admin complet (seed automatique si tables vides). */
export async function loadAdminSnapshotAction(): Promise<AdminState | null> {
  await requireAdmin()
  await ensureSeedData()
  return fetchAdminSnapshot()
}

/** Server Action explicite pour (re)amorcer la base. */
export async function seedDatabaseAction(): Promise<MutationResult> {
  await requireAdmin()
  const seeded = await ensureSeedData()
  if (!seeded) {
    return { ok: false, error: NOT_CONFIGURED }
  }
  revalidateStorefront()
  return { ok: true }
}

/* -------------------------------------------------------------------------- */
/*  Produits                                                                  */
/* -------------------------------------------------------------------------- */

export async function updateProductPriceAction(
  id: string,
  price: number,
): Promise<MutationResult> {
  await requireAdmin()
  const client = supabaseAdmin
  if (!client) return { ok: false, error: NOT_CONFIGURED }

  const value = Math.max(0, Math.round(price))
  const { error } = await client
    .from("products")
    .update({ price_fcfa: value })
    .eq("id", id)

  if (error) return { ok: false, error: error.message }
  revalidateStorefront()
  return { ok: true }
}

export async function updateProductStockAction(
  id: string,
  stock: number,
): Promise<MutationResult> {
  await requireAdmin()
  const client = supabaseAdmin
  if (!client) return { ok: false, error: NOT_CONFIGURED }

  const value = Math.max(0, Math.round(stock))
  const { error } = await client
    .from("products")
    .update({ stock: value })
    .eq("id", id)

  if (error) return { ok: false, error: error.message }
  revalidateStorefront()
  return { ok: true }
}

export async function updateProductVisibilityAction(
  id: string,
  isVisible: boolean,
): Promise<MutationResult> {
  await requireAdmin()
  const client = supabaseAdmin
  if (!client) return { ok: false, error: NOT_CONFIGURED }

  const { error } = await client
    .from("products")
    .update({ is_visible: isVisible })
    .eq("id", id)

  if (error) return { ok: false, error: error.message }
  revalidateStorefront()
  return { ok: true }
}

export async function updateProductDetailsAction(
  id: string,
  input: AdminProductInput,
): Promise<MutationResult> {
  await requireAdmin()
  const client = supabaseAdmin
  if (!client) return { ok: false, error: NOT_CONFIGURED }

  const { data, error } = await client
    .from("products")
    .update({
      name: input.name,
      description: input.description,
      price_fcfa: Math.max(0, Math.round(input.price_fcfa)),
      universe: input.universe,
      images: input.images,
      stock: Math.max(0, Math.round(input.stock)),
      is_featured: input.is_featured,
      is_customizable: input.is_customizable,
      is_visible: input.is_visible,
    })
    .eq("id", id)
    .select("*")
    .single()

  if (error || !data) {
    return { ok: false, error: error?.message ?? "Mise à jour impossible." }
  }
  revalidateStorefront()
  return { ok: true, product: mapProductRow(data as ProductRow) }
}

/* Alias demandé par audit (nom générique). */
export async function updateProductAction(
  id: string,
  input: AdminProductInput,
): Promise<MutationResult> {
  return updateProductDetailsAction(id, input)
}

export async function createProductAction(
  input: AdminProductInput,
): Promise<MutationResult> {
  await requireAdmin()
  const client = supabaseAdmin
  if (!client) return { ok: false, error: NOT_CONFIGURED }

  const { data: slugRows, error: slugError } = await client
    .from("products")
    .select("slug")
  if (slugError) return { ok: false, error: slugError.message }

  const existing = ((slugRows ?? []) as { slug: string }[]).map(
    (row) => row.slug,
  )
  const slug = uniqueSlug(input.name, existing)

  const { data, error } = await client
    .from("products")
    .insert({
      name: input.name,
      slug,
      description: input.description,
      price_fcfa: Math.max(0, Math.round(input.price_fcfa)),
      universe: input.universe,
      images: input.images,
      stock: Math.max(0, Math.round(input.stock)),
      is_featured: input.is_featured,
      is_customizable: input.is_customizable,
      is_visible: input.is_visible,
    })
    .select("*")
    .single()

  if (error || !data) {
    return { ok: false, error: error?.message ?? "Création impossible." }
  }
  revalidateStorefront()
  return { ok: true, product: mapProductRow(data as ProductRow) }
}

export async function deleteProductAction(
  id: string,
): Promise<MutationResult> {
  await requireAdmin()
  const client = supabaseAdmin
  if (!client) return { ok: false, error: NOT_CONFIGURED }

  const { error } = await client.from("products").delete().eq("id", id)
  if (error) return { ok: false, error: error.message }
  revalidateStorefront()
  return { ok: true }
}

/* -------------------------------------------------------------------------- */
/*  Campagnes                                                                 */
/* -------------------------------------------------------------------------- */

export async function updateCampaignAction(
  id: string,
  patch: CampaignPatch,
): Promise<MutationResult> {
  await requireAdmin()
  const client = supabaseAdmin
  if (!client) return { ok: false, error: NOT_CONFIGURED }

  const row: Record<string, unknown> = {}
  if (patch.title !== undefined) row.title = patch.title
  if (patch.subtitle !== undefined) row.subtitle = patch.subtitle
  if (patch.banner_message !== undefined) {
    row.banner_message = patch.banner_message
  }
  if (patch.discount_label !== undefined) {
    row.discount_label = patch.discount_label
  }
  if (patch.ends_at !== undefined) row.ends_at = patch.ends_at
  if (patch.is_active !== undefined) row.is_active = patch.is_active
  if (patch.product_ids !== undefined) row.product_ids = patch.product_ids

  if (Object.keys(row).length === 0) return { ok: true }

  const { data, error } = await client
    .from("campaigns")
    .update(row)
    .eq("id", id)
    .select("*")
    .single()

  if (error || !data) {
    return { ok: false, error: error?.message ?? "Mise à jour impossible." }
  }
  revalidateStorefront()
  return { ok: true, campaign: mapCampaignRow(data as CampaignRow) }
}

/* -------------------------------------------------------------------------- */
/*  Commandes                                                                 */
/* -------------------------------------------------------------------------- */

export async function updateOrderStatusAction(
  id: string,
  status: OrderStatus,
): Promise<MutationResult> {
  await requireAdmin()
  const client = supabaseAdmin
  if (!client) return { ok: false, error: NOT_CONFIGURED }

  const { error } = await client
    .from("orders")
    .update({ status })
    .eq("id", id)

  if (error) return { ok: false, error: error.message }
  revalidatePath("/admin/commandes")
  revalidatePath("/admin")
  return { ok: true }
}
