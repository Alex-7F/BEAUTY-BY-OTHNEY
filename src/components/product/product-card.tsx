"use client"

import Image from "next/image"
import Link from "next/link"
import { ShoppingBag, Star } from "lucide-react"
import { toast } from "sonner"

import { useCart } from "@/components/cart/cart-provider"
import { formatFCFA } from "@/lib/format"
import { getUniverse } from "@/lib/constants"
import type { Product } from "@/types"

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart()
  const universe = getUniverse(product.universe)
  const outOfStock = product.stock <= 0

  const handleQuickAdd = () => {
    if (outOfStock) return
    addItem({ product, quantity: 1 })
    toast.success(`${product.name} ajouté au panier`, {
      description: formatFCFA(product.price_fcfa),
    })
  }

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-muted">
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          unoptimized
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />

        {/* Badges */}
        <div className="pointer-events-none absolute left-3 top-3 z-20 flex flex-col items-start gap-1.5">
          {product.is_featured && (
            <span className="rounded-full bg-[#FACBF1] px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-wider text-[#1A1A1A] shadow-sm">
              Coup de cœur
            </span>
          )}
          {product.is_customizable && !outOfStock && (
            <span className="rounded-full bg-[#7FB7BE] px-2.5 py-1 text-[0.6rem] font-semibold uppercase tracking-wider text-[#1A1A1A] shadow-sm">
              Sur-mesure
            </span>
          )}
          {outOfStock && (
            <span className="rounded-full bg-espresso/80 px-2.5 py-1 text-[0.6rem] font-semibold uppercase tracking-wider text-cream shadow-sm">
              Rupture
            </span>
          )}
        </div>

        {/* Lien produit (couvre l'image) */}
        <Link
          href={`/produit/${product.slug}`}
          className="absolute inset-0 z-10"
          aria-label={`Voir ${product.name}`}
        />
      </div>

      <div className="mt-3 flex flex-1 flex-col">
        <span className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          {universe?.shortLabel}
        </span>
        <Link
          href={`/produit/${product.slug}`}
          className="mt-1 font-heading text-base font-medium leading-snug transition-colors hover:text-rose-deep"
        >
          {product.name}
        </Link>

        {/* Indicateur de qualité */}
        <div
          className="mt-1.5 flex items-center gap-1"
          aria-label="Bonne qualité sélectionnée par la maison"
        >
          {Array.from({ length: 5 }).map((_, index) => (
            <Star
              key={index}
              className="size-3 fill-[#FACBF1] text-[#7FB7BE]"
            />
          ))}
          <span className="ml-1 text-[0.7rem] text-muted-foreground">
            Bonne qualité
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="font-heading text-base font-semibold text-rose-deep sm:text-lg">
            {formatFCFA(product.price_fcfa)}
          </span>
          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={outOfStock}
            aria-label={`Ajouter ${product.name} au panier`}
            className="flex min-h-9 min-w-9 items-center justify-center rounded-full bg-[#FACBF1] text-[#1A1A1A] shadow-md transition-transform hover:scale-105 hover:bg-[#f7b6ec] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ShoppingBag className="size-4" />
          </button>
        </div>
      </div>
    </article>
  )
}
