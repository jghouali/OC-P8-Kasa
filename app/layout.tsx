import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "@/app/globals.css";
import { baseOpenGraph, SITE_URL } from "@lib/seo";
import { Suspense } from "react";
import { FavoritesSync } from "./components/FavoriteSync";
import RootProviders from "./components/Provider";

/** Police Inter, exposée dans la variable CSS --font-inter. */
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
    // base des URL relatives (canonical, images Open Graph)
    metadataBase: new URL(SITE_URL),
    // les pages ne donnent que leur titre : « Inscription » devient « Inscription - Kasa »
    title: { default: "Kasa : location d’appartements et de maisons entre particuliers", template: "%s - Kasa" },
    description: "Location d’appartements et de maisons entre particuliers",
    applicationName: "Kasa",
    // les balises pour Facebook, LinkedIn, Twitter...
    openGraph: { ...baseOpenGraph },
    // les balises twitter recupère title, description, image de OpenGraph, quand il manque les balises twitter
    twitter: { card: "summary_large_image" },
};

/**
 * Layout racine : document HTML, police, styles globaux, lien d'évitement et providers.
 * Les layouts des groupes (withMenu) et (withoutMenu) ajoutent le menu et le pied de page.
 *
 * @param children contenu de la page
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html
            lang="fr"
            className={`${inter.variable} scrollbar-thin scrollbar-thumb-kasa-main-red scrollbar-track-transparent scrollbar-gutter-stable`}
        >
            <body className="flex flex-col min-h-screen">
                <a href="#contenu"
                    className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-kasa-main-red"
                > Aller au contenu </a>
                <RootProviders>
                    {children}
                    <Suspense>
                        <FavoritesSync />
                    </Suspense>
                </RootProviders>
            </body>
        </html>
    );
}