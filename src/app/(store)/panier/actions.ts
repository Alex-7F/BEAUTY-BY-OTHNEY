"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"

import { getDeliveryZone } from "@/lib/delivery"
import { supabaseAdmin } from "@/lib/supabase"
import type { AdminOrder, AdminOrderItem } from "@/types/admin"
import type { DeliveryZoneId } from "@/types"

const orderItemSchema = z.object({
  productId: z.uuid(),
  quantity: z.number().int().positive().max(100),
  variants: z.record(z.string(), z.string()).optional(),
  personalization: z
    .object({
      customText: z.string().trim().max(200).optional(),
      ribbonColor: z.string().trim().max(60).optional(),
    })
    .optional(),
})

function normalizeBeninPhone(value: string): string {
  let digits = value.replace(/\D/g, "")
  if (digits.startsWith("229")) digits = digits.slice(3)
  if (digits.startsWith("00229")) digits = digits.slice(5)
  if (/^[1-9]\d{7}$/.test(digits)) digits = `01${digits}`
  if (/^[1-9]\d{9}$/.test(digits)) digits = `0${digits}`
  return digits
}

const createOrderSchema = z.object({
  customer_name: z.string().trim().min(2).max(120),
  customer_phone: z
    .string()
    .trim()
    .transform(normalizeBeninPhone)
    .refine((value) => /^0[1-9]\d{8}$/.test(value), {
      message: "Numéro de téléphone béninois invalide.",
    }),
  delivery_zone: z
    .enum(["cotonou", "abomey-calavi", "autres-villes", "retrait-atelier"])
    .optional(),
  note: z.string().trim().max(500).optional(),
  total_fcfa: z.number().int().nonnegative().optional(),
  items: z.array(orderItemSchema).min(1).max(50),
})

export type CreateOrderInput = z.input<typeof createOrderSchema>

export type CreateOrderResult =
  | { ok: true; order: AdminOrder }
  | { ok: false; error: string }

interface ProductPriceRow {
  id: string
  name: string
  price_fcfa: number
  stock: number
  is_visible: boolean | null
}

function generateReference(): string {
  return `BBO-${new Date().getFullYear()}-${crypto
    .randomUUID()
    .slice(0, 8)
    .toUpperCase()}`
}

export async function createOrderAction(
  orderData: CreateOrderInput,
): Promise<CreateOrderResult> {
  const parsed = createOrderSchema.safeParse(orderData)
  if (!parsed.success) {
    console.error("Détail de l'erreur createOrderAction :", parsed.error.flatten())
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Données de commande invalides.",
    }
  }

  const client = supabaseAdmin
  if (!client) {
    console.error("Détail de l'erreur createOrderAction :", "supabaseAdmin indisponible")
    return { ok: false, error: "Service de commande indisponible." }
  }

  const input = parsed.data
  const productIds = [...new Set(input.items.map((item) => item.productId))]

  try {
    const { data: products, error: productsError } = await client
      .from("products")
      .select("id, name, price_fcfa, stock, is_visible")
      .in("id", productIds)
      .eq("is_visible", true)

    if (productsError || !products) {
      console.error("Détail de l'erreur createOrderAction :", productsError)
      return { ok: false, error: "Impossible de vérifier le catalogue." }
    }

    const byId = new Map<string, ProductPriceRow>(
      (products as ProductPriceRow[]).map((row) => [row.id, row]),
    )
    const requestedQuantities = new Map<string, number>()

    for (const item of input.items) {
      const product = byId.get(item.productId)
      if (!product) {
        return { ok: false, error: "Un article sélectionné n'est plus disponible." }
      }
      requestedQuantities.set(
        item.productId,
        (requestedQuantities.get(item.productId) ?? 0) + item.quantity,
      )
    }

    for (const [productId, quantity] of requestedQuantities) {
      const product = byId.get(productId)
      if (product && quantity > product.stock) {
        return {
          ok: false,
          error: `Stock insuffisant pour « ${product.name} ».`,
        }
      }
    }

    const items: AdminOrderItem[] = input.items.map((item) => {
      const product = byId.get(item.productId) as ProductPriceRow
      return {
        productId: product.id,
        productName: product.name,
        quantity: item.quantity,
        unitPriceFcfa: product.price_fcfa,
        ...(item.variants ? { variants: item.variants } : {}),
        ...(item.personalization
          ? { personalization: item.personalization }
          : {}),
      }
    })

    const subtotal = items.reduce(
      (sum, item) => sum + item.unitPriceFcfa * item.quantity,
      0,
    )
    const deliveryFee =
      input.delivery_zone === undefined
        ? 0
        : getDeliveryZone(input.delivery_zone as DeliveryZoneId).price_fcfa
    const totalFcfa = subtotal + deliveryFee

    const reference = generateReference()

    const payload = {
      reference,
      customer_name: input.customer_name,
      customer_phone: input.customer_phone,
      delivery_zone: input.delivery_zone ?? "cotonou",
      delivery_fee_fcfa: deliveryFee,
      items,
      total_fcfa: totalFcfa,
      status: "nouvelle",
      ...(input.note ? { note: input.note } : {}),
    }

    let insert = await client.from("orders").insert(payload).select("*").single()

    if (insert.error && /column .*note.* does not exist/i.test(insert.error.message)) {
      const withoutNote = { ...payload }
      delete withoutNote.note
      insert = await client
        .from("orders")
        .insert(withoutNote)
        .select("*")
        .single()
    }

    if (insert.error || !insert.data) {
      console.error("Détail de l'erreur createOrderAction :", insert.error)
      return {
        ok: false,
        error: "Impossible d'enregistrer la commande pour le moment.",
      }
    }

    revalidatePath("/admin/commandes")
    revalidatePath("/admin")
    return { ok: true, order: insert.data as unknown as AdminOrder }
  } catch (err) {
    console.error("Détail de l'erreur createOrderAction :", err)
    return { ok: false, error: "Impossible d'enregistrer la commande." }
  }
}
