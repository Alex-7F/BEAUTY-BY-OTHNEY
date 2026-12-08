"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"

import { CAMPAIGNS, PRODUCTS, getActiveCampaign } from "@/lib/constants"
import { getDeliveryZone } from "@/lib/delivery"
import type {
  AdminCampaign,
  AdminOrder,
  AdminOrderItem,
  AdminProduct,
  AdminState,
  OrderStatus,
} from "@/types/admin"
import type { DeliveryZoneId, Product, UniverseType } from "@/types"

const STORAGE_KEY = "bbo-admin-store-v1"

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

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
}

/* -------------------------------------------------------------------------- */
/*  Données de démonstration                                                  */
/* -------------------------------------------------------------------------- */

function createSeedProducts(): AdminProduct[] {
  return PRODUCTS.map((product) => ({ ...product, is_visible: true }))
}

function createSeedCampaign(): AdminCampaign {
  const active = getActiveCampaign() ?? CAMPAIGNS[0]
  const featuredIds = PRODUCTS.filter((product) => product.is_featured).map(
    (product) => product.id,
  )

  return {
    id: active?.id ?? "camp-demo",
    title: active?.title ?? "Campagne éphémère",
    subtitle: active?.subtitle ?? "",
    slug: active?.slug ?? "campagne-ephemere",
    banner_message: active
      ? `${active.title}${active.discount_label ? ` — ${active.discount_label}` : ""}`
      : "Découvrez nos créations du moment",
    banner_image: active?.banner_image ?? "",
    discount_label: active?.discount_label,
    ends_at: "2026-02-14",
    is_active: active?.is_active ?? false,
    product_ids:
      featuredIds.length > 0
        ? featuredIds
        : PRODUCTS.slice(0, 4).map((product) => product.id),
  }
}

function buildItem(
  product: Product,
  quantity: number,
  extras?: Pick<AdminOrderItem, "variants" | "personalization">,
): AdminOrderItem {
  return {
    productId: product.id,
    productName: product.name,
    quantity,
    unitPriceFcfa: product.price_fcfa,
    ...extras,
  }
}

function makeOrder(
  order: Omit<
    AdminOrder,
    "delivery_fee_fcfa" | "total_fcfa" | "items"
  > & { items: AdminOrderItem[] },
): AdminOrder {
  const zone = getDeliveryZone(order.delivery_zone)
  const subtotal = order.items.reduce(
    (sum, item) => sum + item.unitPriceFcfa * item.quantity,
    0,
  )
  return {
    ...order,
    delivery_fee_fcfa: zone.price_fcfa,
    total_fcfa: subtotal + zone.price_fcfa,
  }
}

function createSeedOrders(): AdminOrder[] {
  const perruque = PRODUCTS[0]
  const kit =
    PRODUCTS.find((product) => product.slug === "kit-soin-capillaire-premium") ??
    PRODUCTS[0]
  const box =
    PRODUCTS.find((product) => product.universe === "box-cadeaux") ??
    PRODUCTS[0]

  return [
    makeOrder({
      id: "ord-014",
      reference: "BBO-2026-014",
      customer_name: "Aïcha Sossou",
      customer_phone: "+229 01 45 67 89 01",
      delivery_zone: "cotonou" as DeliveryZoneId,
      items: [
        buildItem(perruque, 1, {
          variants: { Longueur: "24 pouces", "Type de lace": "Lace frontale" },
        }),
        buildItem(kit, 1),
      ],
      status: "nouvelle",
      created_at: "2026-12-07T09:15:00+01:00",
    }),
    makeOrder({
      id: "ord-013",
      reference: "BBO-2026-013",
      customer_name: "Merveille Dossou",
      customer_phone: "+229 01 97 12 34 56",
      delivery_zone: "abomey-calavi" as DeliveryZoneId,
      items: [
        buildItem(box, 1, {
          personalization: {
            customText: "Pour maman, avec tout mon amour",
            ribbonColor: "Or",
          },
        }),
      ],
      status: "en-preparation",
      created_at: "2026-12-06T16:40:00+01:00",
    }),
    makeOrder({
      id: "ord-012",
      reference: "BBO-2026-012",
      customer_name: "Grâce Houngbédji",
      customer_phone: "+229 01 66 23 45 67",
      delivery_zone: "autres-villes" as DeliveryZoneId,
      items: [buildItem(perruque, 1)],
      status: "expediee",
      created_at: "2026-12-04T11:05:00+01:00",
    }),
    makeOrder({
      id: "ord-011",
      reference: "BBO-2026-011",
      customer_name: "Sandrine Agossou",
      customer_phone: "+229 01 55 78 90 12",
      delivery_zone: "retrait-atelier" as DeliveryZoneId,
      items: [buildItem(kit, 2)],
      status: "annulee",
      created_at: "2026-12-02T08:30:00+01:00",
    }),
  ]
}

function createSeedState(): AdminState {
  return {
    products: createSeedProducts(),
    campaign: createSeedCampaign(),
    orders: createSeedOrders(),
  }
}

function isAdminState(value: unknown): value is AdminState {
  if (typeof value !== "object" || value === null) return false
  const candidate = value as Partial<AdminState>
  return (
    Array.isArray(candidate.products) &&
    Array.isArray(candidate.orders) &&
    typeof candidate.campaign === "object" &&
    candidate.campaign !== null
  )
}

