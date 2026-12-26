"use client"

import { FavoritesContext } from "@/app/components/Provider";
import PropertyCard from "@components/PropertyCard";
import PropertiesSkeleton from "@components/Skeleton";
import type { ListPropertiesElement } from "@lib/properties";
import { use } from "react";

/**
 * Liste des logements favoris, d'après le contexte : un favori retiré disparaît tout de suite.
 *
 * @param properties tous les logements, parmi lesquels on garde les favoris
 */
export default function FavoriteList({ properties }: { properties: ListPropertiesElement[] }) {
    const favorites = use(FavoritesContext)
    if (favorites === null) return <PropertiesSkeleton />
    const ids = favorites.ids

    // dans l'ordre des favoris (le plus récent d'abord) ; un logement supprimé est ignoré
    const favoritesProperties = ids
        .map((id) => properties.find((property) => property.id === id))
        .filter((property) => property !== undefined)

    if (favoritesProperties.length === 0) {
        return <p className="text-center text-kasa-gris-dark">Vous n’avez pas encore de favori. Cliquez sur le cœur d’un logement pour le retrouver ici.</p>
    }

    return (
        <ul aria-label="Vos logements favoris" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6 w-full">
            {favoritesProperties.map((property, i) => <PropertyCard key={property.id} property={property} eager={i < 3} />)}
        </ul>
    )
}
