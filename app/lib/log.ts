import "server-only"
import type { KasaError } from "./api"

type Level = "info" | "warn" | "error"

export const GENERIC_ERROR = "Une erreur est survenue. Réessayez dans quelques instants."

const MAX_DETAIL_LENGTH = 2000

/** Tronque les textes trop longs ; les autres valeurs (Error, objets) sont laissées telles quelles. */
function truncate(detail: unknown): unknown {
    if (typeof detail !== "string" || detail.length <= MAX_DETAIL_LENGTH) return detail
    return `${detail.slice(0, MAX_DETAIL_LENGTH)}... [${detail.length - MAX_DETAIL_LENGTH} caractères tronqués]`
}

/** Log serveur uniforme : [PREFIX] message */
export function kasaLog(level: Level, prefix: string, message: string, detail?: unknown) {
    console[level](`[${prefix}] ${message}`, truncate(detail ?? ""))
}

/** Erreur technique : détail dans les logs serveur, message générique pour l'utilisateur. */
export function technicalError(prefix: string, response: Response, detail: unknown): KasaError {
    kasaLog("error", prefix, `${response.status} ${response.url}`, detail)
    return { error: GENERIC_ERROR, status: response.status }
}