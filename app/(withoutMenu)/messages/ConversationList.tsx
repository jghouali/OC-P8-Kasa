import Avatar from "@components/Avatar";
import { Skeleton } from "@heroui/react";
import { formatListDate, fullName, getConversations } from "@lib/messages";
import Link from "next/link";

/** Squelette de chargement de la liste des conversations. */
export function ConversationListSkeleton() {
    return (
        <ul aria-hidden className="flex flex-col">
            {Array.from({ length: 5 }, (_, i) => (
                <li key={i} className="flex gap-3 px-3 py-3 border-b border-kasa-gris-light">
                    <Skeleton className="size-20.25 shrink-0 rounded-md" />
                    <div className="flex flex-col gap-2 w-full">
                        <Skeleton className="h-3 w-1/3 rounded" />
                        <Skeleton className="h-2.5 w-2/3 rounded" />
                    </div>
                </li>
            ))}
        </ul>
    )
}

/**
 * Liste des conversations de l'utilisateur connecté, avec le dernier message et un point pour les non lus.
 *
 * @param params paramètres de l'URL /messages/[id] (id de l'interlocuteur affiché) ; absent sur /messages
 */
export default async function ConversationList({ params }: { params?: Promise<{ id: string }> }) {
    // id de la conversation ouverte ; undefined sur /messages
    const id = (await params)?.id
    const conversations = await getConversations()

    if ("error" in conversations) return <p role="alert" className="px-3 text-[14px] text-kasa-gris-dark">Impossible de charger vos conversations : {conversations.error}</p>

    if (conversations.length === 0) return <p className="px-3 text-[14px] text-kasa-gris-dark">
        Aucune conversation pour le moment. Contactez un hôte depuis la page d’un logement.
    </p>

    return (
        <ul aria-label="Liste des conversations" className="flex flex-col">
            {conversations.map(({ with_user: user, last_message: lastMessage, unread_count: unread }) => {
                const name = fullName(user)
                const isActive = id === String(user.id)
                const plural = unread > 1 ? "s" : ""
                return (<li key={user.id}>
                    <Link
                        href={`/messages/${user.id}`}
                        aria-current={isActive ? "page" : undefined}
                        className={`flex gap-3 px-3 py-3 border-b border-kasa-gris-light no-underline text-kasa-noir hover:bg-kasa-light-orange ${isActive ? "bg-kasa-light-orange" : ""}`}
                    >
                        <Avatar picture={user.picture} size={45} />
                        <div className="flex flex-col min-w-0 w-full gap-1">
                            <div className="flex justify-between items-baseline gap-2">
                                <span className={`text-[14px] truncate ${unread > 0 ? "font-medium" : "font-normal"}`}>{name}</span>
                                <span className="text-[11px] text-kasa-gris-dark shrink-0">{formatListDate(lastMessage.created_at)}</span>
                            </div>
                            <div className="flex justify-between items-center gap-2">
                                <span className="text-[11px] text-kasa-gris-dark truncate">{lastMessage.content}</span>
                                {unread > 0 && (
                                    <>
                                        {/* pastille non lu */}
                                        <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-kasa-main-red" />
                                        <span className="sr-only">{`${unread} message${plural} non lu${plural}`}</span>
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