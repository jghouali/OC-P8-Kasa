import "server-only";

import { redirect, unstable_rethrow } from "next/navigation";
import { HTTP_METHOD } from "next/dist/server/web/http";
import { getToken } from "./session";
import { ListPropertiesElement, PropertyDetail } from "./properties";
import { technicalError } from "./log";

export const API_URL = process.env.API_URL ?? "http://localhost:3001";

// Réponse spécifique
export type AuthUser = {
    user: {
        id: number,
        name: string,
        email: string,
        picture: string,
        role: string
    }
}

export type AuthResponse = {
    token: string,
} & AuthUser

export type PasswordResetRequestResponse = {
    message: string,
    token: string
} & KasaOk

export type ResetRequest = {
    token: string,
    password: string
}

export type UploadPurpose = "property-cover" | "property-picture" | "user-picture" | "other"

export type UploadResponse = {
    url: string,
    filename: string,
    size: number,
    mimetype: string,
    purpose: string,
    property_id: string,
    instructions: string,
}

export type PropertyFormField = "title" | "description" | "zipcode" | "location" | "cover" | "pictures" | "host-firstname" | "host-lastname" | "host-picture" | "equipments" | "tags" | "custom-tags"
export type PropertyFieldErrors = Partial<Record<PropertyFormField, string | string[]>>

// Réponse standard
export type KasaError = {
    error: string,
    status?: number
    fieldErrors?: PropertyFieldErrors
}

export type KasaOk = {
    ok: boolean
}

/** Réponse normalisée de l'API : toujours la même forme, succès ou erreur. */
export type ApiResult<T extends AuthResponse | Array<ListPropertiesElement> | PropertyDetail | KasaOk> = T | KasaError

type ApiRequestOptions = {
    method?: HTTP_METHOD;
    /** envoyé en JSON */
    body?: unknown;
    /**
     * true  -> sans token -> /login, token refusé (401) -> /logout.
     * false -> aucune redirection, le 401 est renvoyé tel quel :
     *   - connexion / inscription (un mauvais mot de passe répond 401)
     */
    redirectOnUnauthorized?: boolean;
};

/**
 * Point d'accès à l'API.
 *
 * redirectOnUnauthorized: true -> sans token -> /login, token refusé (401) -> /logout.
 * redirectOnUnauthorized: false -> aucune redirection, le 401 est renvoyé tel quel :
 *   - connexion / inscription (un mauvais mot de passe répond 401)
 *   - Route Handlers appelés par fetch (ils répondent en JSON)
 *
 * @param path  chemin de l'API, ex. "/projects/12/tasks"
 * @example
 * const response = await apiRequest("/projects", { method: "POST", body: { name } });
 */
export async function apiRequest<T extends AuthResponse | Array<ListPropertiesElement> | PropertyDetail | KasaOk>(path: string, { method = "GET", body, redirectOnUnauthorized = true }: ApiRequestOptions = {}): Promise<ApiResult<T>> {
    const token = await getToken();
    if (!token && redirectOnUnauthorized) redirect("/login");

    const headers = new Headers({ accept: "application/json" });
    if (body !== undefined) headers.set("Content-Type", "application/json");
    headers.set("Authorization", `Bearer ${token}`);

    let response: Response;
    try {
        response = await fetch(`${API_URL}${path}`, {
            method,
            headers,
            body: body === undefined ? undefined : JSON.stringify(body),
        });
    } catch (e) {
        // erreurs internes de Next (prérendu interrompu, redirect...) : on les lui rend
        unstable_rethrow(e)
        // l'API ne répond pas du tout (serveur éteint, réseau coupé...)
        console.error(`[API] ${method} ${API_URL}${path} injoignable`, e);
        return { error: "Le serveur est injoignable. Réessayez dans quelques instants.", status: 503 };
    }

    return await dispatchApiResponse(response, redirectOnUnauthorized);
}

export async function apiUpload(file: File, purpose: UploadPurpose, propertyId?: string): Promise<UploadResponse | KasaError> {
    const token = await getToken();
    if (!token) redirect("/login")

    // avec FormData() on a un multipart/form-data ajouté à notre requete POST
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
        // erreurs internes de Next (prérendu interrompu, redirect...) : on les lui rend
        unstable_rethrow(e)
        // l'API ne répond pas du tout (serveur éteint, réseau coupé...)
        console.error(`[API] POST ${API_URL}/api/uploads/image injoignable`, e);
        return { error: "Le serveur est injoignable. Réessayez dans quelques instants.", status: 503 };
    }

    const data = await dispatchApiResponse<UploadResponse>(response, true);

    // le backend nous renvoit le path, on y ajoute l'URL de base
    if ("url" in data) {
        return { ...data, url: `${API_URL}${data.url}` } as UploadResponse
    }
    return data
}

async function dispatchApiResponse<T extends UploadResponse | ApiResult<any>>(response: Response, redirectOnUnauthorized = true): Promise<T | KasaError> {
    // HTTP 401 Unauthorized : token refusé par le backend -> déconnexion
    if (response.status === 401 && redirectOnUnauthorized) redirect("/logout");
    // DELETE /api/properties/:id renvoit (HTTP 204 No Content) : succès sans données
    if (response.status === 204) return { ok: true } as T;

    /* Récupération des datas */

    // Récupération du corps de la réponse en texte et en objet
    const responseBodyInText = await response.clone().text()
    const responseBodySerialized: unknown = await response.json().catch(() => null)

    /* Si erreurs */
    const apiError: KasaError | null = (
        typeof responseBodySerialized === "object"
        && responseBodySerialized !== null
        && "error" in responseBodySerialized
        && typeof responseBodySerialized.error === "string"
    ) ? { error: responseBodySerialized.error, status: response.status } : null

    /* HTTP 5xx : Erreurs serveur : jamais affichées telles quelles */
    if (response.status >= 500) return technicalError("API", response, responseBodyInText)

    /* HTTP 4xx : Erreurs client : si on a un message d'erreur */
    if (!response.ok) {
        return apiError ?? technicalError("API", response, responseBodyInText)
    }

    /* Si OK */
    const apiResponse: T | null = (
        typeof responseBodySerialized === "object"
        && responseBodySerialized !== null
        && !("error" in responseBodySerialized)
    ) ? responseBodySerialized as T : null
    return apiResponse ?? technicalError("API", response, responseBodyInText)
}