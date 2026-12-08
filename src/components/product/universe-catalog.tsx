"use client"

import { useMemo, useState } from "react"
import { ArrowUpDown, Check, RotateCcw } from "lucide-react"

import { ProductCard } from "@/components/product/product-card"
import type { Product, UniverseType } from "@/types"

type SortKey = "newest" | "price-asc" | "price-desc" | "featured"

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "newest", label: "Nouveautés" },
  { value: "price-asc", label: "Prix croissant" },
  { value: "price-desc", label: "Prix décroissant" },
  { value: "featured", label: "Coups de cœur" },
]

/** Filtres contextuels proposés selon l'univers. */
const FILTER_LABELS: Record<UniverseType, string[]> = {
  capillaire: ["Longueur", "Type de lace"],
  accessoires: ["Finition", "Couleur", "Motif", "Taille"],
  packaging: ["Type de support", "Finition", "Quantité"],
  "box-cadeaux": ["Occasion"],
}

interface UniverseCatalogProps {
  products: Product[]
  universe: UniverseType
}

export function UniverseCatalog({ products, universe }: UniverseCatalogProps) {
  const [sortBy, setSortBy] = useState<SortKey>("newest")
  const [inStockOnly, setInStockOnly] = useState(false)
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>(
    {},
  )

  const filterGroups = useMemo(() => {
    const labels = FILTER_LABELS[universe]
    return labels
      .map((label) => {
        const options = new Set<string>()
        for (const product of products) {
          const variant = product.variants?.find((v) => v.label === label)
          variant?.options.forEach((option) => options.add(option))
        }
        return { label, options: Array.from(options) }
      })
      .filter((group) => group.options.length > 0)
  }, [products, universe])

  const filteredProducts = useMemo(() => {
    const result = products.filter((product) => {
      if (inStockOnly && product.stock <= 0) return false

      for (const [label, value] of Object.entries(activeFilters)) {
        if (!value) continue
        const variant = product.variants?.find((v) => v.label === label)
        if (!variant || !variant.options.includes(value)) return false
      }
      return true
    })

    return result.sort((a, b) => {
      switch (sortBy) {
        case "price-asc":
          return a.price_fcfa - b.price_fcfa
        case "price-desc":
          return b.price_fcfa - a.price_fcfa
        case "featured":
          if (a.is_featured === b.is_featured) {
            return (
              new Date(b.created_at).getTime() -
              new Date(a.created_at).getTime()
            )
          }
          return a.is_featured ? -1 : 1
        case "newest":
        default:
          return (
            new Date(b.created_at).getTime() -
            new Date(a.created_at).getTime()
          )
      }
    })
  }, [products, inStockOnly, activeFilters, sortBy])

  const hasActiveFilters =
    inStockOnly || Object.values(activeFilters).some(Boolean)

  const resetFilters = () => {
    setInStockOnly(false)
    setActiveFilters({})
    setSortBy("newest")
  }

  return (
    <div>
      {/* Barre d'outils */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-3">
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
        </div>

        {filterGroups.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
            {filterGroups.map((group) => {
              const value = activeFilters[group.label] ?? ""
              return (
                <select
                  key={group.label}
                  value={value}
                  onChange={(event) =>
                    setActiveFilters((prev) => ({
                      ...prev,
                      [group.label]: event.target.value,
                    }))
                  }
                  aria-label={`Filtrer par ${group.label}`}
                  className={`min-h-11 rounded-full border px-4 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-champagne/40 ${
                    value
                      ? "border-champagne bg-primary/30"
                      : "border-border bg-background"
                  }`}
                >
                  <option value="">{group.label} : tous</option>
                  {group.options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              )
            })}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm text-rose-deep underline-offset-4 hover:underline"
              >
                <RotateCcw className="size-3.5" />
                Réinitialiser
              </button>
            )}
          </div>
        )}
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
            Essayez d&apos;élargir vos filtres.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-espresso px-5 text-sm font-semibold text-cream"
          >
            <RotateCcw className="size-4" />
            Réinitialiser les filtres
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
