"use client"

import { useEffect } from "react";
import { markConversationAsRead } from "@actions/messages";

/**
 * Marque la conversation comme lue une fois affichée chez l'utilisateur. N'affiche rien.
 *
 * @param userId id de l'interlocuteur
 */
export default function MarkAsRead({ userId }: { userId: number }) {
    useEffect(() => {
        // sans gravité si ça échoue : la conversation sera marquée lue à la prochaine visite
        markConversationAsRead(userId).catch(() => { })
    }, [userId])

    return null
}