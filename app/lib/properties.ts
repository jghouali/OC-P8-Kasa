import { cache } from "react";
import { apiRequest, KasaError } from "./api";

/** Hôte d'un logement. */
export type PropertyHost = {
    id: number,
    firstname: string,
    lastname: string,
    picture: string
}

/**
 * Données envoyées pour créer un logement.
 * @property location ville, suivie du code postal s'il est connu ("Paris - 75011")
 * @property host     hôte à créer ; absent, c'est l'utilisateur connecté
 */
export type PropertyToCreate = {
    title: string,
    description: string,
    cover: string,
    pictures: string[],
    location: string,
    equipments: string[],
    tags: string[]
    price_per_night: number,
    host?: { firstname: string, lastname: string, picture?: string },
}

/** Un logement dans une liste (accueil, favoris). */
export type ListPropertiesElement = {
    id: string,
    slug: string,
    title: string,
    description: string,
    cover: string,
    location: string,
    price_per_night: number,
    host: PropertyHost,
    rating_avg: number,
    ratings_count: number,
}

/** Un logement complet (page du logement) : la base, plus photos, équipements et tags. */
export type PropertyDetail = {
    pictures: string[],
    equipments: string[],
    tags: string[]
} & ListPropertiesElement

/**
 * Vérifie qu'une valeur reçue de l'API a la forme d'un ListPropertiesElement.
 *
 * @param property valeur à vérifier
 * @returns la valeur typée, ou false si un champ manque ou n'a pas le bon type
 */
export function checkPropertyBase(property: unknown): ListPropertiesElement | false {
    if (typeof property !== "object" || property === null) return false;

    // champs manquant
    if (!("id" in property
        && "slug" in property
        && "title" in property
        && "description" in property
        && "cover" in property
        && "location" in property
        && "price_per_night" in property
        && "host" in property
        && "rating_avg" in property
        && "ratings_count" in property)) return false

    // type
    if (!(typeof property.id === "string"
        && typeof property.title === "string"
        && typeof property.description === "string"
        && typeof property.cover === "string"
        && typeof property.location === "string"
        && typeof property.price_per_night === "number"
        && typeof property.host === "object" && property.host !== null
        && typeof property.slug === "string"
        && typeof property.rating_avg === "number"
        && typeof property.ratings_count === "number")) return false

    return property as ListPropertiesElement
}

/**
 * Vérifie qu'une valeur reçue de l'API a la forme d'un PropertyDetail.
 *
 * @param property valeur à vérifier
 * @returns la valeur typée, ou false si un champ manque ou n'a pas le bon type
 */
export function checkPropertyDetail(property: unknown): PropertyDetail | false {
    const propertyBase = checkPropertyBase(property);
    if (!propertyBase) return false

    // champs manquant
    if (!("pictures" in propertyBase
        && "equipments" in propertyBase
        && "tags" in propertyBase)) return false

    // type
    if (!(Array.isArray(propertyBase.pictures)
        && Array.isArray(propertyBase.equipments)
        && Array.isArray(propertyBase.tags))) return false

    return property as PropertyDetail
}

/** getPropertiesDetail mis en cache pour la durée d'une requête serveur : la page et generateMetadata ne font qu'un appel. */
export const cachedGetPropertiesDetail = cache((id: string) => getPropertiesDetail(id))

/** getProperties mis en cache pour la durée d'une requête serveur (React cache). */
export const cachedGetProperties = cache(getProperties)

/**
 * Liste tous les logements. Les éléments malformés sont écartés (et signalés dans les logs).
 *
 * @returns les logements valides, ou une KasaError
 */
export async function getProperties(): Promise<ListPropertiesElement[] | KasaError> {
    const result = await apiRequest<Array<ListPropertiesElement>>("/api/properties", { method: "GET", redirectOnUnauthorized: false })

    if ("error" in result) { return { error: result.error } }
    if (!Array.isArray(result)) return { error: "Réponse invalide de l'API" }

    // On écarte les éléments malformés au lieu de faire échouer toute la liste
    const valid = result.filter((p) => checkPropertyBase(p) !== false)
    if (valid.length < result.length) {
        console.error(`[API] /api/properties : ${result.length - valid.length} propriété(s) malformée(s) ignorée(s)`)
    }
    return valid
}

/**
 * Liste les logements favoris d'un utilisateur.
 *
 * @param userId id de l'utilisateur
 * @returns les logements favoris, ou une KasaError
 */
export async function getFavoriteProperties(userId: number): Promise<ListPropertiesElement[] | KasaError> {
    const result = await apiRequest<Array<ListPropertiesElement>>(`/api/users/${userId}/favorites`, { method: "GET", redirectOnUnauthorized: false })

    if (Array.isArray(result)) return result
    if ("error" in result) { return { error: result.error } }
    return { error: "Réponse invalide de l'API" }
}

/**
 * Détail d'un logement.
 *
 * @param id id ou slug du logement
 * @returns le logement complet, ou une KasaError (status 404 s'il n'existe pas)
 */
export async function getPropertiesDetail(id: string): Promise<PropertyDetail | KasaError> {
    const result = await apiRequest<PropertyDetail>(`/api/properties/${id}`, { method: "GET", redirectOnUnauthorized: false })

    if ("error" in result) return result

    const property = checkPropertyDetail(result)
    if (property) {
        return property
    } else {
        return { error: "Réponse invalide de l'API" }
    }
}