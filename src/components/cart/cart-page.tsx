"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import {
  ArrowLeft,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Wallet,
} from "lucide-react"

import { useCart } from "@/components/cart/cart-provider"
// import { DeliverySelector } from "@/components/cart/delivery-selector"
import { WhatsappCheckoutModal } from "@/components/cart/whatsapp-checkout-modal"
import { Button } from "@/components/ui/button"
import { formatFCFA } from "@/lib/format"
import {
  formatPersonalization,
  formatSelectedVariants,
} from "@/lib/cart-line"

export function CartPage() {
  const [checkoutIntent, setCheckoutIntent] = useState<
    "order" | "mobile-money" | null
  >(null)
  const {
    items,
    count,
    subtotal,
    // deliveryZone,
    // deliveryFee,
    // total,
    removeItem,
    updateQuantity,
    clearCart,
  } = useCart()

  if (items.length === 0) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
        <div className="flex size-20 items-center justify-center rounded-full bg-muted">
          <ShoppingBag className="size-8 text-muted-foreground" />
        </div>
        <h1 className="mt-5 font-heading text-3xl font-semibold">
          Votre panier est vide
        </h1>
        <p className="mt-2 text-muted-foreground">
          Découvrez nos univers et ajoutez vos coups de cœur pour commencer.
        </p>
        <Link
          href="/#univers"
          className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-espresso transition-colors hover:bg-rose-deep hover:text-espresso"
        >
          Explorer les univers
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-3xl font-semibold sm:text-4xl">
            Mon panier
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {count} article{count > 1 ? "s" : ""} sélectionné
            {count > 1 ? "s" : ""}
          </p>
        </div>
        <Link
          href="/#univers"
          className="inline-flex items-center gap-2 text-sm font-medium text-accent underline-offset-4 hover:underline"
        >
          <ArrowLeft className="size-4" />
          Continuer mes achats
        </Link>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        {/* Articles */}
        <div className="flex flex-col gap-4">
          {items.map((item) => {
            const variants = formatSelectedVariants(item.selectedVariants)
            const personalization = formatPersonalization(item.personalization)
            return (
              <article
                key={item.lineId}
                className="flex gap-4 rounded-2xl border border-border/70 bg-card p-3 sm:p-4"
              >
                <Link
                  href={`/produit/${item.product.slug}`}
                  className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-muted sm:size-28"
                >
                  <Image
                    src={item.product.images[0]}
                    alt={item.product.name}
                    fill
                    sizes="112px"
                    className="object-cover"
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/produit/${item.product.slug}`}
                      className="font-heading text-base font-medium leading-snug hover:text-accent sm:text-lg"
                    >
                      {item.product.name}
                    </Link>
                    <button
                      type="button"
                      aria-label={`Retirer ${item.product.name}`}
                      onClick={() => removeItem(item.lineId)}
                      className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>

                  {variants ? (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {variants}
                    </p>
                  ) : null}
                  {personalization ? (
                    <p className="mt-1 text-xs text-accent">
                      {personalization}
                    </p>
                  ) : null}

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                    <div className="flex items-center rounded-full border border-border">
                      <button
                        type="button"
                        aria-label="Diminuer la quantité"
                        onClick={() =>
                          updateQuantity(item.lineId, item.quantity - 1)
                        }
                        className="flex size-10 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                      >
                        <Minus className="size-4" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Augmenter la quantité"
                        onClick={() =>
                          updateQuantity(item.lineId, item.quantity + 1)
                        }
                        className="flex size-10 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                      >
                        <Plus className="size-4" />
                      </button>
                    </div>
                    <span className="font-heading text-lg font-semibold text-accent">
                      {formatFCFA(item.product.price_fcfa * item.quantity)}
                    </span>
                  </div>
                </div>
              </article>
            )
          })}

          <button
            type="button"
            onClick={clearCart}
            className="self-start text-xs text-muted-foreground underline-offset-4 hover:underline"
          >
            Vider le panier
          </button>
        </div>

        {/* Récapitulatif */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="font-heading text-xl font-semibold">Récapitulatif</h2>

            {/*
            Zone de livraison (désactivée pour le moment)
            <div className="mt-5">
              <DeliverySelector />
            </div>
            */}

            <dl className="mt-5 flex flex-col gap-2 border-t border-border pt-4 text-sm">
              {/*
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Articles</dt>
                <dd>{formatFCFA(subtotal)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Livraison</dt>
                <dd>{deliveryFee === 0 ? <span className="text-emerald-600">Gratuit</span> : formatFCFA(deliveryFee)}</dd>
              </div>
              */}
              <div className="mt-1 flex items-center justify-between border-t border-border pt-3">
                <dt className="font-semibold">Total</dt>
                <dd className="font-heading text-2xl font-semibold">
                  {formatFCFA(subtotal)}
                </dd>
              </div>
            </dl>

            <div className="mt-5 flex flex-col gap-3">
              <Button
                type="button"
                onClick={() => setCheckoutIntent("order")}
                className="h-12 w-full gap-2 bg-[#FACBF1] text-sm font-semibold text-[#1A1A1A] hover:bg-[#f7b6ec]"
              >
                <MessageCircle className="size-4" />
                Commander sur WhatsApp
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={() => setCheckoutIntent("mobile-money")}
                className="h-12 w-full gap-2 rounded-full border-espresso/20 text-sm font-semibold text-espresso hover:bg-primary/40"
              >
                <Wallet className="size-4" />
                Préparer le paiement Mobile Money
              </Button>
            </div>

            <p className="mt-4 flex items-start gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-accent" />
              Paiement à la confirmation via MTN MoMo, Celtiis Cash ou carte
              bancaire. Vous serez contacté(e) sur WhatsApp.
            </p>
          </div>
        </aside>
      </div>

      <WhatsappCheckoutModal
        open={checkoutIntent !== null}
        onOpenChange={(open) => {
          if (!open) setCheckoutIntent(null)
        }}
        items={items}
        intent={checkoutIntent ?? "order"}
      />
    </div>
  )
}
