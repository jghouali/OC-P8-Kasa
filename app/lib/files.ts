import { KasaError, KasaOk } from "./api"

/** Taille maximale d'une image, en octets (10 Mo). */
export const MAX_FILE_SIZE = 10 * 1024 * 1024 // = limite du backend
/** Types MIME d'image acceptés. */
export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"]

/**
 * Vérifie qu'une image est acceptable : non vide, 10 Mo maximum, format JPEG, PNG, WebP ou AVIF.
 *
 * @param file fichier à vérifier
 * @returns KasaOk si l'image est valide, sinon une KasaError qui explique pourquoi
 */
export function validateImage(file: File): KasaError | KasaOk {
    if (file.size === 0) return { error: `${file.name ? "" : "le "}${file.name || "Fichier"} est vide` }
    if (!ACCEPTED_TYPES.includes(file.type)) return { error: `${file.name} : format non accepté, (liste autorisée : JPEG, PNG, WebP, AVIF)` }
    if (file.size > MAX_FILE_SIZE) return { error: `${file.name} : 10 Mo maximum` }
    return { ok: true }
}

/**
 * Récupère les fichiers d'un champ du FormData : les valides dans files, les messages d'erreur dans errors.
 * Un input laissé vide est ignoré.
 *
 * @param formData données du formulaire
 * @param name     nom du champ fichier
 * @returns les fichiers valides et les messages d'erreur
 */
export function getFiles(formData: FormData, name: string): { files: File[], errors: string[] } {
    const files: File[] = []
    const errors: string[] = []

    for (const value of formData.getAll(name)) {
        if (!(value instanceof File)) { errors.push("Valeur invalide : un fichier est attendu"); continue }

        // Input laissé vide : le navigateur envoie un File sans nom et de taille 0
        if (value.name === "" && value.size === 0) continue

        const validation = validateImage(value)
        if ("error" in validation) errors.push(validation.error)
        else files.push(value)
    }

    return { files, errors }
}