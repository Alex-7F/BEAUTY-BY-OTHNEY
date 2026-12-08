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

interface CampaignDraft {
  title: string
  subtitle: string
  banner_message: string
  discount_label: string
  ends_at: string
}

function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean
  onChange: () => void
  label: string
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      disabled={disabled}
      className={cn(
        "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors disabled:opacity-60",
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

function CampaignsEditor() {
  const {
    campaign,
    products,
    updateCampaign,
    setCampaignActive,
    toggleCampaignProduct,
  } = useAdminStore()

  const [draft, setDraft] = useState<CampaignDraft>({
    title: campaign.title,
    subtitle: campaign.subtitle,
    banner_message: campaign.banner_message,
    discount_label: campaign.discount_label ?? "",
    ends_at: campaign.ends_at ?? "",
  })
  const [productSearch, setProductSearch] = useState("")
  const [toggling, setToggling] = useState(false)
  const [publishing, setPublishing] = useState(false)

  const selectedCount = useMemo(
    () =>
      products.filter((product) => campaign.product_ids.includes(product.id))
        .length,
    [products, campaign.product_ids],
  )

  const filteredProducts = useMemo(() => {
    const term = productSearch.trim().toLowerCase()
    if (!term) return products
    return products.filter((product) =>
      product.name.toLowerCase().includes(term),
    )
  }, [products, productSearch])

  const commitField = (field: keyof CampaignDraft) => {
    switch (field) {
      case "title":
        void updateCampaign({ title: draft.title })
        break
      case "subtitle":
        void updateCampaign({ subtitle: draft.subtitle })
        break
      case "banner_message":
        void updateCampaign({ banner_message: draft.banner_message })
        break
      case "discount_label":
        void updateCampaign({ discount_label: draft.discount_label || undefined })
        break
      case "ends_at":
        void updateCampaign({ ends_at: draft.ends_at || undefined })
        break
    }
  }

  const toggleActive = async () => {
    const next = !campaign.is_active
    setToggling(true)
    const result = await setCampaignActive(next)
    setToggling(false)
    if (result.ok) {
      toast.success(
        next ? "Campagne activée sur la boutique" : "Campagne désactivée",
      )
    } else {
      toast.error("Changement impossible", { description: result.error })
    }
  }

  const publish = async () => {
    setPublishing(true)
    const result = await updateCampaign({
      title: draft.title,
      subtitle: draft.subtitle,
      banner_message: draft.banner_message,
      discount_label: draft.discount_label || undefined,
      ends_at: draft.ends_at || undefined,
    })
    setPublishing(false)
    if (result.ok) {
      toast.success("Campagne enregistrée")
    } else {
      toast.error("Enregistrement impossible", { description: result.error })
    }
  }

  const toggleProduct = (id: string) => {
    const included = campaign.product_ids.includes(id)
    toggleCampaignProduct(id)
    toast.success(
      included ? "Produit retiré de la capsule" : "Produit ajouté à la capsule",
    )
  }

  return (
    <div>
      <AdminPageHeader
        title="Campagnes éphémères"
        description="Pilotez votre capsule du moment et son bandeau d'annonce."
        action={
          <button
            type="button"
            onClick={publish}
            disabled={publishing}
            className="inline-flex min-h-11 items-center rounded-xl bg-espresso px-4 text-sm font-semibold text-cream hover:bg-espresso/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {publishing ? "Publication…" : "Publier"}
          </button>
        }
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
            disabled={toggling}
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        {/* Paramètres */}
        <AdminSection
          title="Paramètres de la campagne"
          description="Sauvegarde automatique à la sortie de chaque champ."
        >
          <div className="space-y-4">
            <div>
              <label htmlFor="camp-title" className={labelClass}>
                Titre de la campagne
              </label>
              <input
                id="camp-title"
                value={draft.title}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, title: event.target.value }))
                }
                onBlur={() => commitField("title")}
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
                value={draft.subtitle}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, subtitle: event.target.value }))
                }
                onBlur={() => commitField("subtitle")}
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
                value={draft.banner_message}
                onChange={(event) =>
                  setDraft((prev) => ({
                    ...prev,
                    banner_message: event.target.value,
                  }))
                }
                onBlur={() => commitField("banner_message")}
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
                  value={draft.discount_label}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      discount_label: event.target.value,
                    }))
                  }
                  onBlur={() => commitField("discount_label")}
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
                    value={draft.ends_at}
                    onChange={(event) =>
                      setDraft((prev) => ({
                        ...prev,
                        ends_at: event.target.value,
                      }))
                    }
                    onBlur={() => commitField("ends_at")}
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
                  {draft.banner_message || draft.title || "Votre message"}
                </span>
                {draft.discount_label ? (
                  <span className="rounded-full bg-champagne px-2 py-0.5 text-[0.6rem] font-semibold text-espresso">
                    {draft.discount_label}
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
                  {draft.title || "Titre de la campagne"}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {draft.subtitle || "Sous-titre promotionnel."}
                </p>
                {draft.ends_at ? (
                  <p className="mt-2 text-xs text-rose-deep">
                    Jusqu&apos;au{" "}
                    {new Intl.DateTimeFormat("fr-FR", {
                      dateStyle: "long",
                    }).format(new Date(draft.ends_at))}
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
            Les modifications sont synchronisées avec Supabase et la vitrine
            publique. Si Supabase est indisponible, elles restent enregistrées
            localement.
          </div>
        </div>
      </div>

      {/* Sélection produits */}
      <div className="mt-4">
        <AdminSection
          title="Produits de la capsule"
          description={`${selectedCount} produit${
            selectedCount > 1 ? "s" : ""
          } sélectionné${selectedCount > 1 ? "s" : ""}.`}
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

export default function AdminCampaignsPage() {
  const { hydrated } = useAdminStore()

  if (!hydrated) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-9 w-52 rounded-lg bg-muted" />
        <div className="h-28 rounded-2xl bg-muted" />
        <div className="h-80 rounded-2xl bg-muted" />
      </div>
    )
  }

  return <CampaignsEditor />
}
