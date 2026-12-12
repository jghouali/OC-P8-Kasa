"use server"

import { apiUpload, KasaError, UploadPurpose, UploadResponse } from "../api"
import { validateImage } from "../files"

export async function uploadImage(file: File, purpose: UploadPurpose, propertyId?: string): Promise<UploadResponse | KasaError> {
    if (!(file instanceof File)) return { error: "Fichier invalide" }
    const validation = validateImage(file)
    if ("error" in validation) return validation

    const result = await apiUpload(file, purpose, propertyId)
    return result
}