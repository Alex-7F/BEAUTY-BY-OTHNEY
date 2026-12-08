/** Numéro WhatsApp officiel (format international, sans "+" ni espaces). */
export const WHATSAPP_NUMBER = "2290144586969"

/**
 * Construit un lien wa.me avec un message pré-rempli encodé.
 * Aucune donnée sensible n'est exposée : seul le numéro public de la boutique.
 */
export function buildWhatsAppLink(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`
  if (!message) return base
  return `${base}?text=${encodeURIComponent(message)}`
}
