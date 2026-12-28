import { Suspense, ViewTransition } from "react";
import PropertiesSkeleton from "@components/Skeleton";
import { cachedGetProperties } from "@lib/properties";
import type { Metadata } from "next";
import FavoriteList from "./FavoriteList";

export const metadata: Metadata = { title: "Mes favoris", robots: { index: false, follow: false } }

/** Partie dynamique : tous les logements, filtrés côté client d'après les favoris (localStorage, ou compte connecté). */
async function Properties() {
    const properties = await cachedGetProperties()
    if ("error" in properties) return <p className="text-center text-kasa-gris-dark">erreur de récupération des propriétés.</p>

    return <FavoriteList properties={properties} />
}

/** Page des favoris. */
export default function Favoris() {
    return (
        <ViewTransition enter="page-enter" exit="page-exit" default="none">
            <div className="flex flex-col gap-10 lg:gap-17.5 w-full max-w-290.25 2xl:max-w-4/5 mx-auto px-4 lg:px-6 pt-15 pb-12.75 lg:py-10">

                {/* Intro */}
                <section className="flex flex-col items-center gap-10 text-center">
                    <div className="flex flex-col gap-2 justify-center items-center">
                        <h1 className="text-[32px] font-bold text-center text-kasa-main-red max-w-70 md:max-w-full">
                            Vos favoris
                        </h1>
                        <p className="text-sm px-4">
                            Retrouvez ici tous les logements que vous avez aimés. <br className="hidden lg:block" />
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