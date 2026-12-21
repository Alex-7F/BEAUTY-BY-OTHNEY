"use server"

import { getSession } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase"

const BUCKET = "products"
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"])

export type UploadResult =
  | { ok: true; url: string }
  | { ok: false; error: string }

function extensionForMime(mime: string): string {
  switch (mime) {
    case "image/jpeg":
      return "jpg"
    case "image/png":
      return "png"
    case "image/webp":
      return "webp"
    default:
      return "jpg"
  }
}

export async function uploadProductImageAction(
  formData: FormData,
): Promise<UploadResult> {
  const session = await getSession()
  if (!session) return { ok: false, error: "Accès non autorisé" }

  const file = formData.get("file")
  if (!(file instanceof File) || file.size <= 0) {
    return { ok: false, error: "Aucun fichier sélectionné." }
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return {
      ok: false,
      error: "Format non autorisé. Utilisez une image JPG, PNG ou WebP.",
    }
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return { ok: false, error: "Image trop volumineuse (5 Mo maximum)." }
  }

  const client = supabaseAdmin
  if (!client) return { ok: false, error: "Supabase non configuré." }

  const ext = extensionForMime(file.type)
  const randomId = crypto.randomUUID()
  const path = `${Date.now()}-${randomId}.${ext}`
  const bytes = new Uint8Array(await file.arrayBuffer())

  const { error } = await client.storage.from(BUCKET).upload(path, bytes, {
    cacheControl: "3600",
    upsert: false,
    contentType: file.type,
  })

  if (error) return { ok: false, error: error.message }

  const { data } = client.storage.from(BUCKET).getPublicUrl(path)
  if (!data.publicUrl) {
    return { ok: false, error: "URL publique introuvable." }
  }

  return { ok: true, url: data.publicUrl }
}
