"use client"

import { useState } from "react"
import { X } from "lucide-react"
import { toast } from "sonner"

import { useAdminStore } from "@/components/admin/admin-store"
import { AdminImage } from "@/components/admin/admin-image"
import { inputClass, labelClass } from "@/components/admin/admin-ui"
import { UNIVERSES } from "@/lib/constants"
import type { AdminProduct } from "@/types/admin"
import type { UniverseType } from "@/types"

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1200&q=80"

interface ProductFormModalProps {
  product: AdminProduct | null
  onClose: () => void
}

export function ProductFormModal({ product, onClose }: ProductFormModalProps) {
  const { addProduct, updateProduct } = useAdminStore()

  const [name, setName] = useState(product?.name ?? "")
  const [universe, setUniverse] = useState<UniverseType>(
    product?.universe ?? "capillaire",
  )
  const [description, setDescription] = useState(product?.description ?? "")
  const [price, setPrice] = useState(String(product?.price_fcfa ?? ""))
  const [stock, setStock] = useState(String(product?.stock ?? "0"))
  const [images, setImages] = useState((product?.images ?? []).join("\n"))
  const [isCustomizable, setIsCustomizable] = useState(
    product?.is_customizable ?? false,
  )
  const [isFeatured, setIsFeatured] = useState(product?.is_featured ?? false)
  const [isVisible, setIsVisible] = useState(product?.is_visible ?? true)
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)

  const preview = images
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)[0]

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (saving) return

    const cleanName = name.trim()
    const numericPrice = Number(price)
    const numericStock = Number(stock)

    if (!cleanName) {
      setError("Le nom du produit est obligatoire.")
      return
    }
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      setError("Renseignez un prix valide en FCFA.")
      return
    }
    if (!Number.isFinite(numericStock) || numericStock < 0) {
      setError("Renseignez un stock valide.")
      return
    }

    const imageList = images
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
    const payload = {
      name: cleanName,
      universe,
      description: description.trim(),
      price_fcfa: numericPrice,
      stock: numericStock,
      images: imageList.length > 0 ? imageList : [FALLBACK_IMAGE],
      is_customizable: isCustomizable,
      is_featured: isFeatured,
      is_visible: isVisible,
    }

    setSaving(true)
    try {
      if (product) {
        const result = await updateProduct(product.id, payload)
        if (result.ok) {
          toast.success("Produit mis à jour")
        } else {
          toast.success("Produit mis à jour localement", {
            description: result.error,
          })
        }
      } else {
        const result = await addProduct(payload)
        if (result.ok) {
          toast.success("Produit ajouté au catalogue")
        } else {
          toast.success("Produit ajouté localement", {
            description: result.error,
          })
        }
      }
      onClose()
    } catch {
      toast.error("Une erreur est survenue. Réessayez.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button
        type="button"
        aria-label="Fermer"
        onClick={onClose}
        className="absolute inset-0 bg-espresso/50 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={product ? "Modifier le produit" : "Ajouter un produit"}
        className="relative flex max-h-[92svh] w-full flex-col overflow-hidden rounded-t-3xl border border-border bg-card shadow-2xl sm:max-w-2xl sm:rounded-3xl"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="font-heading text-lg font-semibold">
            {product ? "Modifier le produit" : "Nouveau produit"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="flex size-9 items-center justify-center rounded-lg hover:bg-muted"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <form
          id="product-form"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-5 py-5"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="product-name" className={labelClass}>
                Nom du produit
              </label>
              <input
                id="product-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={inputClass}
                placeholder="Ex : Perruque Lace Front » Aïcha »"
                required
              />
            </div>

            <div>
              <label htmlFor="product-universe" className={labelClass}>
                Univers
              </label>
              <select
                id="product-universe"
                value={universe}
                onChange={(event) =>
                  setUniverse(event.target.value as UniverseType)
                }
                className={inputClass}
              >
                {UNIVERSES.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="product-price" className={labelClass}>
                  Prix (FCFA)
                </label>
                <input
                  id="product-price"
                  type="number"
                  min={0}
                  step={500}
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  className={inputClass}
                  placeholder="185000"
                  required
                />
              </div>
              <div>
                <label htmlFor="product-stock" className={labelClass}>
                  Stock
                </label>
                <input
                  id="product-stock"
                  type="number"
                  min={0}
                  step={1}
                  value={stock}
                  onChange={(event) => setStock(event.target.value)}
                  className={inputClass}
                  required
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="product-description" className={labelClass}>
                Description
              </label>
              <textarea
                id="product-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={3}
                className={`${inputClass} min-h-24 py-2`}
                placeholder="Décrivez la création, sa matière, ses finitions…"
              />
            </div>

            <div className="sm:col-span-2">
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="product-images"
                  className="text-xs font-medium uppercase tracking-wide text-muted-foreground"
                >
                  Images (une URL par ligne)
                </label>
                {preview ? (
                  <span className="size-10 overflow-hidden rounded-lg border border-border">
                    <AdminImage
                      src={preview}
                      alt="Aperçu"
                      className="size-full object-cover"
                    />
                  </span>
                ) : null}
              </div>
              <textarea
                id="product-images"
                value={images}
                onChange={(event) => setImages(event.target.value)}
                rows={3}
                className={`${inputClass} min-h-24 py-2 font-mono text-xs`}
                placeholder="https://images.unsplash.com/…"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                La première image sert de visuel principal.
              </p>
            </div>

            <div className="sm:col-span-2 space-y-3 rounded-xl border border-border bg-muted/30 p-3">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={isCustomizable}
                  onChange={(event) => setIsCustomizable(event.target.checked)}
                  className="mt-0.5 size-4 accent-espresso"
                />
                <span>
                  <span className="block text-sm font-medium">
                    Ce produit est personnalisable
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    Active le champ prénom / message sur la boutique.
                  </span>
                </span>
              </label>
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(event) => setIsFeatured(event.target.checked)}
                  className="mt-0.5 size-4 accent-espresso"
                />
                <span>
                  <span className="block text-sm font-medium">
                    Mettre en avant sur la page d&apos;accueil
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    Apparaît dans la sélection « Coups de cœur ».
                  </span>
                </span>
              </label>
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={isVisible}
                  onChange={(event) => setIsVisible(event.target.checked)}
                  className="mt-0.5 size-4 accent-espresso"
                />
                <span>
                  <span className="block text-sm font-medium">
                    Produit visible sur la boutique
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    Décochez pour masquer temporairement la création.
                  </span>
                </span>
              </label>
            </div>
          </div>

          {error ? (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
            >
              {error}
            </p>
          ) : null}
        </form>

        <div className="flex items-center justify-end gap-3 border-t border-border px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-xl border border-border px-4 text-sm font-medium hover:bg-muted"
          >
            Annuler
          </button>
          <button
            type="submit"
            form="product-form"
            disabled={saving}
            className="min-h-11 rounded-xl bg-espresso px-5 text-sm font-semibold text-cream hover:bg-espresso/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving
              ? "Enregistrement…"
              : product
                ? "Enregistrer"
                : "Ajouter le produit"}
          </button>
        </div>
      </div>
    </div>
  )
}
