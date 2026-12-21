"use client"

import { uploadProductImageAction } from "@/app/admin/upload-action"

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"])

export type UploadResult =
  | { ok: true; url: string }
  | { ok: false; error: string }

export async function uploadProductImage(file: File): Promise<UploadResult> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return {
      ok: false,
      error: "Format non autorisé. Utilisez une image JPG, PNG ou WebP.",
    }
  }

  if (file.size <= 0 || file.size > MAX_FILE_SIZE_BYTES) {
    return {
      ok: false,
      error: "Image trop volumineuse (5 Mo maximum).",
    }
  }

  const formData = new FormData()
  formData.set("file", file)
  return uploadProductImageAction(formData)
}
