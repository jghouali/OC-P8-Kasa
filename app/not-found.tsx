import { Link } from "@heroui/react";
import Footer from "@components/Footer";
import Menu from "@components/Menu";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Page introuvable" }

/**
 * Page 404 : URL inconnue ou notFound() appelé par une page.
 * Elle est affichée directement dans le layout racine, donc elle ajoute elle-même le menu et le pied de page.
 */
export default function NotFound() {
    return (
        <>
            <Menu className="lg:mt-10" />
            <main id="contenu" className="flex flex-1">
                <div className="flex flex-col m-auto w-auto px-6 sm:w-85.75 gap-10 animate-shakeX">
                    <div className="flex-col">
                        <h1 className="text-[100px] font-black text-kasa-main-red">404</h1>
                        <div className="text-sm text-center text-black">Il semble que la page que vous cherchez ait pris des vacances... ou n’ait jamais existé.</div>
                    </div>
                    <div className="flex flex-col gap-3.5 items-center">
                        <Link href="/" className="button button--primary w-50">Accueil</Link>
                        <Link href="/logements" className="button button--primary w-50">Logements</Link>
                    </div>
                </div>
            </main>
            <Footer />
        </>
    )
}