import Avatar from "@components/Avatar";
import BackButton from "@components/BackButton";
import Icon from "@components/Icon";
import { formatDay, formatTime, fullName, getConversation, Message } from "@lib/messages";
import { getSessionUser } from "@lib/session";
import { getUserProfile } from "@lib/users";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment, Suspense } from "react";
import ConversationList, { ConversationListSkeleton } from "../ConversationList";
import MarkAsRead from "../MarkAsRead";
import MessageForm from "../MessageForm";

/** [id] = l'id de l'interlocuteur */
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

    const groupedMessages: { day: string, messages: Message[] }[] = []
    for (const message of conversation.messages) {
        const day = formatDay(message.created_at)
        const tmp = groupedMessages.at(-1)
        if (tmp && tmp.day === day) tmp.messages.push(message)
        else groupedMessages.push({ day, messages: [message] })
    }

    const otherName = fullName(conversation.with_user)
    const hasUnread = conversation.messages.some((m) => !m.is_mine && m.read_at === null)

    return (
        <>
            {hasUnread && <MarkAsRead userId={conversation.with_user.id} />}

            {conversation.messages.length === 0 && (
                <div className="flex flex-1 items-center justify-center p-10 bg-kasa-light-orange">
                    <p className="text-[14px] text-kasa-gris-dark text-center">{`Écrivez votre premier message à ${otherName}.`}</p>
                </div>
            )}

            {conversation.messages.length > 0 && <div className="flex flex-col-reverse flex-1 min-h-0 overflow-y-auto bg-kasa-light-orange">
                <ol aria-label={`Messages avec ${otherName}`} className="flex flex-col gap-6 p-4 lg:p-8">
                    {groupedMessages.map(({ day, messages }, groupIndex) => (
                        <Fragment key={day}>
                            {groupIndex > 0 && (
                                <li aria-hidden className="flex items-center gap-3 text-[10px] text-kasa-gris-dark">
                                    <span className="h-px flex-1 bg-kasa-gris-dark/40" />
                                    {day}
                                    <span className="h-px flex-1 bg-kasa-gris-dark/40" />
                                </li>
                            )}
                            {messages.map((message) => (
                                <li key={message.id} className={`flex gap-2 ${message.is_mine ? "flex-row-reverse" : ""}`}>
                                    <Avatar picture={message.is_mine ? myInfo.picture : conversation.with_user.picture} name={message.is_mine ? "Vous" : otherName} size={28} />
                                    <div className={`flex flex-col gap-2 max-w-[80%] lg:max-w-[60%] ${message.is_mine ? "items-end" : "items-start"}`}>
                                        <p className="text-[10px] text-kasa-gris-dark">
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
        </>
    )
}

export default async function ConversationPage({ params }: PageProps<"/messages/[id]">) {
    const { id } = await params
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 lg:grid-rows-1 w-full lg:h-dvh pt-2.5 lg:pt-0 pb-12 lg:pb-0 px-4 lg:px-0 lg:bg-white lg:rounded-[10px] lg:shadow-sm">
            <aside aria-label="Conversations" className="hidden lg:flex flex-col min-h-0 lg:border-r lg:border-kasa-gris-light lg:overflow-y-auto col-span-1">
                <div className="flex flex-col gap-6 lg:gap-4 lg:p-3">
                    <BackButton label="Retour" to="/messages" />
                    <h1 className="text-[24px] lg:text-[32px] font-medium text-kasa-noir px-1">Messages</h1>
                    <Suspense fallback={<ConversationListSkeleton />}>
                        <ConversationList pageId={id} />
                    </Suspense>
                </div>
            </aside>
            <section className="flex flex-col min-h-0 col-span-2">
                <div className="flex flex-col flex-1 min-h-0 max-lg:h-[calc(100dvh-9rem)]">
                    <div className="lg:hidden px-1 pb-4">
                        <Link href="/messages" className="button button--secondary"><Icon name="back" /> Retour</Link>
                    </div>
                    <Suspense fallback={<div className="flex flex-1 items-center justify-center p-10 text-[14px] text-kasa-gris-dark">Chargement de la conversation...</div>}>
                        <Conversation params={params} />
                    </Suspense>
                </div>
            </section>
        </div>
    )
}