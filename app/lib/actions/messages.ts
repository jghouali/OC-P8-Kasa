"use server"

import { refresh } from "next/cache"
import { apiRequest, KasaError, KasaOk } from "../api"

/** Message renvoyé par l'API après l'envoi. */
type SentMessage = { id: number, content: string, created_at: string }

/** Longueur maximale d'un message, en caractères. */
const MAX_LENGTH = 2000

/**
 * Envoie un message à l'utilisateur userId (le premier message "crée" la conversation).
 *
 * @param userId  id du destinataire
 * @param content texte du message (2000 caractères maximum)
 * @returns KasaOk si le message est parti, sinon une KasaError
 */
export async function sendMessage(userId: number, content: string): Promise<KasaOk | KasaError> {
    if (!Number.isInteger(userId) || userId <= 0) return { error: "Interlocuteur invalide" }

    const text = content.trim()
    if (text === "") return { error: "Le message est vide" }
    if (text.length > MAX_LENGTH) return { error: `${MAX_LENGTH} caractères maximum` }

    const result = await apiRequest<SentMessage>(`/api/conversations/${userId}/messages`, {
        method: "POST",
        body: { content: text },
    })
    if ("error" in result) return { error: result.error }

    refresh()   // met à jour le fil et la liste des conversations
    return { ok: true }
}

/**
 * Marque comme lus les messages reçus de l'utilisateur userId.
 *
 * @param userId id de l'interlocuteur
 * @returns KasaOk si c'est fait, sinon une KasaError
 */
export async function markConversationAsRead(userId: number): Promise<KasaOk | KasaError> {
    if (!Number.isInteger(userId) || userId <= 0) return { error: "Interlocuteur invalide" }
    const result = await apiRequest<KasaOk>(`/api/conversations/${userId}/read`, { method: "POST" })
    if ("error" in result) return { error: result.error }

    refresh()   // met à jour les points "non lu" de la liste
    return { ok: true }
}