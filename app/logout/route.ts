import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

/**
 * GET /logout : supprime le cookie de session et redirige vers /login.
 *
 * @param request requête entrante (sert à construire l'URL de redirection)
 */
export async function GET(request: NextRequest) {
    (await cookies()).delete("token");
    return NextResponse.redirect(new URL("/login", request.url));
}
