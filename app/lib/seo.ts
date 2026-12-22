import type { Metadata } from "next"

/**
 * URL publique du site, sans slash final (ex. https://kasa.example.com).
 * Sert de base aux URL absolues : canonical, Open Graph, sitemap, JSON-LD.
 */
export const SITE_URL = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "")

/**
 * Sérialise un objet JSON-LD pour une balise <script type="application/ld+json">.
 * Remplace "<" par son équivalent unicode : un texte saisi par un utilisateur
 * (titre, description) ne peut pas fermer la balise et injecter du HTML.
 *
 * @param data objet Schema.org
 */
export function jsonLd(data: object): { __html: string } {
    return { __html: JSON.stringify(data).replace(/</g, "\\u003c") }
}

/**
 * Champs Open Graph communs à toutes les pages.
 * À reprendre (...baseOpenGraph) dans une page qui définit son propre openGraph :
 * Next remplace l'objet du layout au lieu de le fusionner.
 */
export const baseOpenGraph = {
    type: "website",
    locale: "fr_FR",
    siteName: "Kasa",
} satisfies Metadata["openGraph"]

/**
 * URL publique d'une image, servie par l'optimiseur d'images de Next (/_next/image).
 * Les photos envoyées sont stockées avec l'URL interne de l'API (127.0.0.1 en production),
 * inaccessible depuis l'extérieur : les robots et réseaux sociaux passent donc par Next.
 *
 * @param src URL de l'image
 * @returns URL absolue, en 1200px de large (une des largeurs autorisées par défaut)
 */
export function publicImageUrl(src: string): string {
    return `${SITE_URL}/_next/image?url=${encodeURIComponent(src)}&w=1200&q=75`
}