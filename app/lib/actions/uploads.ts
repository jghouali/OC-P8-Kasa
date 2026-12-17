"use server"

import { apiUpload, KasaError, UploadPurpose, UploadResponse } from "../api"
import { validateImage } from "../files"

/**
 * Server Action : vérifie une image (type, taille) puis l'envoie à l'API.
 *
 * @param file       image à envoyer
 * @param purpose    usage de l'image (couverture, photo, avatar...)
 * @param propertyId id du logement auquel rattacher l'image (facultatif)
 * @returns les infos de l'upload (dont l'URL complète), ou une KasaError
 */
export async function uploadImage(file: File, purpose: UploadPurpose, propertyId?: string): Promise<UploadResponse | KasaError> {
    if (!(file instanceof File)) return { error: "Fichier invalide" }
    const validation = validateImage(file)
    if ("error" in validation) return validation

    const result = await apiUpload(file, purpose, propertyId)
    return result
}