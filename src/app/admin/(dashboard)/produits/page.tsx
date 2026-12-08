"use client"

import { useEffect, useMemo, useState } from "react"
import {
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

import { useAdminStore } from "@/components/admin/admin-store"
import { AdminImage } from "@/components/admin/admin-image"
import { ProductFormModal } from "@/components/admin/product-form-modal"
import { AdminPageHeader, inputClass } from "@/components/admin/admin-ui"
import { UNIVERSES } from "@/lib/constants"
import { cn } from "cn"
import type { AdminProduct } from "@/types/admin"
import type { UniverseType } from "@/types"

function universeLabel(universe: UniverseType): string {
  return UNIVERSES.find((item) => item.slug === universe)?.label ?? universe
}

function NumberCell({
  value,
  onCommit,
  label,
  suffix,
  highlight,
}: {
  value: number
  onCommit: (next: number) => void
  label: string
  suffix?: string
  highlight?: boolean
}) {
  const [local, setLocal] = useState(String(value))

  const commit = () => {
    const parsed = Number(local)
    if (Number.isFinite(parsed) && parsed >= 0) {
      onCommit(Math.round(parsed))
    } else {
      setLocal(String(value))
    }
  }

  return (
    <div className="flex items-center gap-1.5">
      <input
        type="number"
        min={0}
        value={local}
        aria-label={label}
        onChange={(event) => setLocal(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur()
        }}
        className={cn(
          "min-h-9 w-24 rounded-lg border bg-background px-2 text-sm outline-none focus:border-champagne focus-visible:ring-2 focus-visible:ring-champagne/40",
          highlight ? "border-amber-300 bg-amber-50" : "border-border",
        )}
      />
      {suffix ? (
        <span className="text-[0.7rem] text-muted-foreground">{suffix}</span>
      ) : null}
    </div>
  )
}

function ProductBadges({ product }: { product: AdminProduct }) {
  return (
    <div className="mt-1 flex flex-wrap gap-1">
      {product.is_customizable ? (
        <span className="rounded-full bg-primary/40 px-2 py-0.5 text-[0.65rem] font-medium text-espresso">
          Personnalisable
        </span>
      ) : null}
      {product.is_featured ? (
        <span className="rounded-full bg-champagne/20 px-2 py-0.5 text-[0.65rem] font-medium text-espresso">
          Mis en avant
        </span>
      ) : null}
      {!product.is_visible ? (
        <span className="rounded-full bg-muted px-2 py-0.5 text-[0.65rem] font-medium text-muted-foreground">
          Masqué
        </span>
      ) : null}
    </div>
  )
}

export default function AdminProductsPage() {
  const {
    products,
    hydrated,
    setProductPrice,
    setProductStock,
    toggleProductVisibility,
    deleteProduct,
  } = useAdminStore()

  const [search, setSearch] = useState("")
  const [universe, setUniverse] = useState<"all" | UniverseType>("all")
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  useEffect(() => {
    if (window.location.hash === "#nouveau") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormOpen(true)
      window.history.replaceState(null, "", window.location.pathname)
    }
  }, [])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return products.filter((product) => {
      const matchesSearch =
        !term ||
        product.name.toLowerCase().includes(term) ||
        product.slug.toLowerCase().includes(term)
      const matchesUniverse =
        universe === "all" || product.universe === universe
      return matchesSearch && matchesUniverse
    })
  }, [products, search, universe])

  const editingProduct = editingId
    ? products.find((product) => product.id === editingId) ?? null
    : null

  const openNew = () => {
    setEditingId(null)
    setFormOpen(true)
  }

  const openEdit = (id: string) => {
    setEditingId(id)
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditingId(null)
  }

  const handleDelete = async (product: AdminProduct) => {
    if (!window.confirm(`Supprimer « ${product.name} » du catalogue ?`)) return
    const result = await deleteProduct(product.id)
    if (result.ok) {
      toast.success("Produit supprimé")
    } else {
      toast.error("Suppression non synchronisée", { description: result.error })
    }
  }

  const handleVisibility = async (product: AdminProduct) => {
    const result = await toggleProductVisibility(product.id)
    if (result.ok) {
      toast.success(
        product.is_visible ? "Produit masqué" : "Produit rendu visible",
      )
    } else {
      toast.error("Visibilité non synchronisée", { description: result.error })
    }
  }

  return (
    <div>
      <AdminPageHeader
        title="Catalogue & stocks"
        description="Gérez vos créations, prix, stocks et visibilité."
        action={
          <button
            type="button"
            onClick={openNew}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-espresso px-4 text-sm font-semibold text-cream hover:bg-espresso/90"
          >
            <Plus className="size-4" aria-hidden />
            Nouveau produit
          </button>
        }
      />

      {/* Filtres */}
      <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-border bg-card p-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Rechercher une création…"
            aria-label="Rechercher un produit"
            className={`${inputClass} pl-9`}
          />
        </div>
        <select
          value={universe}
          onChange={(event) =>
            setUniverse(event.target.value as "all" | UniverseType)
          }
          aria-label="Filtrer par univers"
          className={`${inputClass} sm:w-56`}
        >
          <option value="all">Tous les univers</option>
          {UNIVERSES.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      <p className="mb-3 text-sm text-muted-foreground">
        {filtered.length} produit{filtered.length > 1 ? "s" : ""} affiché
        {filtered.length > 1 ? "s" : ""} sur {products.length}
      </p>

      {!hydrated ? (
        <div className="h-64 animate-pulse rounded-2xl bg-muted" />
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border py-16 text-center">
          <p className="font-heading text-lg">Aucun produit ne correspond.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Ajustez la recherche ou ajoutez une nouvelle création.
          </p>
        </div>
      ) : (
        <>
          {/* Tableau (desktop) */}
          <div className="hidden overflow-x-auto rounded-2xl border border-border bg-card md:block">
            <table className="w-full min-w-[860px] text-sm">
              <thead className="border-b border-border text-left text-[0.7rem] uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Produit</th>
                  <th className="px-4 py-3 font-medium">Prix</th>
                  <th className="px-4 py-3 font-medium">Stock</th>
                  <th className="px-4 py-3 font-medium">Visibilité</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((product) => (
                  <tr key={product.id} className="align-middle">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="size-12 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                          <AdminImage
                            src={product.images[0]}
                            alt={product.name}
                            className="size-full object-cover"
                          />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium">{product.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {universeLabel(product.universe)}
                          </p>
                          <ProductBadges product={product} />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <NumberCell
                        value={product.price_fcfa}
                        label={`Prix de ${product.name}`}
                        suffix="FCFA"
                        onCommit={async (next) => {
                          const result = await setProductPrice(product.id, next)
                          if (result.ok) {
                            toast.success("Prix mis à jour")
                          } else {
                            toast.error("Prix non synchronisé", {
                              description: result.error,
                            })
                          }
                        }}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <NumberCell
                        value={product.stock}
                        label={`Stock de ${product.name}`}
                        onCommit={async (next) => {
                          const result = await setProductStock(product.id, next)
                          if (result.ok) {
                            toast.success("Stock mis à jour")
                          } else {
                            toast.error("Stock non synchronisé", {
                              description: result.error,
                            })
                          }
                        }}
                        highlight={product.stock < 3}
                      />
                      {product.stock < 3 ? (
                        <p className="mt-1 text-[0.65rem] font-medium text-amber-700">
                          {product.stock <= 0 ? "Rupture" : "Stock faible"}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleVisibility(product)}
                        aria-label={
                          product.is_visible
                            ? `Masquer ${product.name}`
                            : `Rendre visible ${product.name}`
                        }
                        className={cn(
                          "inline-flex size-9 items-center justify-center rounded-lg border",
                          product.is_visible
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-border bg-muted text-muted-foreground",
                        )}
                      >
                        {product.is_visible ? (
                          <Eye className="size-4" aria-hidden />
                        ) : (
                          <EyeOff className="size-4" aria-hidden />
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(product.id)}
                          aria-label={`Modifier ${product.name}`}
                          className="flex size-9 items-center justify-center rounded-lg border border-border hover:bg-muted"
                        >
                          <Pencil className="size-4" aria-hidden />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(product)}
                          aria-label={`Supprimer ${product.name}`}
                          className="flex size-9 items-center justify-center rounded-lg border border-border text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="size-4" aria-hidden />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Cartes (mobile) */}
          <div className="space-y-3 md:hidden">
            {filtered.map((product) => (
              <div
                key={product.id}
                className="rounded-2xl border border-border bg-card p-3"
              >
                <div className="flex gap-3">
                  <span className="size-16 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                    <AdminImage
                      src={product.images[0]}
                      alt={product.name}
                      className="size-full object-cover"
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {product.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {universeLabel(product.universe)}
                    </p>
                    <ProductBadges product={product} />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleVisibility(product)}
                    aria-label={
                      product.is_visible
                        ? `Masquer ${product.name}`
                        : `Rendre visible ${product.name}`
                    }
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-lg border",
                      product.is_visible
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-border bg-muted text-muted-foreground",
                    )}
                  >
                    {product.is_visible ? (
                      <Eye className="size-4" aria-hidden />
                    ) : (
                      <EyeOff className="size-4" aria-hidden />
                    )}
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 border-t border-border pt-3">
                  <div>
                    <p className="mb-1 text-[0.65rem] font-medium uppercase tracking-wide text-muted-foreground">
                      Prix
                    </p>
                    <NumberCell
                      value={product.price_fcfa}
                      label={`Prix de ${product.name}`}
                      suffix="FCFA"
                      onCommit={async (next) => {
                        const result = await setProductPrice(product.id, next)
                        if (result.ok) {
                          toast.success("Prix mis à jour")
                        } else {
                          toast.error("Prix non synchronisé", {
                            description: result.error,
                          })
                        }
                      }}
                    />
                  </div>
                  <div>
                    <p className="mb-1 text-[0.65rem] font-medium uppercase tracking-wide text-muted-foreground">
                      Stock
                    </p>
                    <NumberCell
                      value={product.stock}
                      label={`Stock de ${product.name}`}
                      onCommit={async (next) => {
                        const result = await setProductStock(product.id, next)
                        if (result.ok) {
                          toast.success("Stock mis à jour")
                        } else {
                          toast.error("Stock non synchronisé", {
                            description: result.error,
                          })
                        }
                      }}
                      highlight={product.stock < 3}
                    />
                  </div>
                </div>

                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(product.id)}
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-border text-sm font-medium hover:bg-muted"
                  >
                    <Pencil className="size-4" aria-hidden />
                    Modifier
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(product)}
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-border px-3 text-sm font-medium text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="size-4" aria-hidden />
                    Supprimer
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {formOpen ? (
        <ProductFormModal
          key={editingId ?? "new"}
          product={editingProduct}
          onClose={closeForm}
        />
      ) : null}
    </div>
  )
}
