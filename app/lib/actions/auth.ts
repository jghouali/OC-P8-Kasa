"use server"

import { headers } from "next/headers"
import { kasaLog } from "../log"
import { redirect } from "next/navigation"
import { apiRequest, type AuthResponse, type KasaError, type KasaOk, type PasswordResetRequestResponse } from "../api"
import { setSessionCookie } from "../session"

/**
 * Server Action de connexion (pour useActionState).
 * En cas de succès, pose le cookie de session et redirige vers l'accueil.
 *
 * @param _prevState état précédent du formulaire (non utilisé)
 * @param formData   champs `email` et `password`
 * @returns ne revient pas en cas de succès (redirect), sinon une KasaError à afficher
 */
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

    if ("error" in result) {
        // Ligne lue par fail2ban. Seuls les mauvais identifiants (401) et le blocage
        // (429) comptent : une panne de l'API ne doit pas faire bannir les utilisateurs.
        // X-Real-IP est écrasé par nginx avec l'IP réelle, le client ne peut pas le falsifier.
        if (result.status === 401 || result.status === 429) {
            const ip = (await headers()).get("x-real-ip") ?? "inconnue"
            kasaLog("warn", "AUTH", `echec connexion ip=${ip}`)
        }
        return { error: result.error }
    }

    if ("user" in result && "token" in result) {
        if (await setSessionCookie(result.token) === false) {
            return { error: "Connexion impossible. Réessayez dans quelques instants." }
        }

        redirect("/")
    }
    // on a pas retrouvé nos petits dans la réponse 
    return { error: "Réponse invalide de l'API" }
}

/**
 * Server Action d'inscription (pour useActionState).
 * En cas de succès, pose le cookie de session puis redirige :
 * vers /ajouter pour un propriétaire, vers l'accueil pour un voyageur.
 *
 * @param _prevState état précédent du formulaire (non utilisé)
 * @param formData   champs `firstname`, `lastname`, `email`, `password` et `role` (caché)
 * @returns ne revient pas en cas de succès (redirect), sinon une KasaError à afficher
 */
export async function register(_prevState: KasaError, formData: FormData): Promise<never | KasaError> {
    // le champ caché peut être modifié dans le navigateur
    const role = formData.get("role") === "owner" ? "owner" : "client"

    const result = await apiRequest<AuthResponse>("/auth/register", {
        method: "POST",
        body: {
            firstname: formData.get("firstname")?.toString().trim() ?? "",
            lastname: formData.get("lastname")?.toString().trim() ?? "",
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
        redirect(role === "owner" ? "/ajouter" : "/")
    }
    return { error: "Réponse invalide de l'API" }
}

/**
 * Server Action de demande de lien de réinitialisation (pour useActionState).
 * Répond toujours de la même façon, que l'adresse ait un compte ou non.
 *
 * @param _prevState état précédent du formulaire (non utilisé)
 * @param formData   champ email
 * @returns { ok: true } si la demande est partie, sinon une KasaError à afficher
 */
export async function requestReset(_prevState: KasaOk | KasaError | null, formData: FormData): Promise<KasaOk | KasaError> {
    const email = formData.get("email")?.toString().trim() ?? ""
    if (!email) return { error: "Entrez votre adresse email" }

    // Ligne lue par fail2ban : beaucoup de demandes depuis une même IP = abus probable
    const ip = (await headers()).get("x-real-ip") ?? "inconnue"
    kasaLog("info", "AUTH", `demande reinitialisation ip=${ip}`)

    const result = await apiRequest<PasswordResetRequestResponse>("/auth/request-reset", {
        method: "POST",
        body: { email },
        redirectOnUnauthorized: false,
    })
    if ("error" in result) return { error: result.error }
    return { ok: true }
}

/**
 * Server Action de choix du nouveau mot de passe (pour useActionState).
 * En cas de succès, redirige vers la connexion avec ?reset=1.
 *
 * @param _prevState état précédent du formulaire (non utilisé)
 * @param formData   champs token (caché) et password
 * @returns ne revient pas en cas de succès (redirect), sinon une KasaError à afficher
 */
export async function resetPassword(_prevState: KasaError, formData: FormData): Promise<never | KasaError> {
    const token = formData.get("token")?.toString() ?? ""
    const password = formData.get("password")?.toString() ?? ""
    if (password.length < 6) return { error: "Le mot de passe doit faire au moins 6 caractères" }

    const result = await apiRequest<KasaOk>("/auth/reset-password", {
        method: "POST",
        body: { token, password },
        redirectOnUnauthorized: false,
    })
    if ("error" in result) {
        if (result.status === 400) return { error: "Ce lien n'est plus valable. Demandez-en un nouveau." }
        return { error: result.error }
    }
    redirect("/login?reset=1")
}