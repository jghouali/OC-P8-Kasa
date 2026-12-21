import "server-only"
import jwt from "jsonwebtoken"
import { cookies } from "next/headers"
import { connection } from "next/server"

const secret = process.env.JWT_SECRET
if (!secret) throw new Error("JWT_SECRET manquant dans .env")

/**
 * Données de l'utilisateur contenues dans le JWT de session.
 * @property exp date d'expiration du token, en secondes depuis l'epoch
 */
export type SessionUser = {
    id: number,
    role: "client" | "owner" | "admin",
    firstname: string,
    lastname: string,
    email: string | null,
    picture: string | null,
    exp: number,
}

/**
 * Vérifie que le payload a bien la forme d'un SessionUser.
 *
 * @param payload contenu décodé du JWT
 * @returns le payload typé
 * @throws {Error} "Session invalide" si un champ manque ou n'a pas le bon type
 */
function isSessionUser(payload: unknown): SessionUser {
    if (typeof payload !== "object" || payload === null) throw new Error("Session invalide")

    // si un champ est manquant alors payload invalide
    if (!(
        "id" in payload
        && "firstname" in payload
        && "lastname" in payload
        && "email" in payload
        && "picture" in payload
        && "exp" in payload
        && "role" in payload)) throw new Error("Session invalide")

    // si un champ n'est pas du bon format alors payload invalide
    if (!(typeof payload.id === "number"
        && typeof payload.firstname === "string"
        && typeof payload.lastname === "string"
        && (typeof payload.email === "string" || payload.email === null)
        && (typeof payload.picture === "string" || payload.picture === null)
        && typeof payload.exp === "number"
        && (payload.role === "client" || payload.role === "owner" || payload.role === "admin"))) throw new Error("Session invalide")

    return payload as SessionUser
}

/**
 * Récupère le token du cookie de session, s'il est signé et pas expiré.
 *
 * @returns le token, ou null
 */
export async function getToken(): Promise<string | null> {
    const token = (await cookies()).get("token")?.value
    if (!token) return null
    await connection()
    return verifySession(token) ? token : null
}

/**
 * Récupère l'utilisateur connecté, d'après le token du cookie de session.
 *
 * @returns l'utilisateur, ou null s'il n'y a pas de session valide
 */
export async function getSessionUser(): Promise<SessionUser | null> {
    const token = await getToken()
    if (!token) return null

    return verifySession(token) || null
}

/**
 * Vérifie la signature et l'expiration du token.
 *
 * @param token JWT à vérifier
 * @returns l'utilisateur contenu dans le token, ou false s'il est invalide
 */
export function verifySession(token: string): SessionUser | false {
    try {
        return isSessionUser(jwt.verify(token, secret!))
    } catch (e) {
        console.error(`[getToken] Token verification failed`, e);
        return false
    }
}

/**
 * Crée le cookie de session (httpOnly) : il expire en même temps que le JWT.
 *
 * @param token JWT renvoyé par l'API
 * @returns false si le token est invalide (aucun cookie posé), sinon rien
 */
export async function setSessionCookie(token: string): Promise<void | false> {
    const session = verifySession(token);
    if (!session) return false;

    (await cookies()).set({
        name: "token",
        value: token,
        httpOnly: true,
        path: "/",
        maxAge: session.exp - Math.floor(Date.now() / 1000),
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
    })
}