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
import type { CartItem, Product } from "@/types"

const STORAGE_KEY = "bbo-cart-v1"

interface CartContextValue {
  items: CartItem[]
  /** Nombre total d'articles (somme des quantités). */
  count: number
  /** Sous-total en FCFA. */
  subtotal: number
  isOpen: boolean
  isHydrated: boolean
  addItem: (product: Product, quantity?: number) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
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
  return (
    typeof p.id === "string" &&
    typeof p.name === "string" &&
    typeof p.price_fcfa === "number" &&
    typeof p.slug === "string" &&
    typeof item.quantity === "number" &&
    item.quantity > 0
  )
}

function readStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isCartItem)
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [isHydrated, setIsHydrated] = useState(false)

  // Réhydratation depuis le stockage local au montage.
  // Lecture volontairement post-hydratation pour éviter tout mismatch SSR.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setItems(readStoredCart())
    setIsHydrated(true)
  }, [])
  /* eslint-enable react-hooks/set-state-in-effect */

  // Persistance à chaque changement (après hydratation).
  useEffect(() => {
    if (!isHydrated) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      /* quota / mode privé : on ignore silencieusement */
    }
  }, [items, isHydrated])

  const addItem = useCallback((product: Product, quantity = 1) => {
    setItems((prev) => {
      const maxQuantity = Math.max(1, product.stock)
      const existing = prev.find((item) => item.product.id === product.id)
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? {
                ...item,
                quantity: Math.min(item.quantity + quantity, maxQuantity),
              }
            : item,
        )
      }
      return [
        ...prev,
        { product, quantity: Math.min(quantity, maxQuantity) },
      ]
    })
    setIsOpen(true)
  }, [])

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.product.id !== productId))
  }, [])

  const updateQuantity = useCallback(
    (productId: string, quantity: number) => {
      setItems((prev) =>
        prev
          .map((item) =>
            item.product.id === productId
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

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count,
      subtotal,
      isOpen,
      isHydrated,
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
      isOpen,
      isHydrated,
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
