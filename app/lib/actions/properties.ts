"use server"

import { refresh } from "next/cache";
import { API_URL, apiRequest, KasaError, KasaOk } from "../api";
import { getSessionUser } from "../session";
import { PropertyToCreate, PropertyDetail } from "../properties";

export async function addPropertyToFavorite(id: string): Promise<KasaOk | KasaError> {
    const result = await apiRequest<KasaOk>(`/api/properties/${id}/favorite`, { method: "POST" })

    if ("error" in result) return { error: result.error }

    if ("ok" in result) {
        refresh()
        return {
            ok: true
        }
    }
    return { error: "Réponse invalide de l'API" }
}

export async function removePropertyFromFavorite(id: string): Promise<KasaOk | KasaError> {
    const result = await apiRequest<KasaOk>(`/api/properties/${id}/favorite`, { method: "DELETE" })

    if ("error" in result) return { error: result.error }

    if ("ok" in result) {
        refresh()
        return {
            ok: true
        }
    }
    return { error: "Réponse invalide de l'API" }
}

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

    const body = propertyData.host?.firstname && propertyData.host?.lastname
        ? { ...propertyData, host_id: undefined }
        : { ...propertyData, host: undefined, host_id: user.id }

    const result = await apiRequest<PropertyDetail>("/api/properties", { method: "POST", body })
    if ("error" in result) return { error: result.error }

    refresh()
    return result
}

export async function updateProperty(propertyId: string, propertyData: Partial<PropertyToCreate>): Promise<PropertyDetail | KasaError> {
    const result = await apiRequest<PropertyDetail>(`/api/properties/${propertyId}`, { method: "PATCH", body: propertyData })

    if ("error" in result) { return { error: result.error } }
    return result
}