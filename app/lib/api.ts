import "server-only";

import { redirect, unstable_rethrow } from "next/navigation";
import { getToken } from "./session";
import { technicalError } from "./log";

type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE"

/** URL de base de l'API (variable d'environnement API_URL, sinon http://localhost:3001). */
export const API_URL = process.env.API_URL ?? "http://localhost:3001";

/** Utilisateur connecté, tel que renvoyé par l'API d'authentification. */
export type AuthUser = {
    user: {
        id: number,
        name: string,
        email: string,
        picture: string,
        role: string
    }
}

/** Réponse de connexion / inscription : le JWT et l'utilisateur. */
export type AuthResponse = {
    token: string,
} & AuthUser

/** Réponse à une demande de réinitialisation du mot de passe. */
export type PasswordResetRequestResponse = {
    message: string,
    token: string
} & KasaOk

/** Corps envoyé pour réinitialiser le mot de passe. */
export type ResetRequest = {
    token: string,
    password: string
}

/** Usage d'une image envoyée, transmis au backend avec le fichier. */
export type UploadPurpose = "property-cover" | "property-picture" | "user-picture" | "other"

/** Réponse de POST /api/uploads/image. `url` est un chemin, que apiUpload transforme en URL complète. */
export type UploadResponse = {
    url: string,
    filename: string,
    size: number,
    mimetype: string,
    purpose: string,
    property_id: string,
    instructions: string,
}

/** Noms des champs du formulaire d'ajout de propriété (attributs `name`). */
export type PropertyFormField = "title" | "description" | "zipcode" | "price_per_night" | "location" | "cover" | "pictures" | "host-firstname" | "host-lastname" | "host-picture" | "equipments" | "tags" | "custom-tags"

/** Erreurs par champ du formulaire de propriété : un message ou une liste de messages. */
export type PropertyFieldErrors = Partial<Record<PropertyFormField, string | string[]>>

/**
 * Erreur normalisée de l'API ou de l'application.
 * @property error       message que l'utilisateur peut lire
 * @property status      code HTTP, s'il existe
 * @property fieldErrors erreurs par champ de formulaire
 */
export type KasaError = {
    error: string,
    status?: number
    fieldErrors?: PropertyFieldErrors
}

/** Succès sans données (ex. HTTP 204). */
export type KasaOk = {
    ok: boolean
}

/**
 * Résultat d'un appel à l'API : la réponse attendue, ou une KasaError (à tester avec "error" in result).
 * @template T forme de la réponse en cas de succès
 */
export type ApiResult<T extends object> = T | KasaError

/** Options de apiRequest. */
type ApiRequestOptions = {
    method?: HttpMethod;
    /** corps de la requête, envoyé en JSON */
    body?: unknown;
    /**
     * true (défaut) : sans token -> /login, token refusé (401) -> /logout.
     * false : aucune redirection, le 401 est renvoyé comme une KasaError. Pour :
     *   - la connexion et l'inscription (un mauvais mot de passe répond 401)
     *   - les lectures publiques (logements, profils), qui doivent marcher sans session
     */
    redirectOnUnauthorized?: boolean;
};

/**
 * Appelle l'API Kasa avec le token de session, s'il existe.
 *
 * @template T forme de la réponse attendue en cas de succès
 * @param path    chemin de l'API, ex. "/api/properties/12"
 * @param options méthode HTTP (GET par défaut), corps JSON et redirectOnUnauthorized (voir ApiRequestOptions)
 * @returns la réponse typée en T, ou une KasaError
 * @example
 * const property = await apiRequest<PropertyDetail>("/api/properties", { method: "POST", body });
 */
export async function apiRequest<T extends object>(path: string, { method = "GET", body, redirectOnUnauthorized = true }: ApiRequestOptions = {}): Promise<ApiResult<T>> {
    const token = await getToken();
    if (!token && redirectOnUnauthorized) redirect("/login");

    const headers = new Headers({ accept: "application/json" });
    if (body !== undefined) headers.set("Content-Type", "application/json");
    if (token) headers.set("Authorization", `Bearer ${token}`);

    let response: Response;
    try {
        response = await fetch(`${API_URL}${path}`, {
            method,
            headers,
            body: body === undefined ? undefined : JSON.stringify(body),
        });
    } catch (e) {
        // erreurs internes de Next (prérendu interrompu...) : on les lui rend
        unstable_rethrow(e)
        // l'API ne répond pas du tout (serveur éteint, réseau coupé...)
        console.error(`[API] ${method} ${API_URL}${path} injoignable`, e);
        return { error: "Le serveur est injoignable. Réessayez dans quelques instants.", status: 503 };
    }

    return await dispatchApiResponse(response, redirectOnUnauthorized);
}

