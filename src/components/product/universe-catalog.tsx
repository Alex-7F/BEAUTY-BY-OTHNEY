"use client"

import { useMemo, useState } from "react"
import { ArrowUpDown, Check, RotateCcw, Search } from "lucide-react"

import { ProductCard } from "@/components/product/product-card"
import type { Product, UniverseType } from "@/types"

type SortKey = "price-asc" | "price-desc"

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "price-asc", label: "Prix croissant" },
  { value: "price-desc", label: "Prix décroissant" },
]

/*
// Filtres détaillés (désactivés pour le moment) :
// or, carats, longueurs, laces, finition, tailles, motifs, couleurs,
// type de support, quantité, occasion
const FILTER_LABELS: Record<UniverseType, string[]> = {
  capillaire: ["Longueur", "Type de lace"],
  accessoires: ["Finition", "Couleur", "Motif", "Taille"],
  packaging: ["Type de support", "Finition", "Quantité"],
  "box-cadeaux": ["Occasion"],
}
*/

interface UniverseCatalogProps {
  products: Product[]
  universe: UniverseType
}

export function UniverseCatalog({
  products,
  universe: _universe,
}: UniverseCatalogProps) {
  const [search, setSearch] = useState("")
  const [sortBy, setSortBy] = useState<SortKey>("price-asc")
  const [inStockOnly, setInStockOnly] = useState(false)
  /*
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({})
  const filterGroups = useMemo(() => { ... }, [products, universe])
  */

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase()
    const result = products.filter((product) => {
      if (inStockOnly && product.stock <= 0) return false
      if (term && !product.name.toLowerCase().includes(term)) return false
      /*
      for (const [label, value] of Object.entries(activeFilters)) {
        if (!value) continue
        const variant = product.variants?.find((v) => v.label === label)
        if (!variant || !variant.options.includes(value)) return false
      }
      */
      return true
    })

    return result.sort((a, b) => {
      switch (sortBy) {
        case "price-desc":
          return b.price_fcfa - a.price_fcfa
        case "price-asc":
        default:
          return a.price_fcfa - b.price_fcfa
      }
    })
  }, [products, inStockOnly, sortBy, search])

  const hasActiveFilters = inStockOnly || search.trim().length > 0

  const resetFilters = () => {
    setSearch("")
    setInStockOnly(false)
    setSortBy("price-asc")
  }

  return (
    <div>
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <span className="sr-only">Rechercher un produit</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Rechercher un produit..."
              className="min-h-11 w-full rounded-full border border-border bg-background pl-9 pr-4 text-sm outline-none focus:border-champagne focus-visible:ring-2 focus-visible:ring-champagne/40"
            />
          </label>

          <label className="flex items-center gap-2 text-sm">
            <ArrowUpDown className="size-4 text-rose-deep" />
            <span className="sr-only sm:not-sr-only sm:text-muted-foreground">
              Trier
            </span>
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as SortKey)}
              aria-label="Trier les produits"
              className="min-h-11 rounded-full border border-border bg-background px-4 text-sm outline-none focus:border-champagne focus-visible:ring-2 focus-visible:ring-champagne/40"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={() => setInStockOnly((prev) => !prev)}
            aria-pressed={inStockOnly}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm transition-colors ${
              inStockOnly
                ? "border-espresso bg-espresso text-cream"
                : "border-border text-foreground hover:bg-muted"
            }`}
          >
            {inStockOnly ? (
              <Check className="size-4" />
            ) : (
              <span className="size-2 rounded-full bg-emerald-500" />
            )}
            En stock
          </button>

          {hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm text-rose-deep underline-offset-4 hover:underline"
            >
              <RotateCcw className="size-3.5" />
              Réinitialiser
            </button>
          ) : null}
        </div>

        {/*
        Filtres détaillés (désactivés pour le moment) :
        or, carats, longueurs, laces, finition, tailles, motifs, couleurs,
        type de support, quantité, occasion
        */}
      </div>

      <p className="mt-6 text-sm text-muted-foreground">
        {filteredProducts.length} création
        {filteredProducts.length > 1 ? "s" : ""} disponible
        {filteredProducts.length > 1 ? "s" : ""}
      </p>

      {filteredProducts.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-border py-16 text-center">
          <p className="font-heading text-lg">
            Aucune création ne correspond à ces critères.
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Essayez d&apos;élargir votre recherche.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-espresso px-5 text-sm font-semibold text-cream"
          >
            <RotateCcw className="size-4" />
            Réinitialiser
          </button>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}
