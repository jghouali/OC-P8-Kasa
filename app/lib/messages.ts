import "server-only"

import { apiRequest, KasaError } from "./api"

export type Interlocutor = {
    id: number,
    firstname: string,
    lastname: string,
    picture: string | null,
}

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

export type ConversationDetail = {
    with_user: Interlocutor,
    messages: Message[],   // vide si aucun échange pour l'instant
}

/** Conversations de l'utilisateur connecté, la plus récente en premier. */
export async function getConversations(): Promise<ConversationSummary[] | KasaError> {
    return apiRequest<ConversationSummary[]>("/api/conversations")
}

/** Les messages échangés avec l'utilisateur userId (du plus ancien au plus récent). */
export async function getConversation(userId: string): Promise<ConversationDetail | KasaError> {
    return apiRequest<ConversationDetail>(`/api/conversations/${encodeURIComponent(userId)}/messages`)
}

const timeFormat = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" })
const dayFormat = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "long", year: "numeric" })
const shortDayFormat = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit" })

/** "11:04" */
export const formatTime = (iso: string) => timeFormat.format(new Date(iso))

/** "03 septembre 2025" */
export const formatDay = (iso: string) => dayFormat.format(new Date(iso))

/** Heure si c'est aujourd'hui, sinon "03/09" (liste des conversations). */
export function formatListDate(iso: string): string {
    const date = new Date(iso)
    return date.toDateString() === new Date().toDateString() ? timeFormat.format(date) : shortDayFormat.format(date)
}

export const fullName = (user: Interlocutor) => `${user.firstname} ${user.lastname}`