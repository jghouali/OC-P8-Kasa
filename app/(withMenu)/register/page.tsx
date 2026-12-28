import { Suspense } from "react"
import Link from "next/link"
import RegisterForm, { type Role } from "./RegisterForm"
import { Skeleton } from "@heroui/react"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Inscription", robots: { index: false } }

/** Carte blanche commune au choix du compte, au formulaire et au squelette. */
const CARD = "flex flex-col w-auto md:w-185.5 mx-4 md:mx-auto my-10 xl:my-auto px-8 py-8 md:py-20 gap-9.5 bg-white border border-kasa-gris-light rounded-lg"

/** Texte d'introduction : choix du compte, ou selon le type de compte. */
const INTRO: Record<Role | "choice", string> = {
    choice: "Quel type de compte souhaitez-vous créer ?",
    client: "Créez votre compte et commencez à voyager autrement : réservez des logements uniques, découvrez de nouvelles destinations et partagez vos propres lieux avec d’autres voyageurs.",
    owner: "Créez votre compte propriétaire et partagez vos propres lieux avec d’autres voyageurs.",
}

/** Types de compte proposés sur l'écran de choix. */
const ROLES: { role: Role, title: string, text: string }[] = [
    { role: "client", title: "Je voyage", text: "Réservez des logements uniques et gardez vos favoris." },
    { role: "owner", title: "Je propose un logement", text: "Publiez vos logements et accueillez des voyageurs." },
]

/** Écran de choix du type de compte (voyageur ou propriétaire). */
function RoleChoice() {
    return (
        <>
            <ul className="flex flex-col gap-4 w-full sm:w-90 sm:mx-auto">
                {ROLES.map(({ role, title, text }) => (
                    <li key={role}>
                        <Link
                            href={`/register?role=${role}`}
                            className="flex flex-col gap-1 p-6 border border-kasa-gris-light rounded-lg no-underline hover:border-kasa-main-red focus-visible:outline-2 focus-visible:outline-kasa-main-red"
                        >
                            <span className="text-[18px] font-medium text-black">{title}</span>
                            <span className="text-sm text-kasa-gris-dark">{text}</span>
                        </Link>
                    </li>
                ))}
            </ul>
            <Link href="/login" className="text-sm font-normal text-center no-underline text-kasa-main-red">Déjà membre ? Se connecter</Link>
        </>
    )
}

/**
 * Partie dynamique : lit ?role= dans l'URL.
 * Rôle valide : formulaire d'inscription. Sinon : choix du type de compte.
 *
 * @param searchParams paramètres de recherche de l'URL
 */
async function RegisterContent({ searchParams }: { searchParams: PageProps<"/register">["searchParams"] }) {
    const { role } = await searchParams
    const isRole = role === "client" || role === "owner"
    return (
        <div className="flex flex-col w-auto md:w-185.5 mx-4 md:mx-auto my-10 px-4 py-8 md:py-20 gap-9.5 bg-white border border-kasa-gris-light rounded-lg">
            <div className="flex flex-col gap-2">
                <h1 className="text-[24px] sm:text-[32px] font-bold text-center text-kasa-main-red px-8">Rejoignez la communauté Kasa</h1>
                <p className="text-sm text-center text-black sm:w-122 m-auto">{INTRO[isRole ? role : "choice"]}</p>
            </div>
            {isRole ? <RegisterForm role={role} /> : <RoleChoice />}
        </div>
    )
}

/**
 * Page d'inscription.
 *
 * @param searchParams paramètres de recherche de l'URL (?role=client|owner)
 */
export default function RegisterPage({ searchParams }: PageProps<"/register">) {
    return (
        <Suspense fallback={<RegisterSkeleton />}>
            <RegisterContent searchParams={searchParams} />
        </Suspense>
    )
}

/** Squelette de chargement de la page d'inscription. */
function RegisterSkeleton() {
    return (
        <div aria-busy="true" className={CARD}>
            <span className="sr-only">Chargement...</span>

            {/* titre + intro : communs aux deux vues */}
            <div className="flex flex-col items-center gap-3" aria-hidden="true">
                <Skeleton className="h-8 sm:h-10 w-3/4 rounded-lg" />
                <Skeleton className="h-4 w-full sm:w-122 rounded-lg" />
            </div>

            {/* corps générique : 2 cartes de choix ou début du formulaire */}
            <div className="flex flex-col gap-4 w-full sm:w-90 sm:mx-auto" aria-hidden="true">
                <Skeleton className="h-24 w-full rounded-lg" />
                <Skeleton className="h-24 w-full rounded-lg" />
            </div>

            {/* lien(s) en bas */}
            <div className="flex flex-col items-center" aria-hidden="true">
                <Skeleton className="h-4 w-44 rounded-lg" />
            </div>
        </div>
    )
}
