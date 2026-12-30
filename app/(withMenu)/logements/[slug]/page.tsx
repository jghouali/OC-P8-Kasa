import Avatar from "@components/Avatar";
import BackButton from "@components/BackButton";
import Carroussel from "@components/Caroussel";
import ContactHost from "@components/ContactHost";
import Icon from "@components/Icon";
import { PropertyDetailSkeleton } from "@components/Skeleton";
import { cachedGetPropertiesDetail, PropertyDetail as PropertyDetailType } from "@lib/properties";
import { baseOpenGraph, jsonLd, publicImageUrl, SITE_URL } from "@lib/seo";
import type { Metadata } from "next";
import { getSessionUser } from "@lib/session";
import { Chip } from "@heroui/react";
import { notFound } from "next/navigation";
import { ReactNode, Suspense, ViewTransition } from "react";
import Link from "next/link";

/** Paramètres de l'URL /logements/[slug]. */
type PropertySlugPageParams = { slug: string }

/**
 * Métadonnées de la page : titre, description, URL et aperçu Open Graph (photo de couverture).
 *
 * @param params paramètres de l'URL (slug)
 */
export async function generateMetadata({ params }: PageProps<"/logements/[slug]">): Promise<Metadata> {
    const { slug } = await params
    const property = await cachedGetPropertiesDetail(slug)
    if ("error" in property) return {}

    const title = `${property.title} à ${property.location}`
    // une description courte : les moteurs coupent vers 155 caractères
    const description = property.description.length > 155
        ? property.description.slice(0, 152).trimEnd() + "..."
        : property.description
    const url = `/logements/${property.slug}`

    return {
        title,
        description,
        alternates: { canonical: url },
        openGraph: {
            ...baseOpenGraph,
            url,
            title,
            description,
            images: [{ url: publicImageUrl(property.cover), alt: `Photo de ${property.title}` }],
        },
    }
}

/**
 * Données structurées Schema.org de l'annonce : l'offre de location (prix par nuit, hôte)
 * et le logement proposé (Accommodation, imbriqué dans l'offre).
 *
 * @param property le logement
 */
function propertyJsonLd(property: PropertyDetailType) {
    const url = `${SITE_URL}/logements/${property.slug}`
    return {
        "@context": "https://schema.org",
        "@type": "Offer",
        "@id": `${url}#offre`,
        url,
        price: property.price_per_night,
        priceCurrency: "EUR",
        priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: property.price_per_night,
            priceCurrency: "EUR",
            unitCode: "DAY",
            unitText: "nuit",
        },
        offeredBy: { "@type": "Person", name: `${property.host.firstname} ${property.host.lastname}` },
        // le logement proposé : Schema.org ne relie que de l'offre vers le logement
        itemOffered: {
            "@type": "Accommodation",
            name: property.title,
            description: property.description,
            image: property.pictures.map((picture) => publicImageUrl(picture)),
            address: { "@type": "PostalAddress", addressLocality: property.location, addressCountry: "FR" },
            amenityFeature: property.equipments.map((equipment) => (
                { "@type": "LocationFeatureSpecification", name: equipment, value: true }
            )),
            keywords: property.tags.join(", "),
            ...(property.ratings_count > 0 && {
                aggregateRating: {
                    "@type": "AggregateRating",
                    ratingValue: property.rating_avg,
                    ratingCount: property.ratings_count,
                    bestRating: 5,
                    worstRating: 1,
                },
            }),
        },
    }
}

/**
 * Partie dynamique : le détail du logement et le bloc hôte.
 * Logement introuvable : page 404. Autre erreur : error boundary.
 *
 * @param params paramètres de l'URL (slug)
 */
