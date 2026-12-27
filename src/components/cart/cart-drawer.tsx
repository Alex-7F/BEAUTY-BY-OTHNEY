"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react"

import { useCart } from "@/components/cart/cart-provider"
// import { DeliverySelector } from "@/components/cart/delivery-selector"
import { WhatsappCheckoutModal } from "@/components/cart/whatsapp-checkout-modal"
import { Button } from "@/components/ui/button"
import { formatFCFA } from "@/lib/format"
import {
  formatPersonalization,
  formatSelectedVariants,
} from "@/lib/cart-line"

export function CartDrawer() {
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const {
    items,
    count,
    subtotal,
    // deliveryZone,
    // deliveryFee,
    // total,
    isOpen,
    closeCart,
    removeItem,
    updateQuantity,
    clearCart,
  } = useCart()

  // Fermeture au clavier + verrouillage du scroll quand le tiroir est ouvert.
  useEffect(() => {
    if (!isOpen) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeCart()
    }

    document.addEventListener("keydown", onKeyDown)
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    return () => {
      document.removeEventListener("keydown", onKeyDown)
      document.body.style.overflow = originalOverflow
    }
  }, [isOpen, closeCart])

  return (
    <div
      aria-hidden={!isOpen}
      className={`fixed inset-0 z-[70] ${isOpen ? "" : "pointer-events-none"}`}
    >
      {/* Voile */}
      <div
        onClick={closeCart}
        className={`absolute inset-0 bg-espresso/40 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Panneau */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Panier"
        className={`absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-background shadow-2xl transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <header className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="size-5 text-accent" />
            <h2 className="font-heading text-lg font-semibold">
              Votre panier
            </h2>
            <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
              {count}
            </span>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Fermer le panier"
            className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <div className="flex size-16 items-center justify-center rounded-full bg-muted">
                <ShoppingBag className="size-7 text-muted-foreground" />
              </div>
              <p className="font-heading text-lg">Votre panier est vide</p>
              <p className="max-w-[16rem] text-sm text-muted-foreground">
                Parcourez nos univers et ajoutez vos coups de cœur.
              </p>
              <Button onClick={closeCart} variant="outline" className="mt-2 min-h-11">
                Continuer mes achats
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              <ul className="flex flex-col gap-4">
                {items.map((item) => {
                  const variants = formatSelectedVariants(
                    item.selectedVariants,
                  )
                  const personalization = formatPersonalization(
                    item.personalization,
                  )
                  return (
                    <li
                      key={item.lineId}
                      className="flex gap-3 rounded-xl border border-border/70 bg-card p-2.5"
                    >
                      <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                        <Image
                          src={item.product.images[0]}
                          alt={item.product.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <p className="line-clamp-2 text-sm font-medium leading-snug">
                          {item.product.name}
                        </p>
                        {variants ? (
                          <p className="mt-0.5 text-[0.7rem] text-muted-foreground">
                            {variants}
                          </p>
                        ) : null}
                        {personalization ? (
                          <p className="mt-0.5 line-clamp-2 text-[0.7rem] text-accent">
                            {personalization}
                          </p>
                        ) : null}
                        <p className="mt-1 text-sm font-semibold text-foreground">
                          {formatFCFA(item.product.price_fcfa * item.quantity)}
                        </p>
                        <div className="mt-auto flex items-center justify-between pt-2">
                          <div className="flex items-center rounded-full border border-border">
                            <button
                              type="button"
                              aria-label="Diminuer la quantité"
                              onClick={() =>
                                updateQuantity(
                                  item.lineId,
                                  item.quantity - 1,
                                )
                              }
                              className="flex size-8 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                            >
                              <Minus className="size-3.5" />
                            </button>
                            <span className="w-7 text-center text-sm font-medium">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Augmenter la quantité"
                              onClick={() =>
                                updateQuantity(
                                  item.lineId,
                                  item.quantity + 1,
                                )
                              }
                              className="flex size-8 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                            >
                              <Plus className="size-3.5" />
                            </button>
                          </div>
                          <button
                            type="button"
                            aria-label={`Retirer ${item.product.name}`}
                            onClick={() => removeItem(item.lineId)}
                            className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>

              {/*
              Zone de livraison (désactivée pour le moment)
              <div className="rounded-xl border border-border/70 bg-muted/40 p-3">
                <DeliverySelector compact />
              </div>
              */}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <footer className="border-t border-border bg-background px-5 py-4">
            <dl className="mb-3 flex flex-col gap-1 text-sm">
              {/*
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Sous-total</dt>
                <dd>{formatFCFA(subtotal)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Livraison</dt>
                <dd>{deliveryFee === 0 ? <span className="text-emerald-600">Gratuit</span> : formatFCFA(deliveryFee)}</dd>
              </div>
              */}
              <div className="mt-1 flex items-center justify-between border-t border-border pt-2">
                <dt className="font-semibold">Total</dt>
                <dd className="font-heading text-xl font-semibold">
                  {formatFCFA(subtotal)}
                </dd>
              </div>
            </dl>

            <Button
              type="button"
              onClick={() => setCheckoutOpen(true)}
              className="h-12 w-full bg-[#FACBF1] text-sm font-semibold text-[#1A1A1A] transition-colors hover:bg-[#f7b6ec]"
            >
              Commander via WhatsApp
            </Button>
            <div className="mt-2 flex items-center justify-between">
              <Link
                href="/panier"
                onClick={closeCart}
                className="inline-flex min-h-10 items-center text-sm font-medium text-accent underline-offset-4 hover:underline"
              >
                Voir le panier
              </Link>
              <button
                type="button"
                onClick={clearCart}
                className="text-xs text-muted-foreground underline-offset-4 hover:underline"
              >
                Vider le panier
              </button>
            </div>
          </footer>
        )}
      </aside>

      <WhatsappCheckoutModal
        open={checkoutOpen}
        onOpenChange={setCheckoutOpen}
        items={items}
        onCompleted={closeCart}
      />
    </div>
  )
}
