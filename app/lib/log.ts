import "server-only"
import type { KasaError } from "./api"

/** Niveau de log, qui correspond à la méthode de console utilisée. */
export type Level = "info" | "warn" | "error"

/** Message montré à l'utilisateur quand le détail de l'erreur doit rester côté serveur. */
export const GENERIC_ERROR = "Une erreur est survenue. Réessayez dans quelques instants."

/** Longueur maximale d'un détail texte dans les logs. */
const MAX_DETAIL_LENGTH = 2000

/**
 * Tronque les textes trop longs ; les autres valeurs (Error, objets) sont laissées telles quelles.
 *
 * @param detail valeur à logger
 * @returns la valeur, tronquée si c'est un texte trop long
 */
function truncate(detail: unknown): unknown {
    if (typeof detail !== "string" || detail.length <= MAX_DETAIL_LENGTH) return detail
    return `${detail.slice(0, MAX_DETAIL_LENGTH)}... [${detail.length - MAX_DETAIL_LENGTH} caractères tronqués]`
}

/**
 * Log serveur uniforme : [PREFIX] message
 *
 * @param level   niveau du log
 * @param prefix  origine du message, ex. "API"
 * @param message message court
 * @param detail  détail facultatif (texte tronqué, Error, objet...)
 * @example
 * kasaLog("error", "API", "500 /api/properties", body)
 */
export function kasaLog(level: Level, prefix: string, message: string, detail?: unknown) {
    console[level](`[${prefix}] ${message}`, truncate(detail ?? ""))
}

/**
 * Erreur technique : détail dans les logs serveur, message générique pour l'utilisateur.
 *
 * @param prefix   origine de l'erreur, ex. "API"
 * @param response réponse HTTP en cause (statut et URL vont dans le log)
 * @param detail   détail à logger, ex. le corps de la réponse
 * @returns une KasaError avec GENERIC_ERROR et le statut HTTP
 */
export function technicalError(prefix: string, response: Response, detail: unknown): KasaError {
    kasaLog("error", prefix, `${response.status} ${response.url}`, detail)
    return { error: GENERIC_ERROR, status: response.status }
}