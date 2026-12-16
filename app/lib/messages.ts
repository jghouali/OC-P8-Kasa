import "server-only"

import { apiRequest, KasaError } from "./api"

/** L'autre participant d'une conversation. */
export type Interlocutor = {
    id: number,
    firstname: string,
    lastname: string,
    picture: string | null,
}

/**
 * Un message d'une conversation.
 * @property created_at date d'envoi, ISO UTC
 * @property read_at    date de lecture, ou null si pas encore lu
 * @property is_mine    true si l'utilisateur connecté l'a envoyé
 */
export type Message = {
    id: number,
    sender_id: number,
    recipient_id: number,
    content: string,
    created_at: string,   // ISO UTC
    read_at: string | null,
    is_mine: boolean,
}

/** Une conversation = les messages échangés avec un autre utilisateur. */
export type ConversationSummary = {
    with_user: Interlocutor,
    last_message: { content: string, created_at: string, is_mine: boolean },
    unread_count: number,
}

/** Une conversation complète : l'interlocuteur et tous les messages (vide si aucun échange). */
export type ConversationDetail = {
    with_user: Interlocutor,
    messages: Message[],   // vide si aucun échange pour l'instant
}

/** Conversations de l'utilisateur connecté, la plus récente en premier. */
export async function getConversations(): Promise<ConversationSummary[] | KasaError> {
    return apiRequest<ConversationSummary[]>("/api/conversations")
}

/**
 * Les messages échangés avec l'utilisateur userId (du plus ancien au plus récent).
 *
 * @param userId id de l'interlocuteur (paramètre de l'URL)
 * @returns la conversation, ou une KasaError (404 si l'utilisateur n'existe pas, 400 si c'est soi-même)
 */
export async function getConversation(userId: string): Promise<ConversationDetail | KasaError> {
    return apiRequest<ConversationDetail>(`/api/conversations/${encodeURIComponent(userId)}/messages`)
}

const timeFormat = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" })
const dayFormat = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "long", year: "numeric" })
const shortDayFormat = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit" })

/**
 * Heure d'une date ISO, ex. "11:04".
 * @param iso date au format ISO
 */
export const formatTime = (iso: string) => timeFormat.format(new Date(iso))

/**
 * Jour d'une date ISO, ex. "03 septembre 2025".
 * @param iso date au format ISO
 */
export const formatDay = (iso: string) => dayFormat.format(new Date(iso))

/**
 * Heure si c'est aujourd'hui, sinon "03/09" (liste des conversations).
 * @param iso date au format ISO
 */
export function formatListDate(iso: string): string {
    const date = new Date(iso)
    return date.toDateString() === new Date().toDateString() ? timeFormat.format(date) : shortDayFormat.format(date)
}

/**
 * Prénom et nom d'un interlocuteur, ex. "John Doe".
 * @param user interlocuteur
 */
export const fullName = (user: Interlocutor) => `${user.firstname} ${user.lastname}`