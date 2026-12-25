"use server"

import { redirect } from "next/navigation"

import { endSession, isValidCredentials, startSession } from "@/lib/auth"
import {
  clearLoginFailures,
  getClientIp,
  getFailureDelay,
  getLoginBlock,
  recordLoginFailure,
  sleep,
} from "@/lib/login-rate-limit"

export interface LoginState {
  error?: string
  email?: string
}

export async function loginAction(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const clientKey = await getClientIp()
  const block = getLoginBlock(clientKey)
  if (block.blocked) {
    const minutes = Math.max(1, Math.ceil(block.retryAfterSeconds / 60))
    return {
      error: `Trop de tentatives échouées. Réessayez dans ${minutes} minute${minutes > 1 ? "s" : ""}.`,
    }
  }

  const email = String(formData.get("email") ?? "").trim()
  const password = String(formData.get("password") ?? "")

  if (!email || !password) {
    const { failures } = recordLoginFailure(clientKey)
    await sleep(getFailureDelay(failures))
    return {
      error: "Veuillez renseigner votre e-mail et votre mot de passe.",
      email,
    }
  }

  let valid = false
  try {
    valid = isValidCredentials(email, password)
  } catch {
    valid = false
  }

  if (!valid) {
    const { failures, blocked } = recordLoginFailure(clientKey)
    await sleep(getFailureDelay(failures))
    return {
      error: blocked
        ? "Trop de tentatives échouées. Veuillez réessayer dans 15 minutes."
        : "E-mail ou mot de passe incorrect. Vérifiez vos identifiants.",
      email,
    }
  }

  clearLoginFailures(clientKey)
  await startSession(email.toLowerCase())
  redirect("/admin")
}

export async function logoutAction(): Promise<void> {
  await endSession()
  redirect("/admin/login")
}
