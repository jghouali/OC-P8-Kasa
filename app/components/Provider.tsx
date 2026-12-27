"use client";

import { useRouter } from "next/navigation";
import { RouterProvider, Toast } from "@heroui/react";
import { createContext, useState, useSyncExternalStore } from "react";
import { getFavoritesInLocalStorage, subscribeFavorites, type StoredFavorites } from "@lib/favorites-store";

/**
 * Favoris du localStorage, distribués à toute l'application.
 * null tant que le localStorage n'est pas lu.
 */
export const FavoritesContext = createContext<StoredFavorites | null>(null)

/**
 * Session côté client : [id de l'utilisateur, setter].
 * L'id vaut undefined tant que la session n'est pas connue, null sans session.
 * Le setter est appelé par FavoritesSyncClient, qui reçoit l'id du serveur.
 */
export const SessionContext = createContext<[number | null | undefined, (id: number | null) => void]>([undefined, () => { }])

/**
 * Fournisseurs côté client, autour de toute l'application :
 * routeur HeroUI branché sur le routeur Next, id de session (SessionContext),
 * favoris du localStorage (FavoritesContext) et zone des toasts.
 * Rendu sans session pour que les pages restent pré-rendues : l'id arrive ensuite par FavoritesSyncClient.
 *
 * @param children contenu de la page
 */
export default function Providers({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const [userId, setUserId] = useState<number | null | undefined>(undefined)
    const favorites = useSyncExternalStore(subscribeFavorites, getFavoritesInLocalStorage, () => null)

    return (
        <RouterProvider navigate={router.push}>
            <SessionContext value={[userId, setUserId]}>
                <FavoritesContext value={favorites}>
                    {children}
                </FavoritesContext>
            </SessionContext>
            <Toast.Provider placement="top" />
        </RouterProvider>
    )
}
