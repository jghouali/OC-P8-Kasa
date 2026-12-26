import { NextRequest, NextResponse } from "next/server"
import { verifySession } from "./app/lib/session"

/**
 * Proxy Next exécuté avant chaque page :
 * - session valide sur /login, /register ou /recover : redirection vers /
 * - pas de session valide sur /ajouter ou /messages (et leurs sous-pages) : redirection vers /login
 * - token invalide ou expiré : le cookie est supprimé
 *
 * @param request requête entrante
 * @returns la redirection, ou NextResponse.next() pour continuer
 */
export function proxy(request: NextRequest) {
    const token = request.cookies.get("token")?.value;
    const verifiedSession = token ? verifySession(token) : false;

    // pages qui demandent une session (sous-pages comprises)
    const isProtected = ["/ajouter", "/messages"];
    // pages réservées aux visiteurs non connectés
    const isGuestOnly = ["/login", "/register", "/recover"];

    // on a une session valide mais on demande une page isGuestOnly, on redirige vers /
    if (verifiedSession && isGuestOnly.includes(request.nextUrl.pathname)) return NextResponse.redirect(new URL("/", request.url));

    // on demande une page protégée sans session valide
    const needsSession = isProtected.some((path) => request.nextUrl.pathname === path || request.nextUrl.pathname.startsWith(`${path}/`))
    const response = !verifiedSession && needsSession
        ? NextResponse.redirect(new URL("/login", request.url))
        : NextResponse.next();

    // token invalide ou expiré : on le supprime
    if (token && !verifiedSession) response.cookies.delete("token");
    return response;
}

/** Routes concernées par le proxy : tout sauf /api, les fichiers statiques et les images Next. */
export const config = {
    matcher: [
        // Exclusion de /api, du contenu statique, du favicon, etc...
        '/((?!api|_next/static|favicon\\.ico|\\.well-known|_next/image).*)',
    ],
}