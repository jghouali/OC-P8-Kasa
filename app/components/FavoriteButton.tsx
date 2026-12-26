"use client"

import { use, useTransition } from "react";
import Icon from "@components/Icon";
import { FavoritesContext, getFavoritesInLocalStorage, SessionContext } from "./Provider";
import { addPropertyToFavorite, removePropertyFromFavorite } from "../lib/actions/properties";
import { toast } from "@heroui/react";

/** Clé du localStorage. */
export const KEY = "kasa-favoris"
/** Aucun favori, pour un visiteur. */
export const EMPTY: StoredFavorites = { owner: null, ids: [] }

/**
 * Favoris stockés.
 * @property owner id du compte propriétaire, ou null pour un visiteur
 * @property ids   ids des logements, du plus récent au plus ancien
 */
export type StoredFavorites = { owner: number | null, ids: string[] }

export function writeFavoriteInLocalStorage({ owner, ids }: { owner: number | null, ids: string[] }) {
    // Écrit les favoris et prévient cet onglet (événement storage),
    // le navigateur ne prévient pas lui-même en js. 
    localStorage.setItem(KEY, JSON.stringify({ owner: owner, ids: ids }));
    window.dispatchEvent(new StorageEvent("storage", { key: KEY }))
}

/**
 * Ajoute ou retire un logement des favoris : d'abord dans le localStorage (affichage immédiat),
 * puis dans le backend si connecté et associé à un compte. En cas d'erreur du backend,
 * le changement est annulé et un toast affiche l'erreur.
 *
 * @param id id du logement
 * @param userId id de la session
 */
export async function toggleFavorite(id: string, userId: number | null | undefined) {
    const current = getFavoritesInLocalStorage()
    const wasFavorite = current.ids.includes(id)

    // on enlève la propriété si elle etait déjà favorite, sinon on l'ajoute
    const next = wasFavorite ? current.ids.filter((x) => x !== id) : [id, ...current.ids]
    writeFavoriteInLocalStorage({ owner: current.owner, ids: next })

    // si le propriétaire présent dans le storage n'est pas le propriétaire de la session courante
    // on ne synchronise pas avec le backend
    if (current.owner === null || current.owner !== userId) return
    const result = wasFavorite ? await removePropertyFromFavorite(id) : await addPropertyToFavorite(id)

    if ("error" in result) {
        writeFavoriteInLocalStorage(current)
        toast.danger(result.error)
    }
}


/**
 * Bouton coeur qui ajoute ou retire un logement des favoris (contexte FavoritesContext).
 * Désactivé pendant l'enregistrement dans le backend.
 *
 * @param title titre du logement, pour le libellé accessible
 * @param id    id du logement
 */
export default function FavoriteButton({ title, id }: { title: string, id: string }) {
    const favorite = use(FavoritesContext)?.ids.includes(id) ?? false
    const [isPending, startTransition] = useTransition()

    const [userId] = use(SessionContext)

    return (
        <button
            type="button"
            disabled={isPending}
            onClick={() => startTransition(() => toggleFavorite(id, userId))}
            aria-pressed={favorite}
            aria-label={`${favorite ? "Retirer" : "Ajouter"} ${title} ${favorite ? "des" : "aux"} favoris`}
            className="group absolute top-3 right-3 z-10 grid place-items-center size-7 rounded-md bg-kasa-gris-light hover:bg-white cursor-pointer"
        >
            <Icon name="favoris" className={`size-3.5 ${favorite ? "text-kasa-main-red" : "text-[#868686]"} fill-current group-hover:text-kasa-main-red`} />
        </button>
    )
}