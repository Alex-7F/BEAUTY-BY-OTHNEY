"use client"

import { useRef, useState } from "react"
import { ImagePlus, Link2, Loader2, Trash2, X } from "lucide-react"
import { toast } from "sonner"

import { useAdminStore } from "@/components/admin/admin-store"
import { AdminImage } from "@/components/admin/admin-image"
import { inputClass, labelClass } from "@/components/admin/admin-ui"
import { UNIVERSES } from "@/lib/constants"
import { uploadProductImage } from "@/lib/upload-product-image"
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
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [name, setName] = useState(product?.name ?? "")
  const [universe, setUniverse] = useState<UniverseType>(
    product?.universe ?? "capillaire",
  )
  const [description, setDescription] = useState(product?.description ?? "")
  const [price, setPrice] = useState(String(product?.price_fcfa ?? ""))
  const [stock, setStock] = useState(String(product?.stock ?? "0"))
  const [images, setImages] = useState<string[]>(product?.images ?? [])
  const [urlInput, setUrlInput] = useState("")
  const [showUrlInput, setShowUrlInput] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [isCustomizable, setIsCustomizable] = useState(
    product?.is_customizable ?? false,
  )
  const [isFeatured, setIsFeatured] = useState(product?.is_featured ?? false)
  const [isVisible, setIsVisible] = useState(product?.is_visible ?? true)
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    setUploading(true)
    setError("")
    const selected = Array.from(files)
    const uploaded: string[] = []
    for (const file of selected) {
      const result = await uploadProductImage(file)
      if (result.ok) {
        uploaded.push(result.url)
      } else {
        toast.error(`Échec pour "${file.name}"`, { description: result.error })
      }
    }
    if (uploaded.length > 0) {
      setImages((prev) => [...prev, ...uploaded])
      toast.success(
        uploaded.length > 1
          ? `${uploaded.length} photos ajoutées`
          : "Photo ajoutée",
      )
    }
    setUploading(false)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const addUrl = () => {
    const url = urlInput.trim()
    if (!url) return
    setImages((prev) => [...prev, url])
    setUrlInput("")
  }

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (saving || uploading) return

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

    const payload = {
      name: cleanName,
      universe,
      description: description.trim(),
      price_fcfa: numericPrice,
      stock: numericStock,
      images: images.length > 0 ? images : [FALLBACK_IMAGE],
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
          toast.error("Mise à jour non synchronisée", {
            description: result.error ?? "Enregistré localement uniquement.",
          })
        }
      } else {
        const result = await addProduct(payload)
        if (result.ok) {
          toast.success("Produit ajouté au catalogue")
        } else {
          toast.error("Ajout non synchronisé", {
            description: result.error ?? "Enregistré localement uniquement.",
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
                placeholder="Ex : Perruque Lace Front « Aïcha »"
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
                  step={1}
                  inputMode="numeric"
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
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Photos du produit
                </span>
                <span className="text-xs text-muted-foreground">
                  {images.length} photo{images.length > 1 ? "s" : ""}
                </span>
              </div>

              <div className="rounded-xl border border-border bg-muted/20 p-3">
                <input
                  ref={fileInputRef}
                  id="product-images-file"
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={(event) => void handleFiles(event.target.files)}
                />
                <div className="flex flex-wrap items-center gap-2">
                  <label
                    htmlFor="product-images-file"
                    className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-espresso px-4 text-sm font-semibold text-cream hover:bg-espresso/90 ${uploading ? "pointer-events-none opacity-70" : ""}`}
                  >
                    {uploading ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden />
                    ) : (
                      <ImagePlus className="size-4" aria-hidden />
                    )}
                    {uploading
                      ? "Téléversement en cours..."
                      : "Choisir une photo depuis l'appareil"}
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowUrlInput((v) => !v)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border px-3 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <Link2 className="size-4" aria-hidden />
                    Ou coller une URL web
                  </button>
                </div>

                {showUrlInput ? (
                  <div className="mt-3 flex gap-2">
                    <input
                      value={urlInput}
                      onChange={(event) => setUrlInput(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault()
                          addUrl()
                        }
                      }}
                      className={`${inputClass} flex-1`}
                      placeholder="https://..."
                      aria-label="URL d'image"
                    />
                    <button
                      type="button"
                      onClick={addUrl}
                      className="min-h-11 rounded-xl border border-border px-4 text-sm font-medium hover:bg-muted"
                    >
                      Ajouter
                    </button>
                  </div>
                ) : null}

                {images.length > 0 ? (
                  <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
                    {images.map((src, index) => (
                      <div
                        key={`${src}-${index}`}
                        className="group relative overflow-hidden rounded-xl border border-border bg-muted"
                      >
                        <div className="aspect-square">
                          <AdminImage
                            src={src}
                            alt={`Photo ${index + 1}`}
                            className="size-full object-cover"
                          />
                        </div>
                        {index === 0 ? (
                          <span className="absolute left-1.5 top-1.5 rounded-full bg-espresso/85 px-2 py-0.5 text-[0.6rem] font-medium text-cream">
                            Principale
                          </span>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          aria-label={`Retirer la photo ${index + 1}`}
                          className="absolute right-1.5 top-1.5 flex size-7 items-center justify-center rounded-full bg-background/95 text-destructive shadow hover:bg-destructive hover:text-white"
                        >
                          <Trash2 className="size-3.5" aria-hidden />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-muted-foreground">
                    Ajoutez au moins une photo. La première sera la photo
                    principale.
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-border bg-muted/30 p-3 sm:col-span-2">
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
            disabled={saving || uploading}
            className="min-h-11 rounded-xl bg-espresso px-5 text-sm font-semibold text-cream hover:bg-espresso/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving
              ? "Enregistrement…"
              : uploading
                ? "Téléversement…"
                : product
                  ? "Enregistrer"
                  : "Ajouter le produit"}
          </button>
        </div>
      </div>
    </div>
  )
}
