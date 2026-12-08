"use client"

import { useState } from "react"
import { Check, MessageCircle, Minus, Plus, ShoppingBag } from "lucide-react"

import { useCart } from "@/components/cart/cart-provider"
import { Button } from "@/components/ui/button"
import { buildWhatsAppLink } from "@/lib/whatsapp"
import type { Product } from "@/types"

interface AddToCartProps {
  product: Product
}

export function AddToCart({ product }: AddToCartProps) {
  const { addItem } = useCart()
  const [quantity, setQuantity] = useState(1)
  const [justAdded, setJustAdded] = useState(false)

  const maxQuantity = Math.max(1, product.stock)
  const isOutOfStock = product.stock <= 0

  const handleAdd = () => {
    addItem(product, quantity)
    setJustAdded(true)
    window.setTimeout(() => setJustAdded(false), 1800)
  }

  const whatsappMessage = `Bonjour BEAUTY BY OTHNEY, je souhaite commander : ${quantity} × ${product.name}.`

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <div className="flex items-center rounded-full border border-border">
          <button
            type="button"
            aria-label="Diminuer la quantité"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={isOutOfStock}
            className="p-2.5 text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
          >
            <Minus className="size-4" />
          </button>
          <span className="w-9 text-center text-sm font-semibold">
            {quantity}
          </span>
          <button
            type="button"
            aria-label="Augmenter la quantité"
            onClick={() => setQuantity((q) => Math.min(maxQuantity, q + 1))}
            disabled={isOutOfStock}
            className="p-2.5 text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
          >
            <Plus className="size-4" />
          </button>
        </div>

        <Button
          onClick={handleAdd}
          disabled={isOutOfStock}
          className="h-11 flex-1 gap-2 rounded-full bg-espresso text-cream hover:bg-espresso/90"
        >
          {justAdded ? (
            <>
              <Check className="size-4" /> Ajouté au panier
            </>
          ) : (
            <>
              <ShoppingBag className="size-4" /> Ajouter au panier
            </>
          )}
        </Button>
      </div>

      <a
        href={buildWhatsAppLink(whatsappMessage)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-espresso/15 text-sm font-semibold text-espresso transition-colors hover:bg-primary/40"
      >
        <MessageCircle className="size-4" />
        Commander directement sur WhatsApp
      </a>

      <p className="text-xs text-muted-foreground">
        {isOutOfStock
          ? "Article momentanément indisponible — contactez-nous pour une commande sur-mesure."
          : `En stock · ${product.stock} pièce${product.stock > 1 ? "s" : ""} disponible${product.stock > 1 ? "s" : ""}`}
      </p>
    </div>
  )
}
