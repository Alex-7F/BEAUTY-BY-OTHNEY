/**
 * Utilitaires de formatage. Pur, sans effet de bord, utilisable
 * côté serveur comme côté client.
 */

const fcfaFormatter = new Intl.NumberFormat("fr-FR", {
  maximumFractionDigits: 0,
})

/**
 * Formate un montant entier en FCFA : `15000` -> `"15 000 FCFA"`.
 * Les espaces insécables produits par Intl sont normalisés en espaces simples.
 */
export function formatFCFA(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0
  return `${fcfaFormatter.format(safeAmount).replace(/[\u202f\u00a0]/g, " ")} FCFA`
}

/**
 * Nettoie une saisie utilisateur basique (trim + suppression des chevrons)
 * afin d'éviter toute injection HTML lors d'un affichage ultérieur.
 */
export function sanitizeText(value: string): string {
  return value.trim().replace(/[<>]/g, "")
}
