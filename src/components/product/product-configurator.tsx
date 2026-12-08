"use client"

import { useMemo, useState } from "react"
import {
  Check,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
} from "lucide-react"
import { toast } from "sonner"

import { useCart } from "@/components/cart/cart-provider"
import { Button } from "@/components/ui/button"
import { formatFCFA, sanitizeText } from "@/lib/format"
import { buildWhatsAppLink } from "@/lib/whatsapp"
import type { CartPersonalization, Product } from "@/types"

const RIBBON_COLORS = [
  { name: "Or champagne", hex: "#D4AF37" },
  { name: "Nude poudré", hex: "#E8D5CE" },
  { name: "Blanc ivoire", hex: "#FAF8F5" },
  { name: "Rose blush", hex: "#D8A7A0" },
  { name: "Noir espresso", hex: "#1A1A1A" },
]

function getCustomizationCopy(universe: Product["universe"]): {
  label: string
  placeholder: string
  helper: string
} {
  switch (universe) {
    case "packaging":
      return {
        label: "Texte de votre marque / logo",
        placeholder: "Ex : OTHNEY BEAUTY",
        helper: "Ce texte sera imprimé sur vos supports.",
      }
    case "box-cadeaux":
      return {
        label: "Prénom ou mot doux",
        placeholder: "Ex : Pour Maman, avec amour",
        helper: "Il sera inscrit sur la carte du coffret.",
      }
    case "capillaire":
      return {
        label: "Prénom / initiales (optionnel)",
        placeholder: "Ex : Aïcha",
        helper: "Pour une attention gravée sur votre pièce.",
      }
    case "accessoires":
      return {
        label: "Monogramme / texte (optionnel)",
        placeholder: "Ex : A. O.",
        helper: "Apportera une touche unique à votre accessoire.",
      }
  }
}

interface ProductConfiguratorProps {
  product: Product
}

