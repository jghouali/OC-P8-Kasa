import { formatListDate, fullName, getConversations } from "../../lib/messages";
import Link from "next/link";
import Avatar from "@/app/components/Avatar";

export function ConversationListSkeleton() {
    return (
        <ul aria-hidden className="flex flex-col">
            {Array.from({ length: 5 }, (_, i) => (
                <li key={i} className="flex gap-3 px-3 py-3 border-b border-kasa-gris-light">
                    <div className="size-8 shrink-0 rounded-md bg-kasa-gris-light animate-pulse" />
                    <div className="flex flex-col gap-2 w-full">
                        <div className="h-3 w-1/3 rounded bg-kasa-gris-light animate-pulse" />
                        <div className="h-2.5 w-2/3 rounded bg-kasa-gris-light animate-pulse" />
                    </div>
                </li>
            ))}
        </ul>
    )
}

export default async function ConversationList({ pageId }: { pageId: string }) {
    const conversations = await getConversations()

    if ("error" in conversations) return <p role="alert" className="px-3 text-[14px] text-kasa-gris-dark">Impossible de charger vos conversations : {conversations.error}</p>

    if (conversations.length === 0) return <p className="px-3 text-[14px] text-kasa-gris-dark">
        Aucune conversation pour le moment. Contactez un hôte depuis la page d’un logement.
    </p>

    return (
        <ul className="flex flex-col">
            {conversations.map((conversation) => {
                const hasUnread = conversation.unread_count > 0
                const isActive = pageId === String(conversation.with_user.id)
                return (<li key={conversation.with_user.id}>
                    <Link
                        href={`/messages/${conversation.with_user.id}`}
                        aria-current={isActive ? "page" : undefined}
                        className={`flex gap-3 px-3 py-3 border-b border-kasa-gris-light no-underline text-kasa-noir hover:bg-kasa-light-orange ${isActive ? "bg-kasa-light-orange" : ""}`}
                    >
                        <Avatar picture={conversation.with_user.picture ?? ""} name={`Avatar de ${fullName(conversation.with_user)}`} size={81} />
                        <div className="flex flex-col min-w-0 w-full gap-1">
                            <div className="flex justify-between items-baseline gap-2">
                                <span className={`text-[14px] truncate ${hasUnread ? "font-semibold" : "font-medium"}`}>{fullName(conversation.with_user)}</span>
                                <span className="text-[10px] text-kasa-gris-dark shrink-0">{formatListDate(conversation.last_message.created_at)}</span>
                            </div>
                            <div className="flex justify-between items-center gap-2">
                                <span className="text-[11px] text-kasa-gris-dark truncate">{`${conversation.last_message.is_mine ? "Vous : " : ""}${conversation.last_message.content}`}</span>
                                {hasUnread && (
                                    <>
                                        <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-kasa-main-red" />
                                        <span className="sr-only">{`${conversation.unread_count} message${conversation.unread_count > 1 ? "s" : ""} non lu${conversation.unread_count > 1 ? "s" : ""}`}</span>
                                    </>
                                )}
                            </div>
                        </div>
                    </Link>
                </li>)
            })}
        </ul>
    )
}