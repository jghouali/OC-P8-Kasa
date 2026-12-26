"use client"

import { use, useEffect } from "react"
import { FavoritesContext, getFavoritesInLocalStorage, SessionContext } from "./Provider"
import { syncFavorites } from "@actions/properties"
import { EMPTY, writeFavoriteInLocalStorage } from "./FavoriteButton"

/**
 * Synchronise les favoris avec le compte connecté : ajoute ceux du visiteur (venus du localStorage),
 * puis renvoie la liste complète du backend.
 *
 * @param userId l'id de l'utilisateur courant
 */
export default function FavoritesSyncClient({ userId }: { userId: number | null }) {
    const [, setUserId] = use(SessionContext)
    const favoriteLocalStorage = use(FavoritesContext)

    // fourni le userId au context
    useEffect(() => setUserId(userId), [userId, setUserId])

    useEffect(() => {
        const stored = getFavoritesInLocalStorage()

        // pas de session : on efface la copie d'un compte (déconnexion), on garde celle d'un visiteur
        if (userId === null) {
            if (stored.owner !== null) writeFavoriteInLocalStorage(EMPTY)
            return
        }

        // la copie locale est déjà celle de ce compte : rien à faire, le bouton met le backend à jour
        if (stored.owner === userId) return

        // seuls les favoris d'un visiteur sont fusionnés, jamais ceux d'un autre compte
        let cancelled = false
        syncFavorites(stored).then((result) => {
            if (!cancelled && Array.isArray(result)) writeFavoriteInLocalStorage({ owner: userId, ids: result })
        })

        return () => { cancelled = true }
    }, [favoriteLocalStorage?.owner, userId])

    return null
}