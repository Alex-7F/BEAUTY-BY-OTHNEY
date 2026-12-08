"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import type {
  CartItem,
  CartPersonalization,
  DeliveryZoneId,
  Product,
} from "@/types"
import { createCartLine } from "@/lib/cart-line"
import { DELIVERY_ZONES, getDeliveryZone } from "@/lib/delivery"

const STORAGE_KEY = "bbo-cart-v2"
const DELIVERY_KEY = "bbo-delivery-zone"

export interface AddToCartPayload {
  product: Product
  quantity?: number
  selectedVariants?: Record<string, string>
  personalization?: CartPersonalization
}

interface CartContextValue {
  items: CartItem[]
  /** Nombre total d'articles (somme des quantités). */
  count: number
  /** Sous-total en FCFA. */
  subtotal: number
  deliveryZone: DeliveryZoneId
  deliveryFee: number
  /** Total général = sous-total + livraison. */
  total: number
  isOpen: boolean
  isHydrated: boolean
  setDeliveryZone: (zone: DeliveryZoneId) => void
  addItem: (payload: AddToCartPayload) => void
  removeItem: (lineId: string) => void
  updateQuantity: (lineId: string, quantity: number) => void
  clearCart: () => void
  openCart: () => void
  closeCart: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== "object" || value === null) return false
  const item = value as Record<string, unknown>
  const product = item.product
  if (typeof product !== "object" || product === null) return false
  const p = product as Record<string, unknown>
  const hasLineId = typeof item.lineId === "string" && item.lineId.length > 0
  const hasLegacyId = typeof p.id === "string"
  return (
    (hasLineId || hasLegacyId) &&
    typeof p.name === "string" &&
    typeof p.price_fcfa === "number" &&
    typeof p.slug === "string" &&
    typeof item.quantity === "number" &&
    item.quantity > 0
  )
}

function normalizeLegacyItem(item: CartItem): CartItem {
  if (item.lineId && item.lineId.length > 0) return item
  const generated = createCartLine({
    product: item.product,
    quantity: item.quantity,
    selectedVariants: item.selectedVariants,
    personalization: item.personalization,
  })
  return generated
}

function readStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      // Ancienne clé éventuelle: on tente une lecture sécurisée
      const legacy = window.localStorage.getItem("bbo-cart-v1")
      if (!legacy) return []
      const parsedLegacy: unknown = JSON.parse(legacy)
      if (!Array.isArray(parsedLegacy)) return []
      return parsedLegacy.filter(isCartItem).map(normalizeLegacyItem)
    }
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isCartItem).map(normalizeLegacyItem)
  } catch {
    return []
  }
}

function readStoredZone(): DeliveryZoneId {
  try {
    const raw = window.localStorage.getItem(DELIVERY_KEY)
    if (raw && DELIVERY_ZONES.some((zone) => zone.id === raw)) {
      return raw as DeliveryZoneId
    }
  } catch {
    /* ignore */
  }
  return "cotonou"
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [deliveryZone, setDeliveryZoneState] =
    useState<DeliveryZoneId>("cotonou")
  const [isOpen, setIsOpen] = useState(false)
  const [isHydrated, setIsHydrated] = useState(false)

  // Réhydratation depuis le stockage local au montage.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setItems(readStoredCart())
    setDeliveryZoneState(readStoredZone())
    setIsHydrated(true)
  }, [])
  /* eslint-enable react-hooks/set-state-in-effect */

  // Persistance à chaque changement (après hydratation).
  useEffect(() => {
    if (!isHydrated) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
      window.localStorage.setItem(DELIVERY_KEY, deliveryZone)
    } catch {
      /* quota / mode privé : on ignore silencieusement */
    }
  }, [items, deliveryZone, isHydrated])

  const setDeliveryZone = useCallback((zone: DeliveryZoneId) => {
    setDeliveryZoneState(zone)
  }, [])

  const addItem = useCallback((payload: AddToCartPayload) => {
    const line = createCartLine({
      product: payload.product,
      quantity: payload.quantity ?? 1,
      selectedVariants: payload.selectedVariants,
      personalization: payload.personalization,
    })

    setItems((prev) => {
      const maxQuantity = Math.max(1, payload.product.stock)
      const existing = prev.find((item) => item.lineId === line.lineId)
      if (existing) {
        return prev.map((item) =>
          item.lineId === line.lineId
            ? {
                ...item,
                quantity: Math.min(item.quantity + line.quantity, maxQuantity),
              }
            : item,
        )
      }
      return [
        ...prev,
        { ...line, quantity: Math.min(line.quantity, maxQuantity) },
      ]
    })
    setIsOpen(true)
  }, [])

  const removeItem = useCallback((lineId: string) => {
    setItems((prev) => prev.filter((item) => item.lineId !== lineId))
  }, [])

  const updateQuantity = useCallback(
    (lineId: string, quantity: number) => {
      setItems((prev) =>
        prev
          .map((item) =>
            item.lineId === lineId
              ? {
                  ...item,
                  quantity: Math.max(
                    0,
                    Math.min(quantity, Math.max(1, item.product.stock)),
                  ),
                }
              : item,
          )
          .filter((item) => item.quantity > 0),
      )
    },
    [],
  )

  const clearCart = useCallback(() => setItems([]), [])
  const openCart = useCallback(() => setIsOpen(true), [])
  const closeCart = useCallback(() => setIsOpen(false), [])

  const count = useMemo(
    () => items.reduce((total, item) => total + item.quantity, 0),
    [items],
  )

  const subtotal = useMemo(
    () =>
      items.reduce(
        (total, item) => total + item.product.price_fcfa * item.quantity,
        0,
      ),
    [items],
  )

  const deliveryFee = useMemo(
    () => getDeliveryZone(deliveryZone).price_fcfa,
    [deliveryZone],
  )

  const total = useMemo(
    () => subtotal + deliveryFee,
    [subtotal, deliveryFee],
  )

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count,
      subtotal,
      deliveryZone,
      deliveryFee,
      total,
      isOpen,
      isHydrated,
      setDeliveryZone,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      openCart,
      closeCart,
    }),
    [
      items,
      count,
      subtotal,
      deliveryZone,
      deliveryFee,
      total,
      isOpen,
      isHydrated,
      setDeliveryZone,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      openCart,
      closeCart,
    ],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error("useCart doit être utilisé dans un <CartProvider>.")
  }
  return context
}
