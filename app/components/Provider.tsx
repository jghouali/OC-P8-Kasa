"use client";

import { useRouter } from "next/navigation";
import { RouterProvider, Toast } from "@heroui/react";
import { EMPTY, KEY, StoredFavorites } from "./FavoriteButton";
import { createContext, useState, useSyncExternalStore } from "react";

/** Les contextes */
export const FavoritesContext = createContext<StoredFavorites | null>(null)
export const SessionContext = createContext<[number | null | undefined, (id: number | null | undefined) => void]>([null, () => { }])

/**
 * Cache de getFavoritesInLocalStorage : dernière chaîne lue et l'objet qui lui correspond.
 * useSyncExternalStore exige le même objet tant que les données n'ont pas changé,
 * sinon il considère que le store change à chaque rendu et boucle.
 */
let lastRaw: string | null = null
let lastValue: StoredFavorites = EMPTY

/**
 * Lit les favoris dans le localStorage.
 * Renvoie le même objet tant que le contenu n'a pas changé (voir lastRaw / lastValue).
 *
 * @returns les favoris stockés, ou EMPTY si rien n'est enregistré
 */
export function getFavoritesInLocalStorage(): StoredFavorites {
    const raw = localStorage.getItem(KEY)
    if (raw === null) { lastValue = EMPTY; return lastValue }
    if (raw === lastRaw) return lastValue

    lastRaw = raw
    lastValue = JSON.parse(raw)
    return lastValue
}

/**
 * Abonnement de useSyncExternalStore à l'événement "storage" (cet onglet et les autres).
 *
 * @param callback appelée à chaque changement
 * @returns la fonction de désabonnement
 */
export function subscribeFavorites(callback: () => void) {
    const onStorage = (e: StorageEvent) => {
        if (e.key === KEY || e.key === null) callback()
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
}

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
