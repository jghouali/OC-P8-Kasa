"use server"

import { refresh } from "next/cache"
import { apiRequest, KasaError, KasaOk } from "../api"

type SentMessage = { id: number, content: string, created_at: string }

const MAX_LENGTH = 2000

function checkContent(content: string): KasaError | null {
    const text = content.trim()
    if (text === "") return { error: "Le message est vide" }
    if (text.length > MAX_LENGTH) return { error: `${MAX_LENGTH} caractères maximum` }
    return null
}

/** Envoie un message à l'utilisateur userId (le premier message "crée" la conversation). */
export async function sendMessage(userId: number, content: string): Promise<KasaOk | KasaError> {
    const invalid = checkContent(content)
    if (invalid) return invalid

    const result = await apiRequest<SentMessage>(`/api/conversations/${userId}/messages`, {
        method: "POST",
        body: { content: content.trim() },
    })
    if ("error" in result) return { error: result.error }

    refresh()   // met à jour le fil et la liste des conversations
    return { ok: true }
}

/** Marque comme lus les messages reçus de l'utilisateur userId. */
export async function markConversationAsRead(userId: number): Promise<KasaOk | KasaError> {
    const result = await apiRequest<KasaOk>(`/api/conversations/${userId}/read`, { method: "POST" })
    if ("error" in result) return { error: result.error }

    refresh()   // met à jour les points "non lu" de la liste
    return { ok: true }
}