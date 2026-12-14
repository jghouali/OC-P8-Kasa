"use client"

import { useEffect } from "react";
import { markConversationAsRead } from "../../lib/actions/messages";

/** Marque la conversation comme lue une fois affichée chez l'utilisateur */
export default function MarkAsRead({ userId }: { userId: number }) {
    useEffect(() => {
        markConversationAsRead(userId)
    }, [userId])

    return null
}