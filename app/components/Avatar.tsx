import Image from "next/image";

/** Photo de l'interlocuteur, ou carré gris (comme la maquette) s'il n'en a pas. */
export default function Avatar({ picture, name, size = 32 }: { picture: string | null, name: string, size?: number }) {
    return picture
        ? <Image src={picture} alt="" width={size} height={size} className="shrink-0 rounded-md object-cover" style={{ width: size, height: size }} title={name} />
        : <div aria-hidden className="shrink-0 rounded-md bg-kasa-gris-dark/80" style={{ width: size, height: size }} />
}