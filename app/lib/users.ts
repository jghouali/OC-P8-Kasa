import { apiRequest } from "./api";

export type UserProfile = {
    id: number,
    role: "client" | "owner" | "admin",
    firstname: string,
    lastname: string,
    picture: string | null,
}

export async function getUserProfile(userId: number) {
    const result = await apiRequest<UserProfile>(`/api/users/${userId}`, { method: "GET", redirectOnUnauthorized: false })

    if ("error" in result) { return { error: result.error } }
    return result
}