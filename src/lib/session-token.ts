/**
 * Signature et vérification des sessions admin.
 * Pur (Web Crypto) : utilisable aussi bien dans le Proxy que dans les
 * Server Actions, sans dépendance à `next/headers`.
 */

export const SESSION_COOKIE = "bbo_admin_session"
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7

export interface SessionPayload {
  email: string
  /** Expiration (timestamp UNIX en secondes). */
  exp: number
}

const encoder = new TextEncoder()
const MIN_SECRET_LENGTH = 32
const DEFAULT_DEV_SECRET = "bbo-dev-session-secret-change-me-before-production"

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = ""
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "")
}

function base64UrlToBytes(value: string): Uint8Array<ArrayBuffer> {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/")
  const padded = normalized.padEnd(
    normalized.length + ((4 - (normalized.length % 4)) % 4),
    "=",
  )
  const binary = atob(padded)
  const buffer = new ArrayBuffer(binary.length)
  const bytes = new Uint8Array(buffer)
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index)
  }
  return bytes
}

export function getSessionSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET

  if (process.env.NODE_ENV === "production") {
    if (!secret || secret.length < MIN_SECRET_LENGTH) {
      throw new Error(
        "ADMIN_SESSION_SECRET manquant ou trop court (32 caractères minimum requis en production).",
      )
    }
    return secret
  }

  if (secret && secret.length >= MIN_SECRET_LENGTH) return secret
  return DEFAULT_DEV_SECRET
}

async function getKey(): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(getSessionSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  )
}

export async function createSessionToken(
  email: string,
  ttlSeconds = SESSION_TTL_SECONDS,
): Promise<string> {
  const payload: SessionPayload = {
    email,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  }
  const data = bytesToBase64Url(encoder.encode(JSON.stringify(payload)))
  const key = await getKey()
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(data),
  )
  return `${data}.${bytesToBase64Url(new Uint8Array(signature))}`
}

function isSessionPayload(value: unknown): value is SessionPayload {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as SessionPayload).email === "string" &&
    typeof (value as SessionPayload).exp === "number"
  )
}

export async function verifySessionToken(
  token: string,
): Promise<SessionPayload | null> {
  const parts = token.split(".")
  if (parts.length !== 2) return null

  const [data, signature] = parts

  try {
    const key = await getKey()
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      base64UrlToBytes(signature),
      encoder.encode(data),
    )
    if (!valid) return null

    const decoded = new TextDecoder().decode(base64UrlToBytes(data))
    const payload: unknown = JSON.parse(decoded)
    if (!isSessionPayload(payload)) return null
    if (payload.exp * 1000 <= Date.now()) return null

    return payload
  } catch {
    return null
  }
}
