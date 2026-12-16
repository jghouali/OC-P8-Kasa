import { apiRequest } from "./api";

/** Profil public d'un utilisateur. */
export type UserProfile = {
    id: number,
    role: "client" | "owner" | "admin",
    firstname: string,
    lastname: string,
    picture: string | null,
}

/**
 * Récupère le profil public d'un utilisateur.
 *
 * @param userId id de l'utilisateur
 * @returns le profil, ou une KasaError
 */
export async function getUserProfile(userId: number) {
    const result = await apiRequest<UserProfile>(`/api/users/${userId}`, { method: "GET", redirectOnUnauthorized: false })

    if ("error" in result) { return { error: result.error } }
    return result
}