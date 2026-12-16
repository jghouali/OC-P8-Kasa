import Avatar from "@components/Avatar";
import BackButton from "@components/BackButton";
import { formatDay, formatTime, fullName, getConversation } from "@lib/messages";
import { getSessionUser } from "@lib/session";
import { notFound } from "next/navigation";
import { Fragment, Suspense } from "react";
import ConversationList, { ConversationListSkeleton } from "../ConversationList";
import MarkAsRead from "../MarkAsRead";
import MessageForm from "../MessageForm";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Conversation", robots: { index: false, follow: false } }

/**
 * Partie dynamique : les messages avec un interlocuteur, groupés par jour, et le champ d'envoi.
 * Interlocuteur introuvable ou soi-même : page 404.
 *
 * @param params paramètres de l'URL ([id] = l'id de l'interlocuteur)
 */
async function Conversation({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const myInfo = await getSessionUser()
    if (myInfo === null) throw new Error("Impossible de récupérer la session")

    const conversation = await getConversation(id)
    if ("error" in conversation) {
        // 404 : utilisateur inexistant ou à qui on n'a pas le droit d'écrire ; 400 : soi-même
        if (conversation.status === 404 || conversation.status === 400) notFound()
        throw new Error(`Impossible de charger la conversation : ${conversation.error}`)
    }

    // messages groupés par jour, dans l'ordre : [["18 décembre 2026", [...]], ...]
    const groupedMessages = [...Map.groupBy(conversation.messages, (message) => formatDay(message.created_at))]

    const otherName = fullName(conversation.with_user)
    const hasUnread = conversation.messages.some((m) => !m.is_mine && m.read_at === null)

    return (<>
        {hasUnread && <MarkAsRead userId={conversation.with_user.id} />}

        {conversation.messages.length === 0 && (
            <div className="flex flex-1 items-center justify-center p-10 bg-kasa-light-orange">
                <p className="text-[14px] text-kasa-gris-dark text-center">{`Écrivez votre premier message à ${otherName}.`}</p>
            </div>
        )}

        {conversation.messages.length > 0 && <div className="flex flex-col-reverse flex-1 min-h-0 overflow-y-auto bg-kasa-light-orange focus-visible:-outline-offset-2">
            <ol aria-label={`Messages avec ${otherName}`} className="flex flex-col gap-6 p-4 lg:p-8">
                {groupedMessages.map(([day, messages], groupIndex) => (
                    <Fragment key={day}>
                        {groupIndex > 0 && (
                            <li aria-hidden className="flex items-center gap-3 text-[10px] text-kasa-gris-dark before:h-px before:flex-1 before:bg-kasa-gris-dark/40 after:h-px after:flex-1 after:bg-kasa-gris-dark/40">
                                {day}
                            </li>
                        )}
                        {messages.map((message) => (
                            <li key={message.id} className={`flex gap-2 ${message.is_mine ? "flex-row-reverse" : ""}`}>
                                <Avatar picture={message.is_mine ? myInfo.picture : conversation.with_user.picture} name={message.is_mine ? `Avatar de ${myInfo.firstname} ${myInfo.lastname}` : `Avatar de ${otherName}`} size={28} />
                                <div className={`flex flex-col gap-2 max-w-[80%] lg:max-w-[60%] ${message.is_mine ? "items-end" : "items-start"}`}>
                                    <p className="text-[11px] text-kasa-gris-dark">
                                        {message.is_mine ? "Vous" : otherName} • <time dateTime={message.created_at}>{formatTime(message.created_at)}</time>
                                    </p>
                                    <p className={`p-3 rounded-[20px] text-[12px] lg:text-[13px] ${message.is_mine
                                        ? "bg-kasa-main-red text-white rounded-tr-none"
                                        : "bg-white text-kasa-noir shadow-sm rounded-tl-none"}`}>
                                        {message.content}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </Fragment>
                ))}
            </ol>
        </div>}

        <MessageForm userId={conversation.with_user.id} />
    </>)
}

/**
 * Page d'une conversation : liste des conversations à gauche (grand écran), messages à droite.
 *
 * @param params paramètres de l'URL ([id] = l'id de l'interlocuteur)
 */
export default function ConversationPage({ params }: PageProps<"/messages/[id]">) {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 w-full lg:h-dvh pt-2.5 lg:pt-0 pb-12 lg:pb-0 px-4 lg:px-0 lg:bg-white lg:rounded-[10px] lg:shadow-sm">
            <aside aria-label="Conversations" className="hidden lg:flex flex-col min-h-0 border-r border-kasa-gris-light overflow-y-auto">
                <div className="flex flex-col gap-4 p-3">
                    <BackButton label="Retour" to="/" />
                    <h1 className="text-[24px] lg:text-[32px] font-medium text-kasa-noir px-1">Messages</h1>
                    <Suspense fallback={<ConversationListSkeleton />}>
                        <ConversationList params={params} />
                    </Suspense>
                </div>
            </aside>
            <section className="flex flex-col min-h-0 col-span-2">
                <div className="flex flex-col flex-1 min-h-0 max-lg:h-[calc(100dvh-9rem)]">
                    <div className="lg:hidden px-1 pb-4">
                        <BackButton label="Retour" to="/messages" />
                    </div>
                    <Suspense fallback={<div className="flex flex-1 items-center justify-center p-10 text-[14px] text-kasa-gris-dark">Chargement de la conversation...</div>}>
                        <Conversation params={params} />
                    </Suspense>
                </div>
            </section>
        </div>
    )
}