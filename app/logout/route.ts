import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/**
 * GET /logout : supprime le cookie de session et redirige vers /login.
 *
 * @param request requête entrante (sert à construire l'URL de redirection)
 */
export async function GET(request: Request) {
    (await cookies()).delete("token");
    // redirection relative : derrière nginx, request.url contient l'adresse interne (localhost:4000)
    redirect("/login");
}
