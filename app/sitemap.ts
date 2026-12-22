import type { MetadataRoute } from "next"
import { getProperties } from "@lib/properties"
import { SITE_URL } from "@lib/seo"

/**
 * /sitemap.xml : les pages publiques et une entrée par logement.
 * Si l'API ne répond pas : erreur 500, les moteurs gardent le dernier plan connu et réessaient plus tard
 * (mieux qu'un plan sans les logements).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const properties = await getProperties()

    if ("error" in properties) throw new Error(`Sitemap : API injoignable (${properties.error})`)
    const propertyUrls = properties.map((property) => ({
        url: `${SITE_URL}/logements/${property.slug}`,
        changeFrequency: "weekly" as MetadataRoute.Sitemap[number]["changeFrequency"],
        priority: 0.8,
    }))

    return [
        { url: SITE_URL, changeFrequency: "daily", priority: 1 },
        { url: `${SITE_URL}/a-propos`, changeFrequency: "yearly", priority: 0.5 },
        ...propertyUrls,
    ]
}