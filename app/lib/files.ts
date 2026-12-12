import { KasaError, KasaOk } from "./api"

export const MAX_FILE_SIZE = 10 * 1024 * 1024 // = limite du backend
export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"]

/** Renvoie KasaError si l'image n'est pas valide ou KasaOk
 *  (taille entre 1 et 10Mo et format JPEG, PNG, WebP, AVIF) */
export function validateImage(file: File): KasaError | KasaOk {
    if (file.size === 0) return { error: `${file.name ? "" : "le "}${file.name || "Fichier"} est vide` }
    if (!ACCEPTED_TYPES.includes(file.type)) return { error: `${file.name} : format non accepté, (liste autorisée : JPEG, PNG, WebP, AVIF)` }
    if (file.size > MAX_FILE_SIZE) return { error: `${file.name} : 10 Mo maximum` }
    return { ok: true }
}

/** Récupère les fichiers d'un champ du FormData : les valides dans files, les messages d'erreur dans errors. */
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