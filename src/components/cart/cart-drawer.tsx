"use client"

import Image from "next/image"
import { useEffect } from "react"
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react"

import { useCart } from "@/components/cart/cart-provider"
import { Button } from "@/components/ui/button"
import { formatFCFA } from "@/lib/format"
import { buildWhatsAppLink } from "@/lib/whatsapp"

export function CartDrawer() {
  const {
    items,
    count,
    subtotal,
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

  const orderMessage = [
    "Bonjour BEAUTY BY OTHNEY, je souhaite commander :",
    ...items.map(
      (item) =>
        `• ${item.quantity} × ${item.product.name} — ${formatFCFA(
          item.product.price_fcfa * item.quantity,
        )}`,
    ),
    `Total : ${formatFCFA(subtotal)}`,
  ].join("\n")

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
            <ShoppingBag className="size-5 text-rose-deep" />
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
            className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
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
              <Button onClick={closeCart} variant="outline" className="mt-2">
                Continuer mes achats
              </Button>
            </div>
          ) : (
            <ul className="flex flex-col gap-4">
              {items.map((item) => (
                <li
                  key={item.product.id}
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
                    <p className="mt-0.5 text-sm font-semibold text-rose-deep">
                      {formatFCFA(item.product.price_fcfa)}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="flex items-center rounded-full border border-border">
                        <button
                          type="button"
                          aria-label="Diminuer la quantité"
                          onClick={() =>
                            updateQuantity(
                              item.product.id,
                              item.quantity - 1,
                            )
                          }
                          className="p-1.5 text-muted-foreground transition-colors hover:text-foreground"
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
                              item.product.id,
                              item.quantity + 1,
                            )
                          }
                          className="p-1.5 text-muted-foreground transition-colors hover:text-foreground"
                        >
                          <Plus className="size-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        aria-label={`Retirer ${item.product.name}`}
                        onClick={() => removeItem(item.product.id)}
                        className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <footer className="border-t border-border px-5 py-4">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Sous-total</span>
              <span className="font-heading text-xl font-semibold">
                {formatFCFA(subtotal)}
              </span>
            </div>
            <a
              href={buildWhatsAppLink(orderMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              <Button className="w-full bg-espresso text-cream hover:bg-espresso/90">
                Commander via WhatsApp
              </Button>
            </a>
            <button
              type="button"
              onClick={clearCart}
              className="mt-2 w-full text-center text-xs text-muted-foreground underline-offset-4 hover:underline"
            >
              Vider le panier
            </button>
          </footer>
        )}
      </aside>
    </div>
  )
}
