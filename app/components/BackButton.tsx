import Icon from "./Icon"
import Link from "next/link"

/**
 * Lien « retour », avec l'apparence d'un bouton secondaire, vers une page précise (pas vers l'historique).
 *
 * @param label texte du lien
 * @param to    chemin de destination
 * @example
 * <BackButton label="Retour aux annonces" to="/" />
 */
export default function BackButton({ label, to }: { label: string, to: string }) {
    return (
        <Link href={to} className="button button--secondary self-start">
            <Icon name="back" /> {label}
        </Link>
    )
}