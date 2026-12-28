"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"
import { toast } from "sonner"

import {
  createProductAction,
  deleteOrderAction,
  deleteProductAction,
  loadAdminSnapshotAction,
  updateCampaignAction,
  updateOrderStatusAction,
  updateProductDetailsAction,
  updateProductPriceAction,
  updateProductStockAction,
  updateProductVisibilityAction,
} from "@/app/admin/data-actions"
import { CAMPAIGNS, PRODUCTS, getActiveCampaign } from "@/lib/constants"
import { getDeliveryZone } from "@/lib/delivery"
import { isSupabaseConfigured } from "@/lib/env"
import { uniqueSlug } from "@/lib/slug"
import { SYNC_ERROR_MESSAGE } from "@/lib/sync-error"
import type {
  AdminCampaign,
  AdminOrder,
  AdminOrderItem,
  AdminProduct,
  AdminProductInput,
  AdminState,
  CampaignPatch,
  MutationResult,
  OrderStatus,
} from "@/types/admin"
import type { DeliveryZoneId, Product } from "@/types"

const STORAGE_KEY = "bbo-admin-store-v1"
const IS_PROD = process.env.NODE_ENV === "production"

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

function createEmptyState(): AdminState {
  return {
    products: [],
    orders: [],
    campaign: {
      id: "",
      title: "",
      subtitle: "",
      slug: "",
      banner_message: "",
      banner_image: "",
      is_active: false,
      product_ids: [],
    },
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
  order: Omit<AdminOrder, "delivery_fee_fcfa" | "total_fcfa" | "items"> & {
    items: AdminOrderItem[]
  },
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

function createLocalProduct(
  input: AdminProductInput,
  existing: AdminProduct[],
): AdminProduct {
  return {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `prod-${Date.now()}`,
    name: input.name.trim(),
    slug: uniqueSlug(
      input.name,
      existing.map((product) => product.slug),
    ),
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
}

function toCampaignPatch(patch: Partial<AdminCampaign>): CampaignPatch {
  const result: CampaignPatch = {}
  if (patch.title !== undefined) result.title = patch.title
  if (patch.subtitle !== undefined) result.subtitle = patch.subtitle
  if (patch.banner_message !== undefined) {
    result.banner_message = patch.banner_message
  }
  if ("discount_label" in patch) {
    result.discount_label = patch.discount_label ?? null
  }
  if ("ends_at" in patch) result.ends_at = patch.ends_at ?? null
  if (patch.is_active !== undefined) result.is_active = patch.is_active
  if (patch.product_ids !== undefined) result.product_ids = patch.product_ids
  return result
}

interface AdminStoreValue extends AdminState {
  hydrated: boolean
  syncedWithSupabase: boolean
  syncError: boolean
  addProduct: (input: AdminProductInput) => Promise<MutationResult>
  updateProduct: (
    id: string,
    input: AdminProductInput,
  ) => Promise<MutationResult>
  deleteProduct: (id: string) => Promise<MutationResult>
  setProductPrice: (id: string, price: number) => Promise<MutationResult>
  setProductStock: (id: string, stock: number) => Promise<MutationResult>
  toggleProductVisibility: (id: string) => Promise<MutationResult>
  updateCampaign: (patch: Partial<AdminCampaign>) => Promise<MutationResult>
  setCampaignActive: (active: boolean) => Promise<MutationResult>
  toggleCampaignProduct: (productId: string) => void
  updateOrderStatus: (id: string, status: OrderStatus) => void
  deleteOrder: (id: string) => Promise<MutationResult>
  resetDemoData: () => void
}

const AdminStoreContext = createContext<AdminStoreValue | null>(null)

export function AdminStoreProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [state, setState] = useState<AdminState>(() =>
    IS_PROD ? createEmptyState() : createSeedState(),
  )
  const [hydrated, setHydrated] = useState(false)
  const [syncedWithSupabase, setSynced] = useState(false)
  const [syncError, setSyncError] = useState(false)

  const reportSyncError = useCallback((result: MutationResult) => {
    if (result.ok) {
      setSyncError(false)
      return true
    }
    setSyncError(true)
    toast.error(SYNC_ERROR_MESSAGE)
    return false
  }, [])

  const loadLocalDraft = useCallback((): AdminState | null => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (!raw) return null
      const parsed: unknown = JSON.parse(raw)
      return isAdminState(parsed) ? parsed : null
    } catch {
      return null
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      if (isSupabaseConfigured) {
        try {
          const result = await loadAdminSnapshotAction()
          if (!result.ok) throw new Error(result.error)
          if (cancelled) return
          setState(result.state)
          setSynced(true)
          setSyncError(false)
        } catch {
          if (cancelled) return
          setSynced(false)
          setSyncError(true)
          toast.error(SYNC_ERROR_MESSAGE)
          if (!IS_PROD) {
            const draft = loadLocalDraft()
            if (draft) setState(draft)
          } else {
            setState(createEmptyState())
          }
        }
      } else if (!IS_PROD) {
        const draft = loadLocalDraft()
        if (draft) setState(draft)
      } else {
        setSyncError(true)
        toast.error(SYNC_ERROR_MESSAGE)
      }

      if (!cancelled) setHydrated(true)
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [loadLocalDraft])

  useEffect(() => {
    if (IS_PROD || !hydrated || syncedWithSupabase) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {}
  }, [state, hydrated, syncedWithSupabase])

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

  const addProduct = useCallback(
    async (input: AdminProductInput): Promise<MutationResult> => {
      if (isSupabaseConfigured) {
        const result = await createProductAction(input)
        if (!reportSyncError(result)) return result
        const created = result.product
        setState((prev) => ({
          ...prev,
          products: [created ?? createLocalProduct(input, prev.products), ...prev.products],
        }))
        return result
      }

      setState((prev) => ({
        ...prev,
        products: [createLocalProduct(input, prev.products), ...prev.products],
      }))
      return { ok: true }
    },
    [reportSyncError],
  )

  const updateProduct = useCallback(
    async (id: string, input: AdminProductInput): Promise<MutationResult> => {
      if (isSupabaseConfigured) {
        const result = await updateProductDetailsAction(id, input)
        if (!reportSyncError(result)) return result
        patchProduct(id, result.product ?? input)
        return result
      }

      patchProduct(id, input)
      return { ok: true }
    },
    [patchProduct, reportSyncError],
  )

  const deleteProduct = useCallback(
    async (id: string): Promise<MutationResult> => {
      if (isSupabaseConfigured) {
        const result = await deleteProductAction(id)
        if (!reportSyncError(result)) return result
      }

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
      return { ok: true }
    },
    [reportSyncError],
  )

  const setProductPrice = useCallback(
    async (id: string, price: number): Promise<MutationResult> => {
      const value = Math.max(0, Math.round(price))
      if (isSupabaseConfigured) {
        const result = await updateProductPriceAction(id, value)
        if (!reportSyncError(result)) return result
      }
      patchProduct(id, { price_fcfa: value })
      return { ok: true }
    },
    [patchProduct, reportSyncError],
  )

  const setProductStock = useCallback(
    async (id: string, stock: number): Promise<MutationResult> => {
      const value = Math.max(0, Math.round(stock))
      if (isSupabaseConfigured) {
        const result = await updateProductStockAction(id, value)
        if (!reportSyncError(result)) return result
      }
      patchProduct(id, { stock: value })
      return { ok: true }
    },
    [patchProduct, reportSyncError],
  )

  const toggleProductVisibility = useCallback(
    async (id: string): Promise<MutationResult> => {
      const current = state.products.find((product) => product.id === id)
      if (!current) return { ok: false, error: "Produit introuvable." }
      const next = !current.is_visible
      if (isSupabaseConfigured) {
        const result = await updateProductVisibilityAction(id, next)
        if (!reportSyncError(result)) return result
      }
      patchProduct(id, { is_visible: next })
      return { ok: true }
    },
    [state.products, patchProduct, reportSyncError],
  )

  const updateCampaign = useCallback(
    async (patch: Partial<AdminCampaign>): Promise<MutationResult> => {
      if (isSupabaseConfigured) {
        const result = await updateCampaignAction(
          state.campaign.id,
          toCampaignPatch(patch),
        )
        if (!reportSyncError(result)) return result
        setState((prev) => ({
          ...prev,
          campaign: result.campaign ?? { ...prev.campaign, ...patch },
        }))
        return result
      }

      setState((prev) => ({
        ...prev,
        campaign: { ...prev.campaign, ...patch },
      }))
      return { ok: true }
    },
    [state.campaign.id, reportSyncError],
  )

  const setCampaignActive = useCallback(
    async (active: boolean): Promise<MutationResult> => {
      return updateCampaign({ is_active: active })
    },
    [updateCampaign],
  )

  const toggleCampaignProduct = useCallback(
    (productId: string) => {
      const current = state.campaign
      const exists = current.product_ids.includes(productId)
      const nextIds = exists
        ? current.product_ids.filter((id) => id !== productId)
        : [...current.product_ids, productId]

      const apply = () =>
        setState((prev) => ({
          ...prev,
          campaign: { ...prev.campaign, product_ids: nextIds },
        }))

      if (isSupabaseConfigured) {
        void updateCampaignAction(current.id, { product_ids: nextIds }).then(
          (result) => {
            if (reportSyncError(result)) apply()
          },
        )
        return
      }

      apply()
    },
    [state.campaign, reportSyncError],
  )

  const updateOrderStatus = useCallback(
    (id: string, status: OrderStatus) => {
      const apply = () =>
        setState((prev) => ({
          ...prev,
          orders: prev.orders.map((order) =>
            order.id === id ? { ...order, status } : order,
          ),
        }))

      if (isSupabaseConfigured) {
        void updateOrderStatusAction(id, status).then((result) => {
          if (reportSyncError(result)) apply()
        })
        return
      }

      apply()
    },
    [reportSyncError],
  )

  const deleteOrder = useCallback(
    async (id: string): Promise<MutationResult> => {
      if (isSupabaseConfigured) {
        try {
          await deleteOrderAction(id)
        } catch {
          toast.error(SYNC_ERROR_MESSAGE)
          return { ok: false, error: SYNC_ERROR_MESSAGE }
        }
      }
      setState((prev) => ({
        ...prev,
        orders: prev.orders.filter((order) => order.id !== id),
      }))
      return { ok: true }
    },
    [],
  )

  const resetDemoData = useCallback(() => {
    if (IS_PROD) return
    const seed = createSeedState()
    setState(seed)
  }, [])

  const value = useMemo<AdminStoreValue>(
    () => ({
      ...state,
      hydrated,
      syncedWithSupabase,
      syncError,
      addProduct,
      updateProduct,
      deleteProduct,
      setProductPrice,
      setProductStock,
      toggleProductVisibility,
      updateCampaign,
      setCampaignActive,
      toggleCampaignProduct,
      updateOrderStatus,
      deleteOrder,
      resetDemoData,
    }),
    [
      state,
      hydrated,
      syncedWithSupabase,
      syncError,
      addProduct,
      updateProduct,
      deleteProduct,
      setProductPrice,
      setProductStock,
      toggleProductVisibility,
      updateCampaign,
      setCampaignActive,
      toggleCampaignProduct,
      updateOrderStatus,
      deleteOrder,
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
