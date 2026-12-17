"use server"

import { headers } from "next/headers"
import { kasaLog } from "../log"
import { redirect } from "next/navigation"
import { apiRequest, type AuthResponse, type KasaError } from "../api"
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