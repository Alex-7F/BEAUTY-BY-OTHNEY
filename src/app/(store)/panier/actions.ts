"use server"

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

const createOrderSchema = z.object({
  customer_name: z.string().trim().min(2).max(120),
  customer_phone: z
    .string()
    .trim()
    .transform((value) => value.replace(/[\s.\-()]/g, ""))
    .refine((value) => /^(?:\+229|229)?0[1-9]\d{8}$/.test(value), {
      message: "Numéro de téléphone béninois invalide.",
    })
    .transform((value) => value.replace(/^\+?229/, "")),
  delivery_zone: z.enum([
    "cotonou",
    "abomey-calavi",
    "autres-villes",
    "retrait-atelier",
  ]),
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

export async function createOrderAction(
  orderData: CreateOrderInput,
): Promise<CreateOrderResult> {
  const parsed = createOrderSchema.safeParse(orderData)
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Données de commande invalides.",
    }
  }

  const client = supabaseAdmin
  if (!client) {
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
    const deliveryZone = getDeliveryZone(input.delivery_zone as DeliveryZoneId)
    const totalFcfa = subtotal + deliveryZone.price_fcfa

    const reference = `BBO-${new Date().getFullYear()}-${crypto
      .randomUUID()
      .slice(0, 8)
      .toUpperCase()}`

    const { data, error } = await client
      .from("orders")
      .insert({
        reference,
        customer_name: input.customer_name,
        customer_phone: input.customer_phone,
        delivery_zone: input.delivery_zone,
        delivery_fee_fcfa: deliveryZone.price_fcfa,
        items,
        total_fcfa: totalFcfa,
        status: "nouvelle",
      })
      .select("*")
      .single()

    if (error || !data) {
      return {
        ok: false,
        error: error?.message ?? "Impossible d'enregistrer la commande.",
      }
    }

    return { ok: true, order: data as unknown as AdminOrder }
  } catch {
    return { ok: false, error: "Impossible d'enregistrer la commande." }
  }
}
