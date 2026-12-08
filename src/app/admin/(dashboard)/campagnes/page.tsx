"use client"

import { useMemo, useState } from "react"
import { CalendarDays, Check, Search, Sparkles } from "lucide-react"
import { toast } from "sonner"

import { useAdminStore } from "@/components/admin/admin-store"
import { AdminImage } from "@/components/admin/admin-image"
import {
  AdminPageHeader,
  AdminSection,
  inputClass,
  labelClass,
} from "@/components/admin/admin-ui"
import { formatFCFA } from "@/lib/format"
import { cn } from "cn"

function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: () => void
  label: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={cn(
        "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors",
        checked ? "bg-emerald-500" : "bg-muted-foreground/30",
      )}
    >
      <span
        className={cn(
          "size-5 rounded-full bg-white shadow transition-transform",
          checked ? "translate-x-6" : "translate-x-1",
        )}
      />
    </button>
  )
}

export default function AdminCampaignsPage() {
  const {
    campaign,
    products,
    hydrated,
    updateCampaign,
    setCampaignActive,
    toggleCampaignProduct,
  } = useAdminStore()

  const [productSearch, setProductSearch] = useState("")

  const selectedProducts = useMemo(
    () => products.filter((product) => campaign.product_ids.includes(product.id)),
    [products, campaign.product_ids],
  )

  const filteredProducts = useMemo(() => {
    const term = productSearch.trim().toLowerCase()
    if (!term) return products
    return products.filter((product) =>
      product.name.toLowerCase().includes(term),
    )
  }, [products, productSearch])

  const toggleActive = () => {
    const next = !campaign.is_active
    setCampaignActive(next)
    toast.success(next ? "Campagne activée sur la boutique" : "Campagne désactivée")
  }

  const toggleProduct = (id: string) => {
    const included = campaign.product_ids.includes(id)
    toggleCampaignProduct(id)
    toast.success(
      included ? "Produit retiré de la capsule" : "Produit ajouté à la capsule",
    )
  }

  if (!hydrated) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-9 w-52 rounded-lg bg-muted" />
        <div className="h-28 rounded-2xl bg-muted" />
        <div className="h-80 rounded-2xl bg-muted" />
      </div>
    )
  }

  return (
    <div>
      <AdminPageHeader
        title="Campagnes éphémères"
        description="Pilotez votre capsule du moment et son bandeau d'annonce."
      />

      {/* Interrupteur principal */}
      <div
        className={cn(
          "mb-4 flex flex-col gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5",
          campaign.is_active
            ? "border-emerald-200 bg-emerald-50/60"
            : "border-border bg-card",
        )}
      >
        <div className="flex items-start gap-3">
          <span
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-xl",
              campaign.is_active
                ? "bg-emerald-500/15 text-emerald-600"
                : "bg-muted text-muted-foreground",
            )}
          >
            <Sparkles className="size-5" aria-hidden />
          </span>
          <div>
            <p className="font-heading text-lg font-semibold">
              Activer la campagne sur la boutique
            </p>
            <p className="text-sm text-muted-foreground">
              {campaign.is_active
                ? "Votre bandeau et votre capsule sont visibles par les clientes."
                : "La campagne est masquée sur la boutique publique."}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 self-end sm:self-auto">
          <span
            className={cn(
              "text-sm font-medium",
              campaign.is_active ? "text-emerald-700" : "text-muted-foreground",
            )}
          >
            {campaign.is_active ? "Active" : "Inactive"}
          </span>
          <Switch
            checked={campaign.is_active}
            onChange={toggleActive}
            label="Activer la campagne"
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        {/* Paramètres */}
        <AdminSection
          title="Paramètres de la campagne"
          description="Modifications enregistrées automatiquement."
          action={
            <button
              type="button"
              onClick={() => toast.success("Campagne enregistrée")}
              className="hidden min-h-9 items-center rounded-lg bg-espresso px-3 text-xs font-semibold text-cream hover:bg-espresso/90 sm:inline-flex"
            >
              Publier
            </button>
          }
        >
          <div className="space-y-4">
            <div>
              <label htmlFor="camp-title" className={labelClass}>
                Titre de la campagne
              </label>
              <input
                id="camp-title"
                value={campaign.title}
                onChange={(event) =>
                  updateCampaign({ title: event.target.value })
                }
                className={inputClass}
                placeholder="Ex : Amour en Or"
              />
            </div>

            <div>
              <label htmlFor="camp-subtitle" className={labelClass}>
                Sous-titre promotionnel
              </label>
              <textarea
                id="camp-subtitle"
                value={campaign.subtitle}
                onChange={(event) =>
                  updateCampaign({ subtitle: event.target.value })
                }
                rows={2}
                className={`${inputClass} min-h-20 py-2`}
                placeholder="Ex : -15 % sur une sélection de box et perruques"
              />
            </div>

            <div>
              <label htmlFor="camp-banner" className={labelClass}>
                Message du bandeau supérieur
              </label>
              <input
                id="camp-banner"
                value={campaign.banner_message}
                onChange={(event) =>
                  updateCampaign({ banner_message: event.target.value })
                }
                className={inputClass}
                placeholder="Ex : Amour en Or — -15 % sur la collection"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="camp-discount" className={labelClass}>
                  Étiquette de remise
                </label>
                <input
                  id="camp-discount"
                  value={campaign.discount_label ?? ""}
                  onChange={(event) =>
                    updateCampaign({
                      discount_label: event.target.value || undefined,
                    })
                  }
                  className={inputClass}
                  placeholder="Ex : -15 %"
                />
              </div>
              <div>
                <label htmlFor="camp-ends" className={labelClass}>
                  Date de fin indicative
                </label>
                <div className="relative">
                  <CalendarDays
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden
                  />
                  <input
                    id="camp-ends"
                    type="date"
                    value={campaign.ends_at ?? ""}
                    onChange={(event) =>
                      updateCampaign({
                        ends_at: event.target.value || undefined,
                      })
                    }
                    className={`${inputClass} pl-9`}
                  />
                </div>
              </div>
            </div>
          </div>
        </AdminSection>

        {/* Aperçu */}
        <div className="space-y-4">
          <AdminSection title="Aperçu du bandeau">
            <div
              className={cn(
                "rounded-xl px-3 py-2.5 text-center text-xs font-medium",
                campaign.is_active
                  ? "bg-espresso text-cream"
                  : "bg-muted text-muted-foreground",
              )}
            >
              <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
                <Sparkles className="size-3.5 text-champagne" aria-hidden />
                <span className="uppercase tracking-[0.12em]">
                  {campaign.banner_message || campaign.title || "Votre message"}
                </span>
                {campaign.discount_label ? (
                  <span className="rounded-full bg-champagne px-2 py-0.5 text-[0.6rem] font-semibold text-espresso">
                    {campaign.discount_label}
                  </span>
                ) : null}
              </span>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border border-border">
              {campaign.banner_image ? (
                <div className="aspect-[16/9] w-full bg-muted">
                  <AdminImage
                    src={campaign.banner_image}
                    alt="Visuel de la campagne"
                    className="size-full object-cover"
                  />
                </div>
              ) : null}
              <div className="p-4">
                <p className="font-heading text-lg font-semibold">
                  {campaign.title || "Titre de la campagne"}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {campaign.subtitle || "Sous-titre promotionnel."}
                </p>
                {campaign.ends_at ? (
                  <p className="mt-2 text-xs text-rose-deep">
                    Jusqu&apos;au{" "}
                    {new Intl.DateTimeFormat("fr-FR", {
                      dateStyle: "long",
                    }).format(new Date(campaign.ends_at))}
                  </p>
                ) : null}
              </div>
            </div>

            <p className="mt-3 text-xs text-muted-foreground">
              {campaign.is_active
                ? "Affiché sur la boutique."
                : "Campagne inactive — aperçu uniquement."}
            </p>
          </AdminSection>

          <div className="rounded-2xl border border-dashed border-border p-3 text-xs text-muted-foreground">
            En mode démo, vos modifications sont enregistrées localement. Elles
            se synchroniseront avec Supabase dès que les clés seront
            configurées.
          </div>
        </div>
      </div>

      {/* Sélection produits */}
      <div className="mt-4">
        <AdminSection
          title="Produits de la capsule"
          description={`${selectedProducts.length} produit${
            selectedProducts.length > 1 ? "s" : ""
          } sélectionné${selectedProducts.length > 1 ? "s" : ""}.`}
        >
          <div className="relative mb-3">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <input
              value={productSearch}
              onChange={(event) => setProductSearch(event.target.value)}
              placeholder="Rechercher un produit à ajouter…"
              aria-label="Rechercher un produit"
              className={`${inputClass} pl-9`}
            />
          </div>

          <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
            {filteredProducts.map((product) => {
              const checked = campaign.product_ids.includes(product.id)
              return (
                <label
                  key={product.id}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-xl border p-2.5 transition-colors",
                    checked
                      ? "border-champagne bg-champagne/10"
                      : "border-border hover:bg-muted/50",
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleProduct(product.id)}
                    className="size-4 shrink-0 accent-espresso"
                  />
                  <span className="size-10 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                    <AdminImage
                      src={product.images[0]}
                      alt={product.name}
                      className="size-full object-cover"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">
                      {product.name}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {formatFCFA(product.price_fcfa)}
                    </span>
                  </span>
                  {checked ? (
                    <Check className="size-4 shrink-0 text-champagne" aria-hidden />
                  ) : null}
                </label>
              )
            })}
          </div>
        </AdminSection>
      </div>
    </div>
  )
}
