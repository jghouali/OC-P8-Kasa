import Icon from "./Icon"
import Link from "next/link"

/**
 * Lien « retour », avec l'apparence d'un bouton secondaire, vers une page précise (pas vers l'historique).
 *
 * @param props           props du composant
 * @param props.label     texte du lien
 * @param props.to        chemin de destination
 * @param props.className classes à ajouter
 * @example
 * <BackButton label="Retour aux annonces" to="/" />
 */
export default function BackButton({ label, to, className = "" }: { label: string, to: string, className?: string }) {
    return (
        <Link href={to} className={`button button--secondary self-start ${className}`} >
            <Icon name="back" /> {label}
        </Link >
    )
}