"use client"

import { useTransition } from "react";
import { addPropertyToFavorite, removePropertyFromFavorite } from "../lib/actions/properties";
import Icon from "./Icon";
import { toast } from "@heroui/react";

/**
 * Bouton cœur qui ajoute ou retire un logement des favoris. Affiche un toast en cas d'erreur.
 *
 * @param isFavorite true si le logement est déjà en favori
 * @param title      titre du logement, pour le libellé accessible
 * @param id         id du logement
 */
export default function FavoriteButton({ isFavorite = false, title, id }: { isFavorite: boolean, title: string, id: string }) {
    const [isPending, startTransition] = useTransition()
    function toggleFavorite() {
        startTransition(async () => {
            const result = isFavorite ? await removePropertyFromFavorite(id) : await addPropertyToFavorite(id)
            if ("error" in result) toast.danger(result.error)
        }
        )
    }

    return (
        <button
            type="button"
            disabled={isPending}
            onClick={toggleFavorite}
            aria-pressed={isFavorite}
            aria-label={`${isFavorite ? "Retirer" : "Ajouter"} ${title} ${isFavorite ? "des" : "aux"} favoris`}
            className="group absolute top-3 right-3 z-10 grid place-items-center size-7 rounded-md bg-kasa-gris-light hover:bg-white cursor-pointer"
        >
            <Icon name="favoris" className={`size-3.5 ${isFavorite ? "text-kasa-main-red" : "text-[#868686]"} fill-current group-hover:text-kasa-main-red`} />
        </button>
    )
}