"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { Loader2, MessageCircle, X } from "lucide-react"

import { createOrderAction } from "@/app/(store)/panier/actions"
import { useCart } from "@/components/cart/cart-provider"
import { Button } from "@/components/ui/button"
import { formatFCFA } from "@/lib/format"
import {
  buildConfirmedOrderMessage,
  buildDirectOrderMessage,
} from "@/lib/order-message"
import { buildWhatsAppLink } from "@/lib/whatsapp"
import type { CartItem } from "@/types"

interface WhatsappCheckoutModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  items: CartItem[]
  intent?: "order" | "mobile-money"
  onCompleted?: () => void
}

interface FieldErrors {
  name?: string
  phone?: string
}

function normalizeBeninPhone(value: string): string {
  let digits = value.replace(/\D/g, "")
  if (digits.startsWith("229")) digits = digits.slice(3)
  if (digits.startsWith("00229")) digits = digits.slice(5)
  if (/^[1-9]\d{7}$/.test(digits)) digits = `01${digits}`
  if (/^[1-9]\d{9}$/.test(digits)) digits = `0${digits}`
  return digits
}

export function WhatsappCheckoutModal({
  open,
  onOpenChange,
  items,
  intent = "order",
  onCompleted,
}: WhatsappCheckoutModalProps) {
  const { clearCart, subtotal } = useCart()
  const nameInputRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [note, setNote] = useState("")
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitting, setSubmitting] = useState(false)

  const handleClose = () => {
    if (submitting) return
    onOpenChange(false)
    setName("")
    setPhone("")
    setNote("")
    setErrors({})
  }

  useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(() => nameInputRef.current?.focus(), 60)
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      window.clearTimeout(timer)
      document.body.style.overflow = originalOverflow
    }
  }, [open])

  useEffect(() => {
    if (!open || submitting) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") handleClose()
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  })

  if (!open) return null

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const cleanName = name.trim()
    const cleanPhone = normalizeBeninPhone(phone)
    const cleanNote = note.trim() || undefined
    const nextErrors: FieldErrors = {}

    if (cleanName.length < 2) {
      nextErrors.name = "Veuillez indiquer votre prénom et votre nom."
    }
    if (!/^0[1-9]\d{8}$/.test(cleanPhone)) {
      nextErrors.phone =
        "Veuillez saisir un numéro béninois valide (ex : 01 44 58 69 69)."
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setErrors({})
    setSubmitting(true)

    const whatsappTab = window.open("", "_blank")
    const openWhatsApp = (message: string) => {
      const link = buildWhatsAppLink(message)
      if (whatsappTab) {
        whatsappTab.opener = null
        whatsappTab.location.href = link
      } else {
        window.location.href = link
      }
    }

    const completeWithDirectOrder = () => {
      const message = buildDirectOrderMessage({
        reference: "BBO-DIRECT",
        customerName: cleanName,
        customerPhone: `+229 ${cleanPhone}`,
        items,
        note: cleanNote,
        paymentIntent: intent === "mobile-money",
      })
      clearCart()
      onOpenChange(false)
      onCompleted?.()
      openWhatsApp(message)
      setSubmitting(false)
    }

    try {
      const result = await createOrderAction({
        customer_name: cleanName,
        customer_phone: cleanPhone,
        note: cleanNote,
        total_fcfa: subtotal,
        items: items.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
          ...(item.selectedVariants
            ? { variants: item.selectedVariants }
            : {}),
          ...(item.personalization
            ? { personalization: item.personalization }
            : {}),
        })),
      })

      if (!result.ok) {
        completeWithDirectOrder()
        return
      }

      clearCart()
      onOpenChange(false)
      onCompleted?.()

      let message = buildConfirmedOrderMessage(result.order)
      if (intent === "mobile-money") {
        message += "\n\nJe souhaite préparer le paiement via Mobile Money."
      }
      openWhatsApp(message)
      setSubmitting(false)
    } catch {
      completeWithDirectOrder()
    }
  }

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4"
      role="presentation"
    >
      <div
        onClick={handleClose}
        className="absolute inset-0 bg-espresso/50 backdrop-blur-sm"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="whatsapp-checkout-title"
        aria-describedby="whatsapp-checkout-description"
        className="relative w-full max-w-md overflow-hidden rounded-3xl border-2 border-[#FACBF1] bg-background shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 bg-[#FACBF1]/40 px-6 pb-4 pt-6">
          <div className="flex items-start gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#FACBF1] text-[#1A1A1A] shadow-sm">
              <MessageCircle className="size-5" aria-hidden />
            </span>
            <div>
              <h2
                id="whatsapp-checkout-title"
                className="font-heading text-xl font-semibold text-[#1A1A1A]"
              >
                Finaliser votre commande avec Othney
              </h2>
              <p
                id="whatsapp-checkout-description"
                className="mt-1 text-sm leading-relaxed text-[#1A1A1A]/75"
              >
                Indiquez vos coordonnées pour enregistrer votre panier et
                échanger directement sur WhatsApp.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            aria-label="Fermer"
            className="rounded-full p-1.5 text-[#1A1A1A]/70 transition-colors hover:bg-[#FACBF1] hover:text-[#1A1A1A] disabled:opacity-50"
          >
            <X className="size-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="px-6 pb-6 pt-5">
          <div className="flex flex-col gap-4">
            <div>
              <label
                htmlFor="checkout-name"
                className="mb-1.5 block text-sm font-medium text-[#1A1A1A]"
              >
                Prénom &amp; Nom <span className="text-rose-deep">*</span>
              </label>
              <input
                ref={nameInputRef}
                id="checkout-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(event) => {
                  setName(event.target.value)
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }))
                }}
                placeholder="ex: Amina Dossou"
                aria-invalid={Boolean(errors.name)}
                className="min-h-12 w-full rounded-xl border border-[#EFE6D2] bg-white px-3.5 text-sm text-[#1A1A1A] outline-none transition-shadow placeholder:text-[#1A1A1A]/40 focus:border-[#FACBF1] focus:ring-2 focus:ring-[#FACBF1]/60"
              />
              {errors.name ? (
                <p className="mt-1 text-xs text-destructive">{errors.name}</p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="checkout-phone"
                className="mb-1.5 block text-sm font-medium text-[#1A1A1A]"
              >
                Numéro WhatsApp <span className="text-rose-deep">*</span>
              </label>
              <div className="flex min-h-12 items-center overflow-hidden rounded-xl border border-[#EFE6D2] bg-white focus-within:border-[#FACBF1] focus-within:ring-2 focus-within:ring-[#FACBF1]/60">
                <span className="flex h-full items-center border-r border-[#EFE6D2] bg-[#EFE6D2]/40 px-3 text-sm font-semibold text-[#1A1A1A]">
                  +229
                </span>
                <input
                  id="checkout-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  required
                  value={phone}
                  onChange={(event) => {
                    setPhone(event.target.value)
                    if (errors.phone)
                      setErrors((prev) => ({ ...prev, phone: undefined }))
                  }}
                  placeholder="ex: 01 44 58 69 69"
                  aria-invalid={Boolean(errors.phone)}
                  className="h-full min-w-0 flex-1 bg-transparent px-3.5 text-sm text-[#1A1A1A] outline-none placeholder:text-[#1A1A1A]/40"
                />
              </div>
              {errors.phone ? (
                <p className="mt-1 text-xs text-destructive">{errors.phone}</p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="checkout-note"
                className="mb-1.5 block text-sm font-medium text-[#1A1A1A]"
              >
                Note ou précision pour la livraison
                <span className="ml-1 font-normal text-[#1A1A1A]/55">
                  (optionnel)
                </span>
              </label>
              <textarea
                id="checkout-note"
                name="note"
                rows={2}
                maxLength={500}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="ex: Livraison à Cotonou, disponible l'après-midi"
                className="min-h-[4.5rem] w-full resize-none rounded-xl border border-[#EFE6D2] bg-white px-3.5 py-2.5 text-sm text-[#1A1A1A] outline-none transition-shadow placeholder:text-[#1A1A1A]/40 focus:border-[#FACBF1] focus:ring-2 focus:ring-[#FACBF1]/60"
              />
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-[#EFE6D2] pt-4">
            <span className="text-sm text-[#1A1A1A]/70">Total panier</span>
            <span className="font-heading text-xl font-semibold text-[#1A1A1A]">
              {formatFCFA(subtotal)}
            </span>
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="mt-4 min-h-12 w-full rounded-full bg-[#FACBF1] text-sm font-semibold text-[#1A1A1A] transition-colors hover:bg-[#f7b6ec] disabled:opacity-70"
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden />
                Création de votre commande...
              </>
            ) : (
              "Continuer sur WhatsApp →"
            )}
          </Button>
        </form>
      </div>
    </div>
  )
}
