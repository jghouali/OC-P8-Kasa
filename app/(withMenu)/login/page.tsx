import type { Metadata } from "next";
import LoginForm from "./LoginForm";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Connexion", robots: { index: false } }

/** Page de connexion */
export default function Login() {
    return (
        <div className="flex flex-col w-auto md:w-185.5 mx-4 md:mx-auto my-auto px-4 py-8 md:py-20 gap-9.5 bg-white border border-kasa-gris-light rounded-lg">
            <div className="flex-col gap-2">
                <h1 className="text-[24px] sm:text-[32px] font-bold text-center text-kasa-main-red">Heureux de vous revoir</h1>
                <p className="text-sm text-center text-black sm:w-97.5 m-auto">Connectez-vous pour retrouver vos réservations, vos annonces et tout ce qui rend vos séjours uniques.</p>
            </div>

            {/* Suspense : LoginForm lit ?reset= dans l'URL (useSearchParams) */}
            <Suspense>
                <LoginForm />
            </Suspense>
        </div>
    )
}