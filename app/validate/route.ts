import type { NextRequest } from "next/server"
import { redirect } from "next/navigation"
import { apiRequest, type AuthResponse } from "@lib/api"
import { setSessionCookie } from "@lib/session"

/**
 * GET /validate?token= : valide le compte, pose le cookie de session et redirige vers /.
 * En cas d'échec, redirige vers /login?validate=expired ou /login?validate=error.
 *
 * @param request requête entrante (jeton reçu par mail dans ?token=)
 */
export async function GET(request: NextRequest) {
    const token = request.nextUrl.searchParams.get("token") ?? ""

    const result = await apiRequest<AuthResponse>("/auth/validate", {
        method: "POST",
        body: { token },
        redirectOnUnauthorized: false,
    })

    if ("error" in result) redirect(result.status === 400 ? "/login?validate=expired" : "/login?validate=error")
    if (await setSessionCookie(result.token) === false) redirect("/login?validate=error")

    redirect("/")
}