async function PropertyDetail({ params }: { params: Promise<PropertySlugPageParams> }): Promise<ReactNode> {
    const { slug } = await params;
    const propertyDetail = await cachedGetPropertiesDetail(slug)

    if ("error" in propertyDetail) {
        if (propertyDetail.status === 404) notFound()
        throw new Error(`Impossible de récupérer la propriété ${slug} : ${propertyDetail.error}`)
    }

    const user = await getSessionUser()
    const hostName = `${propertyDetail.host.firstname} ${propertyDetail.host.lastname}`

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5 items-start">
            <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(propertyJsonLd(propertyDetail))} />

            {/* Photos */}
            <Carroussel pictures={propertyDetail.pictures} />

            {/* Description */}
            <div className="flex flex-col gap-10 p-6 bg-white rounded-xl lg:col-span-2 lg:mt-3.5 border border-kasa-gris-light">
                <div className="flex flex-col gap-8">
                    <div className="flex flex-col gap-4">
                        <h1 className="text-black text-left font-medium text-[24px]">{propertyDetail.title}</h1>
                        <div className="flex flex-row justify-between">
                            <div aria-hidden className="flex flex-row gap-2 items-center">
                                <Icon name="localisation" className="text-kasa-gris-dark" />
                                <p className="text-kasa-gris-dark text-[14px]">{propertyDetail.location}</p>
                            </div>
                            <span className="font-semibold">{`${propertyDetail.price_per_night}€ la nuit`}</span>
                        </div>
                        <span className="sr-only">{`situé à ${propertyDetail.location}`}</span>
                    </div>
                    <p>{propertyDetail.description}</p>
                </div>

                <details open className="collapse-kasa">
                    <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer text-black text-[14px] font-medium focus-visible:outline-2 focus-visible:outline-kasa-main-red">
                        <h2 className="text-black text-[14px] font-medium">Équipements</h2>
                    </summary>
                    <ul className="grid grid-cols-3 gap-2 lg:pr-35 pt-4">
                        {propertyDetail.equipments.map((equipment) => (
                            <li key={equipment}>
                                <Chip variant="secondary" className="justify-center w-full p-2 rounded-md text-[12px] text-kasa-gris-dark">
                                    {equipment}
                                </Chip>
                            </li>
                        ))}
                    </ul>
                </details>

                <details open className="collapse-kasa" >
                    <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer text-black text-[14px] font-medium focus-visible:outline-2 focus-visible:outline-kasa-main-red">
                        <h2 className="text-black text-[14px] font-medium">Catégorie</h2>
                    </summary>
                    <ul className="grid grid-cols-3 gap-2 lg:pr-35 pt-4">
                        {propertyDetail.tags.map((tag) => (
                            <li key={tag}>
                                <Chip variant="secondary" className="justify-center w-full p-2 rounded-md text-[12px] text-kasa-gris-dark">
                                    {tag}
                                </Chip>
                            </li>
                        ))}
                    </ul>
                </details>
            </div>

            {/* Votre hôte */}
            <div className="flex flex-col gap-2 p-4 bg-white rounded-md lg:col-start-3 lg:row-start-1">
                <h2 className="text-[16px] font-medium">Votre hôte</h2>
                <div className="flex flex-row justify-between items-center py-4">
                    <Avatar picture={propertyDetail.host.picture} size={81} />
                    <p className="text-[16px] text-black font-normal leading-[1.43]">{`${propertyDetail.host.firstname} ${propertyDetail.host.lastname}`}</p>

                    <div aria-hidden className="flex flex-row items-center gap-1 p-2 px-3 bg-kasa-gris-light rounded-lg">
                        <Icon name="star" className="text-kasa-main-red" />
                        {propertyDetail.rating_avg}
                    </div>
                    <span className="sr-only">{`Avec une moyenne de ${propertyDetail.rating_avg} étoiles`}</span>
                </div>
                <div className="flex flex-col gap-2">
                    {user?.id === propertyDetail.host.id
                        ? <p className="text-[12px] text-kasa-gris-dark text-center">C’est votre logement.</p>
                        : <>
                            <ContactHost hostId={propertyDetail.host.id} hostName={hostName} />
                            <Link href={`/messages/${propertyDetail.host.id}`} className="button button--primary w-full font-medium">Envoyer un message</Link>
                        </>}
                </div>
            </div>
        </div>
    )
}

/**
 * Page d'un logement.
 *
 * @param params paramètres de l'URL (slug)
 */
export default function PropertyPage({ params }: PageProps<"/logements/[slug]">) {
    return (
        <ViewTransition enter="page-enter" exit="page-exit" default="none">
            <div className="flex flex-col w-full max-w-278.75 2xl:max-w-4/5 mx-auto pt-2.5 lg:pt-25 pb-21.5 px-4 lg:px-18 gap-2.5 lg:gap-10">
                <BackButton label="Retour aux annonces" to="/" />
                <Suspense fallback={<PropertyDetailSkeleton />}>
                    <PropertyDetail params={params} />
                </Suspense>
            </div>
        </ViewTransition>
    )
}
