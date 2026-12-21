import { createHash, timingSafeEqual } from "node:crypto"
import { cookies } from "next/headers"

import {
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  createSessionToken,
  verifySessionToken,
  type SessionPayload,
} from "@/lib/session-token"

const DEFAULT_DEV_EMAIL = "admin@beautybyothney.com"
const DEFAULT_DEV_PASSWORD = "admin2025"

function getAdminEmail(): string {
  const value = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  if (process.env.NODE_ENV === "production") {
    if (!value) throw new Error("ADMIN_EMAIL manquant en production.")
    return value
  }
  return value || DEFAULT_DEV_EMAIL
}

function getAdminPassword(): string {
  const value = process.env.ADMIN_PASSWORD
  if (process.env.NODE_ENV === "production") {
    if (!value || value.length < 8) {
      throw new Error("ADMIN_PASSWORD manquant ou trop court en production.")
    }
    return value
  }
  return value || DEFAULT_DEV_PASSWORD
}

function safeEqualText(a: string, b: string): boolean {
  const digestA = createHash("sha256").update(a).digest()
  const digestB = createHash("sha256").update(b).digest()
  return timingSafeEqual(digestA, digestB)
}

export function isValidCredentials(
  email: string,
  password: string,
): boolean {
  const expectedEmail = getAdminEmail()
  const expectedPassword = getAdminPassword()
  const emailOk = safeEqualText(email.trim().toLowerCase(), expectedEmail)
  const passwordOk = safeEqualText(password, expectedPassword)
  return emailOk && passwordOk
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
