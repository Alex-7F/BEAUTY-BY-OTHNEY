/**
 * Configuration d'environnement partagée (serveur + client).
 * Les variables `NEXT_PUBLIC_*` sont inlinées au build, ce qui rend ce module
 * sûr à importer depuis un composant client.
 */

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
export const SUPABASE_SERVICE_ROLE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY

/** Vrai si le projet peut lire/écrire publiquement via la clé anon. */
export const isSupabaseConfigured = Boolean(
  SUPABASE_URL && SUPABASE_ANON_KEY,
)

/** Vrai si les écritures admin peuvent contourner la RLS (service role). */
export const isSupabaseAdminConfigured = Boolean(
  SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY,
)