/* -------------------------------------------------------------------------- */
/*  Contexte                                                                  */
/* -------------------------------------------------------------------------- */

interface AdminStoreValue extends AdminState {
  hydrated: boolean
  addProduct: (input: AdminProductInput) => void
  updateProduct: (id: string, patch: Partial<AdminProduct>) => void
  deleteProduct: (id: string) => void
  setProductPrice: (id: string, price: number) => void
  setProductStock: (id: string, stock: number) => void
  toggleProductVisibility: (id: string) => void
  updateCampaign: (patch: Partial<AdminCampaign>) => void
  setCampaignActive: (active: boolean) => void
  toggleCampaignProduct: (productId: string) => void
  updateOrderStatus: (id: string, status: OrderStatus) => void
  resetDemoData: () => void
}

const AdminStoreContext = createContext<AdminStoreValue | null>(null)

export function AdminStoreProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [state, setState] = useState<AdminState>(createSeedState)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed: unknown = JSON.parse(raw)
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (isAdminState(parsed)) setState(parsed)
      }
    } catch {
      // Données corrompues : on conserve le seed.
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Quota / navigation privée : on ignore silencieusement.
    }
  }, [state, hydrated])

  const patchProduct = useCallback(
    (id: string, patch: Partial<AdminProduct>) => {
      setState((prev) => ({
        ...prev,
        products: prev.products.map((product) =>
          product.id === id ? { ...product, ...patch } : product,
        ),
      }))
    },
    [],
  )

  const addProduct = useCallback((input: AdminProductInput) => {
    setState((prev) => {
      const baseSlug = slugify(input.name) || "produit"
      let slug = baseSlug
      let counter = 2
      const existing = new Set(prev.products.map((product) => product.slug))
      while (existing.has(slug)) {
        slug = `${baseSlug}-${counter}`
        counter += 1
      }

      const product: AdminProduct = {
        id:
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `prod-${Date.now()}`,
        name: input.name.trim(),
        slug,
        description: input.description.trim(),
        price_fcfa: Math.max(0, Math.round(input.price_fcfa)),
        universe: input.universe,
        images: input.images,
        stock: Math.max(0, Math.round(input.stock)),
        is_featured: input.is_featured,
        is_customizable: input.is_customizable,
        is_visible: input.is_visible,
        created_at: new Date().toISOString(),
      }

      return { ...prev, products: [product, ...prev.products] }
    })
  }, [])

  const deleteProduct = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((product) => product.id !== id),
      campaign: {
        ...prev.campaign,
        product_ids: prev.campaign.product_ids.filter(
          (productId) => productId !== id,
        ),
      },
    }))
  }, [])

  const updateCampaign = useCallback((patch: Partial<AdminCampaign>) => {
    setState((prev) => ({
      ...prev,
      campaign: { ...prev.campaign, ...patch },
    }))
  }, [])

  const setCampaignActive = useCallback((active: boolean) => {
    setState((prev) => ({
      ...prev,
      campaign: { ...prev.campaign, is_active: active },
    }))
  }, [])

  const toggleCampaignProduct = useCallback((productId: string) => {
    setState((prev) => {
      const exists = prev.campaign.product_ids.includes(productId)
      return {
        ...prev,
        campaign: {
          ...prev.campaign,
          product_ids: exists
            ? prev.campaign.product_ids.filter((id) => id !== productId)
            : [...prev.campaign.product_ids, productId],
        },
      }
    })
  }, [])

  const updateOrderStatus = useCallback((id: string, status: OrderStatus) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((order) =>
        order.id === id ? { ...order, status } : order,
      ),
    }))
  }, [])

  const resetDemoData = useCallback(() => {
    setState(createSeedState())
  }, [])

  const value = useMemo<AdminStoreValue>(
    () => ({
      ...state,
      hydrated,
      addProduct,
      updateProduct: patchProduct,
      deleteProduct,
      setProductPrice: (id, price) =>
        patchProduct(id, { price_fcfa: Math.max(0, Math.round(price)) }),
      setProductStock: (id, stock) =>
        patchProduct(id, { stock: Math.max(0, Math.round(stock)) }),
      toggleProductVisibility: (id) => {
        setState((prev) => ({
          ...prev,
          products: prev.products.map((product) =>
            product.id === id
              ? { ...product, is_visible: !product.is_visible }
              : product,
          ),
        }))
      },
      updateCampaign,
      setCampaignActive,
      toggleCampaignProduct,
      updateOrderStatus,
      resetDemoData,
    }),
    [
      state,
      hydrated,
      addProduct,
      patchProduct,
      deleteProduct,
      updateCampaign,
      setCampaignActive,
      toggleCampaignProduct,
      updateOrderStatus,
      resetDemoData,
    ],
  )

  return (
    <AdminStoreContext.Provider value={value}>
      {children}
    </AdminStoreContext.Provider>
  )
}

export function useAdminStore(): AdminStoreValue {
  const context = useContext(AdminStoreContext)
  if (!context) {
    throw new Error(
      "useAdminStore doit être utilisé à l'intérieur d'AdminStoreProvider",
    )
  }
  return context
}
