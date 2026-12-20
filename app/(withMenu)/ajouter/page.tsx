import { Suspense, ViewTransition } from "react";
import AddPropertyForm from "./AddPropertyForm";
import { redirect } from "next/navigation";
import BackButton from "../../components/BackButton";
import { getSessionUser } from "../../lib/session";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Ajouter un logement", robots: { index: false, follow: false } }

/** Partie dynamique : lit le cookie de session, donc rendue à la requête. */
async function AddPropertyContent() {
    const user = await getSessionUser()
    if (!user) redirect("/login")

    const canAdd = user.role === "owner" || user.role === "admin"

    return canAdd
        ? <AddPropertyForm userFirstname={user.firstname} userLastname={user.lastname} />
        : <p role="alert">Seuls les propriétaires peuvent ajouter un logement.</p>
}

/** Page d'ajout d'un logement. */
export default async function AddPropertyPage() {
    return (
        <ViewTransition enter="page-enter" exit="page-exit" default="none">
            <div className="flex flex-col w-full mx-auto pt-2.5 lg:pt-25 pb-21.5 px-4 lg:px-35 gap-10">
                <BackButton label="Retour" to="/" />
                <Suspense fallback={<p className="text-kasa-gris-dark">Chargement du formulaire...</p>}>
                    <AddPropertyContent />
                </Suspense>
            </div>
        </ViewTransition>
    )
}