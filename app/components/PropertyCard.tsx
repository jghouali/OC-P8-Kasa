import { Card, CardHeader } from "@heroui/react";
import Image from "next/image";
import Link from "next/link";
import FavoriteButton from "@components/FavoriteButton";
import type { ListPropertiesElement } from "@lib/properties";

/**
 * Carte d'un logement dans une liste (accueil, favoris) : photo, titre, ville, prix et bouton favori.
 *
 * @param props          props du composant
 * @param props.property logement à afficher
 * @param props.eager    charge la photo tout de suite (les premières cartes, visibles sans défiler)
 */
export default function PropertyCard({ property, eager = false }: { property: ListPropertiesElement, eager?: boolean }) {
    return (
        <li className="flex flex-col w-full mx-auto max-w-88.75 h-138">
            <Card className="flex flex-col relative p-0 gap-0 rounded-[10px] overflow-hidden shadow-none">
                <div className="flex flex-col relative h-94">
                    <Image
                        src={property.cover}
                        alt={`Photo de ${property.title}`}
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                        loading={eager ? "eager" : "lazy"}
                        className="object-cover"
                    />
                </div>

                <CardHeader className="flex flex-col h-44 justify-between p-6 pt-4 ">
                    <div className="flex flex-col gap-2">
                        <h2 className="text-[18px] font-medium">
                            {/* after:absolute after:inset-0 : le lien couvre toute la carte */}
                            <Link aria-describedby={`ville-${property.id} prix-${property.id}`} href={`/logements/${property.slug}`} className="no-underline text-kasa-noir after:absolute after:inset-0">
                                {property.title}
                            </Link>
                        </h2>
                        <p id={`ville-${property.id}`} className="text-kasa-gris-dark">{property.location}</p>
                    </div>
                    <div className="flex flex-col">
                        <span id={`prix-${property.id}`} className="sr-only">{`${property.price_per_night} euros par nuit`} </span>
                        <p aria-hidden className="text-kasa-gris-dark">
                            <strong className="font-medium text-kasa-noir">{property.price_per_night}€</strong> par nuit
                        </p>
                    </div>
                </CardHeader>

                <FavoriteButton id={property.id} title={property.title} />
            </Card>
        </li>
    )
}
