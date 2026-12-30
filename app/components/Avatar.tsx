import Image from "next/image";

/**
 * Photo de l'interlocuteur, ou carré gris (comme la maquette) s'il n'en a pas.
 *
 * @param props         props du composant
 * @param props.picture URL de la photo, ou null
 * @param props.name    texte affiché au survol de la photo
 * @param props.size    côté en pixels (32 par défaut)
 */
export default function Avatar({ picture, name, size = 32 }: { picture: string | null, name?: string, size?: number }) {
    return picture
        ? <Image src={picture} width={size} height={size} className="shrink-0 rounded-md object-cover" style={{ width: size, height: size }} alt={name ?? ""} />
        : <div aria-hidden className="shrink-0 rounded-md bg-kasa-gris-dark/80" style={{ width: size, height: size }} />
}