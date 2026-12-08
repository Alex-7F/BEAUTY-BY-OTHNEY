import { cookies } from "next/headers"

import {
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  createSessionToken,
  verifySessionToken,
  type SessionPayload,
} from "@/lib/session-token"

/**
 * Identifiants administrateur (surchargés par variables d'environnement).
 * Valeurs par défaut documentées pour la démo / preview :
 *   admin@beautybyothney.com / admin2025
 */
export const ADMIN_EMAIL = (
  process.env.ADMIN_EMAIL ?? "admin@beautybyothney.com"
).toLowerCase()
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "admin2025"

export function isValidCredentials(
  email: string,
  password: string,
): boolean {
  return (
    email.trim().toLowerCase() === ADMIN_EMAIL &&
    password === ADMIN_PASSWORD
  )
}

export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE)?.value
  if (!token) return null
  return verifySessionToken(token)
}

export async function startSession(email: string): Promise<void> {
  const token = await createSessionToken(email)
  const store = await cookies()
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  })
}

export async function endSession(): Promise<void> {
  const store = await cookies()
  store.delete(SESSION_COOKIE)
}
