import type { MetadataRoute } from "next"
import { SITE_URL } from "@lib/seo"

/**
 * /robots.txt : les pages privées (compte, messagerie, ajout) ne sont pas explorées,
 * et les robots trouvent le plan du site.
 */
export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: "*",
            allow: "/",
            disallow: ["/ajouter", "/favoris", "/messages", "/logout"],
        },
        sitemap: `${SITE_URL}/sitemap.xml`,
    }
}