"use server"

import { refresh } from "next/cache";
import { apiRequest, KasaError, KasaOk } from "../api";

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
