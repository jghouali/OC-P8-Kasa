import Avatar from "@/app/components/Avatar";
import BackButton from "@/app/components/BackButton";
import Carroussel from "@/app/components/Caroussel";
import ContactHost from "@/app/components/ContactHost";
import Icon from "@/app/components/Icon";
import { PropertyDetailSkeleton } from "@/app/components/Skeleton";
import { getPropertiesDetail } from "@/app/lib/properties";
import { getSessionUser } from "@/app/lib/session";
import { Chip } from "@heroui/react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReactNode, Suspense, ViewTransition } from "react";

type PropertySlugPageParams = { slug: string }

async function PropertyDetail({ params }: { params: Promise<PropertySlugPageParams> }): Promise<ReactNode> {
    const { slug } = await params;
    const propertyDetail = await getPropertiesDetail(slug)

    if ("error" in propertyDetail) {
        if (propertyDetail.status === 404) notFound()
        throw new Error(`Impossible de récupérer la propriété ${slug} : ${propertyDetail.error}`)
    }

    const user = await getSessionUser()
    const hostName = `${propertyDetail.host.firstname} ${propertyDetail.host.lastname}`

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5 items-start">

            {/* Photos */}
            <Carroussel pictures={propertyDetail.pictures} />

            {/* Description */}
            <div className="flex flex-col gap-10 p-6 bg-white rounded-xl lg:col-span-2 lg:mt-3.5">
                <div className="flex flex-col gap-8">
                    <div className="flex flex-col gap-4">
                        <h1 className="text-black text-left font-medium text-[24px]">{propertyDetail.title}</h1>
                        <div aria-hidden className="flex flex-row gap-2 items-center">
                            <Icon name="localisation" className="text-kasa-gris-dark" />
                            <p className="text-kasa-gris-dark text-[14px]">{propertyDetail.location}</p>
                        </div>
                        <span className="sr-only">{`situé à ${propertyDetail.location}`}</span>
                    </div>
                    <p>{propertyDetail.description}</p>
                </div>

                <div className="flex flex-col gap-4">
                    <h2 className="text-black text-[14px] font-medium">Équipements</h2>
                    <div aria-hidden className="grid grid-cols-3 gap-2">
                        {propertyDetail.equipments.map((equipment) => (
                            <Chip key={equipment} variant="secondary" className="justify-center w-full p-2 rounded-md text-[12px] text-kasa-gris-dark">
                                {equipment}
                            </Chip>
                        ))}
                    </div>
                    <span className="sr-only">{`Equipé de ${propertyDetail.equipments.join(", ")}`}</span>
                </div>

                <div aria-hidden className="flex flex-col gap-4">
                    <h2 className="text-black text-[14px] font-medium">Catégorie</h2>
                    <div className="flex flex-wrap gap-2">
                        {propertyDetail.tags.map((tag) => (
                            <Chip key={tag} variant="secondary" className="justify-center min-w-30 h-8 rounded-md">
                                <span className="text-[12px] text-kasa-gris-dark">{tag}</span>
                            </Chip>
                        ))}
                    </div>
                </div>
                <span className="sr-only">{`Catégories :  ${propertyDetail.tags.join(", ")}`}</span>
            </div>

            {/* Votre hôte */}
            <div className="flex flex-col gap-2 p-4 bg-white rounded-md lg:col-start-3 lg:row-start-1">
                <p className="font-medium">Votre hôte</p>
                <div className="flex flex-row justify-between items-center py-4">
                    <Avatar picture={propertyDetail.host.picture} name={`Avatar de ${propertyDetail.host.firstname} ${propertyDetail.host.lastname}`} size={81} />
                    <p aria-hidden className="text-black font-normal">{`${propertyDetail.host.firstname} ${propertyDetail.host.lastname}`}</p>

                    <div aria-hidden className="flex flex-row items-center gap-1 p-2 px-3 bg-kasa-gris-light rounded-lg">
                        <Icon name="star" className="text-kasa-main-red" />
                        {propertyDetail.rating_avg}
                    </div>
                    <span className="sr-only">{`Avec une moyenne de ${propertyDetail.rating_avg} étoiles`}</span>
                </div>
                <div className="flex flex-col gap-2">
                    {user === null
                        ? <Link href="/login" className="button button--primary w-full">Connectez-vous pour contacter l’hôte</Link>
                        : user.id === propertyDetail.host.id
                            ? <p className="text-[12px] text-kasa-gris-dark text-center">C’est votre logement.</p>
                            : <ContactHost type="contact" hostId={propertyDetail.host.id} hostName={hostName} />}
                    {user === null
                        ? <Link href="/login" className="button button--primary w-full">Connectez-vous pour contacter l’hôte</Link>
                        : user.id === propertyDetail.host.id
                            ? <p className="text-[12px] text-kasa-gris-dark text-center">C’est votre logement.</p>
                            : <ContactHost type="message" hostId={propertyDetail.host.id} hostName={hostName} />}
                </div>
            </div>
        </div>
    )
}

export default function PropertyPage({ params }: PageProps<"/logements/[slug]">) {
    return (
        <ViewTransition enter="page-enter" exit="page-exit" default="none">
            <div className="flex flex-col max-w-278.75 2xl:max-w-4/5 mx-auto pt-2.5 lg:pt-25 pb-21.5 px-4 lg:px-35 gap-10">
                <BackButton label="Retour aux annonces" to="/" />
                <Suspense fallback={<PropertyDetailSkeleton />}>
                    <PropertyDetail params={params} />
                </Suspense>
            </div>
        </ViewTransition>
    )
}