/**
 * Envoie une image au backend (multipart/form-data) et renvoie son URL complète.
 * Sans token : redirection vers /login. Token refusé (401) : redirection vers /logout.
 *
 * @param file       fichier à envoyer
 * @param purpose    usage de l'image (couverture, photo, avatar...)
 * @param propertyId id de la propriété à laquelle rattacher l'image (facultatif)
 * @returns les infos de l'upload, avec `url` préfixée par API_URL, ou une KasaError
 * @example
 * const res = await apiUpload(file, "property-cover");
 * if ("url" in res) console.log(res.url);
 */
export async function apiUpload(file: File, purpose: UploadPurpose, propertyId?: string): Promise<UploadResponse | KasaError> {
    const token = await getToken();
    if (!token) redirect("/login")

    // corps FormData : fetch l'envoie en multipart/form-data et pose lui-même le Content-Type (avec la boundary)
    const body = new FormData()
    body.append("file", file)
    body.append("purpose", purpose)
    if (propertyId) body.append("property_id", propertyId)

    let response: Response
    try {
        response = await fetch(`${API_URL}/api/uploads/image`, {
            method: "POST",
            headers: { accept: "application/json", Authorization: `Bearer ${token}` },
            body,
        })
    } catch (e) {
        // erreurs internes de Next (prérendu interrompu...) : on les lui rend
        unstable_rethrow(e)
        // l'API ne répond pas du tout (serveur éteint, réseau coupé...)
        console.error(`[API] POST ${API_URL}/api/uploads/image injoignable`, e);
        return { error: "Le serveur est injoignable. Réessayez dans quelques instants.", status: 503 };
    }

    const data = await dispatchApiResponse<UploadResponse>(response, true);

    // le backend renvoie un chemin, on y ajoute l'URL de base
    if ("url" in data) {
        return { ...data, url: `${API_URL}${data.url}` } as UploadResponse
    }
    return data
}

/**
 * Transforme une Response fetch en ApiResult.
 * - 401 (si redirectOnUnauthorized) : redirection vers /logout
 * - 204 : { ok: true }
 * - 5xx : erreur technique générique (le détail va dans les logs, pas à l'écran)
 * - 4xx : le message `error` de l'API s'il existe, sinon erreur technique
 * - 2xx : le corps JSON typé en T
 *
 * @param response               réponse brute de fetch
 * @param redirectOnUnauthorized redirige vers /logout sur un 401 (true par défaut)
 */
async function dispatchApiResponse<T extends object>(response: Response, redirectOnUnauthorized = true): Promise<T | KasaError> {
    // HTTP 401 Unauthorized : token refusé par le backend -> déconnexion
    if (response.status === 401 && redirectOnUnauthorized) redirect("/logout");
    // DELETE /api/properties/:id renvoie (HTTP 204 No Content) : succès sans données
    if (response.status === 204) return { ok: true } as T;

    // Récupération du corps de la réponse en texte et en objet
    const responseBodyInText = await response.clone().text()
    const responseBodyObject: unknown = await response.json().catch(() => null)

    const apiError: KasaError | null = (
        typeof responseBodyObject === "object"
        && responseBodyObject !== null
        && "error" in responseBodyObject
        && typeof responseBodyObject.error === "string"
    ) ? { error: responseBodyObject.error, status: response.status } : null

    /* HTTP 5xx : Erreurs serveur : jamais affichées telles quelles */
    if (response.status >= 500) return technicalError("API", response, responseBodyInText)

    /* HTTP 4xx : Erreurs client : si on a un message d'erreur */
    if (!response.ok) {
        return apiError ?? technicalError("API", response, responseBodyInText)
    }

    const apiResponse: T | null = (
        typeof responseBodyObject === "object"
        && responseBodyObject !== null
        && !("error" in responseBodyObject)
    ) ? responseBodyObject as T : null
    return apiResponse ?? technicalError("API", response, responseBodyInText)
}