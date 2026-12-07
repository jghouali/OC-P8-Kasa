"use server"

import { redirect } from "next/navigation"
import { apiRequest, type AuthResponse, type KasaError } from "../api"
import { setSessionCookie } from "../session"

export async function login(_prevState: KasaError, formData: FormData): Promise<never | KasaError> {
    const result = await apiRequest<AuthResponse>("/auth/login", {
        method: "POST",
        body: {
            // on récupère les champs et on s'assure que ce soit des strings
            email: formData.get("email")?.toString().trim() ?? "",
            password: formData.get("password")?.toString() ?? ""
        },
        redirectOnUnauthorized: false,
    })

    if ("error" in result) return { error: result.error }

    if ("user" in result && "token" in result) {
        if (await setSessionCookie(result.token) === false) {
            return { error: "Connexion impossible. Réessayez dans quelques instants." }
        }

        redirect("/")
    }
    // on a pas retrouvé nos petits dans la réponse 
    return { error: "Réponse invalide de l'API" }
}

export async function register(_prevState: KasaError, formData: FormData): Promise<never | KasaError> {
    // le champ caché peut être modifié dans le navigateur
    const role = formData.get("role") === "owner" ? "owner" : "client"

    const result = await apiRequest<AuthResponse>("/auth/register", {
        method: "POST",
        body: {
            // le backend attend un seul champ "name", on concaténe
            name: `${formData.get("firstname")?.toString().trim() ?? ""} ${formData.get("lastname")?.toString().trim() ?? ""}`.trim(),
            email: formData.get("email")?.toString().trim() ?? "",
            password: formData.get("password")?.toString() ?? "",
            role,
        },
        redirectOnUnauthorized: false,
    })

    if ("error" in result) return { error: result.error }

    if ("user" in result && "token" in result) {
        if (await setSessionCookie(result.token) === false) {
            return { error: "Compte créé, mais connexion impossible. Connectez-vous." }
        }
        // le propriétaire arrive directement sur l'ajout de logement
        redirect(role === "owner" ? "/add" : "/")
    }
    return { error: "Réponse invalide de l'API" }
}