export function ProductConfigurator({ product }: ProductConfiguratorProps) {
  const { addItem } = useCart()

  const [selectedVariants, setSelectedVariants] = useState<
    Record<string, string>
  >(() => {
    if (!product.variants) return {}
    return product.variants.reduce<Record<string, string>>((acc, variant) => {
      if (variant.options[0]) acc[variant.label] = variant.options[0]
      return acc
    }, {})
  })
  const [quantity, setQuantity] = useState(1)
  const [customText, setCustomText] = useState("")
  const [ribbonColor, setRibbonColor] = useState(RIBBON_COLORS[0].name)
  const [justAdded, setJustAdded] = useState(false)

  const outOfStock = product.stock <= 0
  const lowStock = product.stock > 0 && product.stock <= 5
  const maxQuantity = Math.max(1, product.stock)
  const lineTotal = product.price_fcfa * quantity

  const supportsRibbon =
    product.universe === "packaging" || product.universe === "box-cadeaux"

  const copy = getCustomizationCopy(product.universe)
  const cleanCustomText = sanitizeText(customText)

  const personalization = useMemo<CartPersonalization | undefined>(() => {
    if (!product.is_customizable) return undefined
    const result: CartPersonalization = {}
    if (cleanCustomText) result.customText = cleanCustomText
    if (supportsRibbon) result.ribbonColor = ribbonColor
    return Object.keys(result).length > 0 ? result : undefined
  }, [product.is_customizable, cleanCustomText, supportsRibbon, ribbonColor])

  const handleAdd = () => {
    if (outOfStock) return
    addItem({
      product,
      quantity,
      selectedVariants: product.variants ? selectedVariants : undefined,
      personalization,
    })
    toast.success(`${product.name} ajouté au panier`, {
      description: `${quantity} × ${formatFCFA(lineTotal)}`,
    })
    setJustAdded(true)
    window.setTimeout(() => setJustAdded(false), 1800)
  }

  const whatsappMessage = useMemo(() => {
    const lines: string[] = [
      "Bonjour BEAUTY BY OTHNEY, je souhaite commander :",
      `• ${quantity} × ${product.name}`,
    ]

    if (product.variants) {
      const variants = Object.entries(selectedVariants)
        .map(([label, value]) => `${label} : ${value}`)
        .join(", ")
      if (variants) lines.push(`Variantes : ${variants}`)
    }

    if (personalization) {
      const parts: string[] = []
      if (personalization.customText)
        parts.push(`Texte « ${personalization.customText} »`)
      if (personalization.ribbonColor)
        parts.push(`Ruban/Finition : ${personalization.ribbonColor}`)
      if (parts.length) lines.push(`Personnalisation : ${parts.join(" · ")}`)
    }

    lines.push(`Total : ${formatFCFA(lineTotal)}`)
    return lines.join("\n")
  }, [quantity, product.name, product.variants, selectedVariants, personalization, lineTotal])

  return (
    <div className="flex flex-col gap-6">
      {/* Statut du stock */}
      <div>
        {outOfStock ? (
          <span className="inline-flex items-center rounded-full bg-rose-deep/15 px-3 py-1 text-xs font-semibold text-rose-deep">
            Rupture de stock
          </span>
        ) : lowStock ? (
          <span className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
            Plus que {product.stock} pièce{product.stock > 1 ? "s" : ""}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            En stock
          </span>
        )}
      </div>

      {/* Variantes */}
      {product.variants?.map((variant) => (
        <div key={variant.label} className="flex flex-col gap-2">
          <span className="text-sm font-semibold">{variant.label}</span>
          <div
            className="flex flex-wrap gap-2"
            role="radiogroup"
            aria-label={variant.label}
          >
            {variant.options.map((option) => {
              const active = selectedVariants[variant.label] === option
              return (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() =>
                    setSelectedVariants((prev) => ({
                      ...prev,
                      [variant.label]: option,
                    }))
                  }
                  className={`min-h-10 rounded-full border px-4 text-sm transition-colors ${
                    active
                      ? "border-espresso bg-espresso text-cream"
                      : "border-border text-foreground hover:bg-muted"
                  }`}
                >
                  {option}
                </button>
              )
            })}
          </div>
        </div>
      ))}

      {/* Module de personnalisation */}
      {product.is_customizable ? (
        <div className="rounded-2xl border border-champagne/40 bg-primary/15 p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-champagne" />
            <h2 className="font-heading text-base font-semibold">
              Personnalisation sur-mesure
            </h2>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Ajoutez une touche unique à votre création. Un aperçu s&apos;affiche
            en direct.
          </p>

          <div className="mt-4 flex flex-col gap-4">
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-medium">{copy.label}</span>
              <input
                type="text"
                value={customText}
                maxLength={60}
                onChange={(event) => setCustomText(event.target.value)}
                placeholder={copy.placeholder}
                className="min-h-12 rounded-xl border border-border bg-card px-3 text-sm outline-none transition-colors focus:border-champagne focus-visible:ring-2 focus-visible:ring-champagne/40"
              />
              <span className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{copy.helper}</span>
                <span>{customText.length}/60</span>
              </span>
            </label>

            {supportsRibbon ? (
              <div className="flex flex-col gap-2">
                <span className="text-sm font-medium">
                  Couleur du ruban / finition
                </span>
                <div className="flex flex-wrap gap-2">
                  {RIBBON_COLORS.map((color) => {
                    const active = ribbonColor === color.name
                    return (
                      <button
                        key={color.name}
                        type="button"
                        aria-label={color.name}
                        aria-pressed={active}
                        onClick={() => setRibbonColor(color.name)}
                        title={color.name}
                        className={`flex size-9 items-center justify-center rounded-full border-2 transition-transform hover:scale-105 ${
                          active
                            ? "border-espresso"
                            : "border-transparent ring-1 ring-border"
                        }`}
                        style={{ backgroundColor: color.hex }}
                      >
                        {active ? (
                          <Check
                            className={`size-4 ${
                              color.name === "Noir espresso"
                                ? "text-cream"
                                : "text-espresso"
                            }`}
                          />
                        ) : null}
                      </button>
                    )
                  })}
                </div>
                <span className="text-xs text-muted-foreground">
                  Sélection : {ribbonColor}
                </span>
              </div>
            ) : null}

            {/* Aperçu en direct */}
            <div className="overflow-hidden rounded-xl border border-border bg-card">
              <div
                className="h-2 w-full"
                style={{ backgroundColor: supportsRibbon ? RIBBON_COLORS.find((c) => c.name === ribbonColor)?.hex ?? "#D4AF37" : "#D4AF37" }}
              />
              <div className="px-4 py-4 text-center">
                <p className="text-[0.6rem] uppercase tracking-[0.2em] text-muted-foreground">
                  Aperçu de la personnalisation
                </p>
                <p className="mt-1 font-heading text-lg font-medium">
                  {cleanCustomText || (
                    <span className="italic text-muted-foreground">
                      Votre texte apparaîtra ici
                    </span>
                  )}
                </p>
                {supportsRibbon ? (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Ruban {ribbonColor}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Quantité + CTA */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-4">
          <span className="text-sm font-semibold">Quantité</span>
          <div className="flex items-center rounded-full border border-border">
            <button
              type="button"
              aria-label="Diminuer la quantité"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={outOfStock}
              className="flex size-12 items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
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
              disabled={outOfStock}
              className="flex size-12 items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
            >
              <Plus className="size-4" />
            </button>
          </div>
          <span className="ml-auto font-heading text-lg font-semibold text-rose-deep">
            {formatFCFA(lineTotal)}
          </span>
        </div>

        <Button
          onClick={handleAdd}
          disabled={outOfStock}
          className={`h-12 w-full gap-2 rounded-full bg-espresso text-cream transition-transform hover:bg-espresso/90 active:scale-[0.99] ${
            justAdded ? "bg-emerald-700 hover:bg-emerald-700" : ""
          }`}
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

        <a
          href={buildWhatsAppLink(whatsappMessage)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-espresso/15 text-sm font-semibold text-espresso transition-colors hover:bg-primary/40"
        >
          <MessageCircle className="size-4" />
          Commander directement sur WhatsApp
        </a>
      </div>
    </div>
  )
}
