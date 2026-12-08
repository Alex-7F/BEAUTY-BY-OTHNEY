"use server"

import { redirect } from "next/navigation"

import { endSession, isValidCredentials, startSession } from "@/lib/auth"

export interface LoginState {
  error?: string
  email?: string
}

export async function loginAction(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim()
  const password = String(formData.get("password") ?? "")

  if (!email || !password) {
    return {
      error: "Veuillez renseigner votre e-mail et votre mot de passe.",
      email,
    }
  }

  if (!isValidCredentials(email, password)) {
    return {
      error: "E-mail ou mot de passe incorrect. Vérifiez vos identifiants.",
      email,
    }
  }

  await startSession(email.toLowerCase())
  redirect("/admin")
}

export async function logoutAction(): Promise<void> {
  await endSession()
  redirect("/admin/login")
}
