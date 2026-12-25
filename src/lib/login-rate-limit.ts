import { headers } from "next/headers"

const MAX_FAILED_ATTEMPTS = 5
const WINDOW_MS = 15 * 60 * 1000
const MIN_DELAY_MS = 1000
const MAX_DELAY_MS = 2000
const MAX_TRACKED_IPS = 5000

interface AttemptRecord {
  failures: number
  windowStart: number
  blockedUntil: number
}

const attempts = new Map<string, AttemptRecord>()

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function getClientIp(): Promise<string> {
  const headerStore = await headers()
  const forwarded = headerStore.get("x-forwarded-for")?.split(",")[0]?.trim()
  return forwarded || headerStore.get("x-real-ip")?.trim() || "unknown"
}

export function getLoginBlock(key: string): {
  blocked: boolean
  retryAfterSeconds: number
} {
  const now = Date.now()
  const record = attempts.get(key)
  if (!record) return { blocked: false, retryAfterSeconds: 0 }

  if (record.blockedUntil > now) {
    return {
      blocked: true,
      retryAfterSeconds: Math.ceil((record.blockedUntil - now) / 1000),
    }
  }

  if (record.blockedUntil > 0) attempts.delete(key)
  return { blocked: false, retryAfterSeconds: 0 }
}

export function recordLoginFailure(key: string): {
  failures: number
  blocked: boolean
} {
  const now = Date.now()
  pruneExpired(now)

  const previous = attempts.get(key)
  const expired = !previous || now - previous.windowStart >= WINDOW_MS
  const record: AttemptRecord = expired
    ? { failures: 0, windowStart: now, blockedUntil: 0 }
    : previous

  record.failures += 1
  const blocked = record.failures >= MAX_FAILED_ATTEMPTS
  if (blocked) record.blockedUntil = now + WINDOW_MS
  attempts.set(key, record)

  return { failures: record.failures, blocked }
}

export function clearLoginFailures(key: string): void {
  attempts.delete(key)
}

export function getFailureDelay(failures: number): number {
  return Math.min(MIN_DELAY_MS + Math.max(0, failures - 1) * 250, MAX_DELAY_MS)
}

function pruneExpired(now: number): void {
  if (attempts.size < MAX_TRACKED_IPS) return
  for (const [key, record] of attempts) {
    if (record.blockedUntil <= now && now - record.windowStart >= WINDOW_MS) {
      attempts.delete(key)
    }
  }
}
