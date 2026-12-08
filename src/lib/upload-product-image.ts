"use client"

import { createClient } from "@supabase/supabase-js"

import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "@/lib/env"

const BUCKET = "products"

function getClient() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return null
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

function safeFileName(name: string): string {
  const dot = name.lastIndexOf(".")
  const base = (dot > 0 ? name.slice(0, dot) : name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "image"
  const ext = (dot > 0 ? name.slice(dot + 1) : "jpg")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 8) || "jpg"
  return `${base}.${ext}`
}

export type UploadResult =
  | { ok: true; url: string }
  | { ok: false; error: string }

export async function uploadProductImage(file: File): Promise<UploadResult> {
  if (!isSupabaseConfigured) {
    return {
      ok: false,
      error:
        "Supabase n'est pas configuré. Ajoutez les variables NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    }
  }

  const client = getClient()
  if (!client) return { ok: false, error: "Client Supabase indisponible." }

  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeFileName(file.name)}`

  const { error } = await client.storage.from(BUCKET).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
    contentType: file.type || undefined,
  })

  if (error) {
    return { ok: false, error: error.message }
  }

  const { data } = client.storage.from(BUCKET).getPublicUrl(path)
  if (!data.publicUrl) {
    return { ok: false, error: "URL publique introuvable." }
  }

  return { ok: true, url: data.publicUrl }
}
