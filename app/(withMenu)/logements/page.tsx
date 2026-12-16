import { redirect } from "next/navigation"

/** /logements n'a pas de page à elle : la liste des logements est sur l'accueil. */
export default function LogementsPage() {
    redirect("/")
}