import { Suspense } from "react"
import type { Metadata } from "next"
import RequestForm from "./RequestForm"
import ResetForm from "./ResetForm"

// no-referrer : le jeton est dans l'URL, il ne doit jamais partir dans l'en-tête Referer
export const metadata: Metadata = { title: "Mot de passe oublié", robots: { index: false }, referrer: "no-referrer" }

/** Carte blanche, comme la connexion. */
const CARD = "flex flex-col w-auto md:w-185.5 mx-4 md:mx-auto my-auto px-4 py-8 md:py-20 gap-9.5 bg-white border border-kasa-gris-light rounded-lg"

/**
 * Partie dynamique : lit ?token= dans l'URL.
 * Avec un jeton : choix du nouveau mot de passe. Sans : demande du lien par email.
 *
 * @param searchParams paramètres de recherche de l'URL
 */
async function RecoverContent({ searchParams }: { searchParams: PageProps<"/recover">["searchParams"] }) {
    const { token } = await searchParams
    const hasToken = typeof token === "string" && token !== ""
    return (
        <div className={CARD}>
            <div className="flex flex-col gap-2">
                <h1 className="text-[24px] sm:text-[32px] font-bold text-center text-kasa-main-red">
                    {hasToken ? "Nouveau mot de passe" : "Mot de passe oublié"}
                </h1>
                <p className="text-sm text-center text-black sm:w-97.5 m-auto">
                    {hasToken
                        ? "Choisissez votre nouveau mot de passe."
                        : "Entrez l’adresse email de votre compte : nous vous enverrons un lien pour choisir un nouveau mot de passe."}
                </p>
            </div>
            {hasToken ? <ResetForm token={token} /> : <RequestForm />}
        </div>
    )
}

/**
 * Page "mot de passe oublié" : demande du lien, puis nouveau mot de passe (?token=).
 *
 * @param searchParams paramètres de recherche de l'URL
 */
export default function RecoverPage({ searchParams }: PageProps<"/recover">) {
    return (
        <Suspense fallback={<div aria-busy="true" className={CARD}><span className="sr-only">Chargement...</span></div>}>
            <RecoverContent searchParams={searchParams} />
        </Suspense>
    )
}