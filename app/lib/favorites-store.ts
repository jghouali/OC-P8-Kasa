/**
 * Favoris du navigateur, dans le localStorage : lecture (avec cache), écriture et abonnement.
 * Utilisé par Provider (useSyncExternalStore), FavoriteButton et FavoriteSyncClient.
 * Ce fichier n'importe aucun composant : c'est ce qui évite les imports circulaires.
 */

/** Clé du localStorage. */
export const KEY = "kasa-favoris"

/**
 * Favoris stockés.
 * @property owner id du compte propriétaire, ou null pour un visiteur
 * @property ids   ids des logements, du plus récent au plus ancien
 */
export type StoredFavorites = { owner: number | null, ids: string[] }

/** Aucun favori, pour un visiteur. */
export const EMPTY: StoredFavorites = { owner: null, ids: [] }

/**
 * Cache de getFavoritesInLocalStorage : dernière chaîne lue et l'objet qui lui correspond.
 * useSyncExternalStore exige le même objet tant que les données n'ont pas changé,
 * sinon il considère que le store change à chaque rendu et boucle.
 */
let lastRaw: string | null = null
let lastValue: StoredFavorites = EMPTY

/**
 * Lit les favoris dans le localStorage.
 * Renvoie le même objet tant que le contenu n'a pas changé (voir lastRaw / lastValue).
 *
 * @returns les favoris stockés, ou EMPTY si rien n'est enregistré ou si le contenu est invalide
 */
export function getFavoritesInLocalStorage(): StoredFavorites {
    const raw = localStorage.getItem(KEY)
    if (raw === lastRaw) return lastValue

    lastRaw = raw
    try {
        if (raw === null) {
            lastValue = EMPTY
        } else {
            lastValue = JSON.parse(raw)
            if (typeof lastValue === "object" && lastValue !== null) {
                if (!(
                    (lastValue.owner === null || Number.isInteger(lastValue.owner))
                    && (Array.isArray(lastValue.ids) && lastValue.ids.every((id) => typeof id === "string"))
                )) lastValue = EMPTY
            } else {
                lastValue = EMPTY
            }
        }
    } catch {
        lastValue = EMPTY
    }
    return lastValue
}

/**
 * Écrit les favoris et prévient cet onglet (événement storage) :
 * le navigateur ne prévient que les autres onglets.
 *
 * @param favorites favoris à enregistrer
 */
export function writeFavoriteInLocalStorage({ owner, ids }: StoredFavorites) {
    localStorage.setItem(KEY, JSON.stringify({ owner, ids }))
    window.dispatchEvent(new StorageEvent("storage", { key: KEY }))
}

/**
 * Abonnement de useSyncExternalStore à l'événement "storage" (cet onglet et les autres).
 *
 * @param callback appelée à chaque changement
 * @returns la fonction de désabonnement
 */
export function subscribeFavorites(callback: () => void) {
    const onStorage = (e: StorageEvent) => {
        if (e.key === KEY || e.key === null) callback()
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
}