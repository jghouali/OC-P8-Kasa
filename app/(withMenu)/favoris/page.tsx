import { Suspense, ViewTransition } from "react";
import { getFavoriteProperties, ListPropertiesElement } from "../../lib/properties";
import { Card, CardHeader } from "@heroui/react";
import Link from "next/link";
import Image from 'next/image'
import FavoriteButton from "@components/FavoriteButton";
import PropertiesSkeleton from "@components/Skeleton";
import { KasaError } from "@lib/api";
import { getSessionUser } from "@lib/session";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Mes favoris", robots: { index: false, follow: false } }

/** Partie dynamique : les favoris de l'utilisateur connecté (liste vide sans session ou en cas d'erreur). */
async function Properties() {
    const user = await getSessionUser()
    let favoriteProperties: ListPropertiesElement[] | KasaError

    if (user !== null) {
        favoriteProperties = await getFavoriteProperties(user.id)
        if ("error" in favoriteProperties) favoriteProperties = []
    } else {
        favoriteProperties = []
    }

    const mappedProperties = favoriteProperties.map((property) => ({ ...property, favorite: true }))

    return (
        <ul aria-label="Liste des hébergements disponibles" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6 w-full">
            {mappedProperties.map((property, i) => (
                <li key={property.id} className="flex flex-col w-full mx-auto max-w-88.75 h-138">
                    <Card className="flex flex-col relative p-0 gap-0 rounded-[10px] overflow-hidden shadow-none">
                        <div className="flex flex-col relative h-94">
                            <Image
                                src={property.cover}
                                alt={`Photo de ${property.title}`}
                                fill
                                sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                                loading={i < 3 ? "eager" : "lazy"}
                                className="object-cover"
                            />
                        </div>

                        <CardHeader className="flex flex-col h-44 justify-between p-6 pt-4 ">
                            <div className="flex flex-col gap-2">
                                <h2 className="text-[18px] font-medium">
                                    {/* after:absolute after:inset-0 : le lien couvre toute la carte */}
                                    <Link href={`/logements/${property.slug}`} className="no-underline text-kasa-noir after:absolute after:inset-0">
                                        {property.title}
                                    </Link>
                                </h2>
                                <p className="text-kasa-gris-dark">{property.location}</p>
                            </div>
                            <div className="flex flex-col">
                                <span className="sr-only">{`${property.price_per_night} euros par nuit`} </span>
                                <p aria-hidden className="text-kasa-gris-dark">
                                    <strong className="font-medium text-kasa-noir">{property.price_per_night}€</strong> par nuit
                                </p>
                            </div>
                        </CardHeader>

                        <FavoriteButton isFavorite={property.favorite} id={property.id} title={property.title} />
                    </Card>
                </li>
            ))
            }
        </ul >
    )
}

/** Page des favoris. */
export default function Favoris() {
    return (
        <ViewTransition enter="page-enter" exit="page-exit" default="none">
            <div className="flex flex-col gap-10 w-full max-w-290.25 2xl:max-w-4/5 mx-auto px-4 lg:px-6 pt-15 pb-12.75 lg:py-10">

                {/* Intro */}
                <section className="flex flex-col items-center gap-10 text-center">
                    <div className="flex flex-col gap-2 justify-center items-center">
                        <h1 className="text-[32px] font-bold text-center text-kasa-main-red max-w-70 md:max-w-full">
                            Vos favoris
                        </h1>
                        <p className="text-sm max-w-186.5">
                            Retrouvez ici tous les logements que vous avez aimés.
                            Prêts à réserver ? Un simple clic et votre prochain séjour est en route.
                        </p>
                    </div>
                </section>

                {/* Logements */}
                <Suspense fallback={<PropertiesSkeleton />}>
                    <Properties />
                </Suspense>

            </div>
        </ViewTransition>
    );
}