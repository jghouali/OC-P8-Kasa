"use server"

import { refresh } from "next/cache";
import { API_URL, apiRequest, KasaError, KasaOk } from "../api";
import { getSessionUser } from "../session";
import { getFavoriteProperties, PropertyToCreate, PropertyDetail } from "../properties";
import { type StoredFavorites } from "@components/FavoriteButton";

/**
 * Ajoute un logement aux favoris de l'utilisateur connecté.
 *
 * @param id id du logement
 * @returns KasaOk si c'est fait, sinon une KasaError
 */
export async function addPropertyToFavorite(id: string): Promise<KasaOk | KasaError> {
    const result = await apiRequest<KasaOk>(`/api/properties/${encodeURIComponent(id)}/favorite`, { method: "POST" })

    if ("error" in result) return { error: result.error }

    if ("ok" in result) return { ok: true }
    return { error: "Réponse invalide de l'API" }
}

/**
 * Retire un logement des favoris de l'utilisateur connecté.
 *
 * @param id id du logement
 * @returns KasaOk si c'est fait, sinon une KasaError
 */
export async function removePropertyFromFavorite(id: string): Promise<KasaOk | KasaError> {
    const result = await apiRequest<KasaOk>(`/api/properties/${encodeURIComponent(id)}/favorite`, { method: "DELETE" })

    if ("error" in result) return { error: result.error }

    if ("ok" in result) return { ok: true }
    return { error: "Réponse invalide de l'API" }
}

/**
 * Synchronise les favoris du navigateur avec le compte connecté.
 * - Favoris de visiteur (owner null) : les ids sont ajoutés au compte (doublons ignorés par le backend).
 * - Copie d'un compte (owner non null) : rien n'est envoyé, elle sera remplacée par la liste du compte.
 * Dans les deux cas, renvoie la liste du compte, qui fait foi.
 *
 * @param favoriteStore favoris du localStorage ; ils viennent du navigateur et sont donc vérifiés ici
 * @returns les ids des favoris du compte (le plus récent d'abord), null sans session, ou une KasaError
 */
export async function syncFavorites(favoriteStore: StoredFavorites): Promise<string[] | null | KasaError> {
    // sans session, il n'y a pas de compte à synchroniser
    const user = await getSessionUser()
    if (user == null) return null

    // favoris de visiteur : on les ajoute au compte
    if (favoriteStore?.owner == null) {
        // ids venus du navigateur : seulement le format du backend (8 caractères hexadécimaux), sans doublon
        const ids = Array.isArray(favoriteStore?.ids)
            ? [...new Set(favoriteStore.ids.filter((id) => typeof id === "string" && /^[0-9A-F]{8}$/i.test(id)))]
            : []

        const result = await apiRequest<KasaOk>(`/api/users/${encodeURIComponent(user.id)}/favorites`, { method: "PATCH", body: { propertiesIds: ids } })

        if ("error" in result) return { error: result.error }
    }

    const favorites = await getFavoriteProperties(user.id)
    if ("error" in favorites) return favorites
    return favorites.map((property) => property.id)
}

/**
 * Crée un logement. Vérifie côté serveur le titre, les images et leur provenance
 * (elles doivent venir des uploads de l'API).
 * Sans hôte complet (prénom et nom), l'utilisateur connecté devient l'hôte.
 *
 * @param propertyData données du logement, avec les URL des images déjà envoyées
 * @returns le logement créé, ou une KasaError
 */
export async function addProperty(propertyData: Partial<PropertyToCreate>): Promise<PropertyDetail | KasaError> {
    const user = await getSessionUser()
    if (!user) return { error: "Vous devez être connecté pour ajouter un logement" }

    if (!propertyData.title || propertyData.title.trim().length < 3) {
        return { error: "Le titre doit contenir au moins 3 caractères" }
    }
    if (!propertyData.cover) return { error: "L'image de couverture est obligatoire" }
    if (!propertyData.pictures?.length) return { error: "Ajoutez au moins une image du logement" }

    const fromUploads = (url: string) => url.startsWith(`${API_URL}/uploads/`) || url.startsWith("/uploads/")
    if (![propertyData.cover, ...propertyData.pictures].every(fromUploads)) {
        return { error: "Images invalides" }
    }

    if (!Number.isFinite(propertyData.price_per_night) || propertyData.price_per_night! <= 0) {
        return { error: "Le prix par nuit doit être un nombre positif" }
    }

    // Seuls les champs prévus partent à l'API
    const fields = {
        title: propertyData.title,
        description: propertyData.description,
        cover: propertyData.cover,
        location: propertyData.location,
        price_per_night: propertyData.price_per_night,
        pictures: propertyData.pictures,
        equipments: propertyData.equipments,
        tags: propertyData.tags,
    }

    // Si un prénom et un nom sont fourni pour l'hôte, on transmet. Sinon, l'utilisateur connecté devient l'hôte
    const host = propertyData.host
    const body = host?.firstname && host?.lastname
        ? { ...fields, host: { firstname: host.firstname, lastname: host.lastname, picture: host.picture } }
        : { ...fields, host_id: user.id }

    const result = await apiRequest<PropertyDetail>("/api/properties", { method: "POST", body })
    if ("error" in result) return { error: result.error }

    refresh()
    return result
}

/**
 * Modifie un logement (PATCH : seuls les champs fournis changent).
 *
 * @param propertyId   id du logement
 * @param propertyData champs à modifier
 * @returns le logement modifié, ou une KasaError
 */
export async function updateProperty(propertyId: string, propertyData: Partial<PropertyToCreate>): Promise<PropertyDetail | KasaError> {
    const result = await apiRequest<PropertyDetail>(`/api/properties/${encodeURIComponent(propertyId)}`, { method: "PATCH", body: propertyData })

    if ("error" in result) { return { error: result.error } }
    return result
}