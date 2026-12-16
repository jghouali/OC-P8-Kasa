"use client"

import type { ReactNode } from "react"
import Image, { getImageProps } from "next/image"
import { useEffect, useEffectEvent, useRef, useState } from "react"
import { Button, Modal } from "@heroui/react"
import Icon from "@/app/components/Icon"
import { flushSync } from "react-dom"

/** Boutons ronds du zoom (fermer, précédent, suivant). */
const ROUND_BUTTON = "absolute p-0 rounded-full bg-kasa-main-red/30 hover:bg-kasa-main-red/80 shadow text-white"

/** Attribut sizes de la photo agrandie. */
const ZOOM_SIZES = "(min-width: 1024px) 60vw, 90vw"

/**
 * Précharge une photo à la taille du zoom, en priorité basse, sans l'afficher.
 * Utilise les mêmes URL que <Image> (via getImageProps) pour que le cache serve.
 *
 * @param src URL de la photo
 */
function preloadZoomImage(src: string) {
    const { props } = getImageProps({ src, alt: "", width: 1600, height: 1200, sizes: ZOOM_SIZES })

    const img = new window.Image()
    img.fetchPriority = "low"
    img.sizes = props.sizes ?? ""
    img.srcset = props.srcSet ?? ""
    img.src = props.src
}

/**
 * Galerie des photos d'un logement : une grande photo et jusqu'à 4 petites.
 * - défilement automatique toutes les 5 secondes (en pause pendant le zoom)
 * - clic sur la grande photo : zoom plein écran
 * - en zoom (modale HeroUI) : flèches gauche/droite pour naviguer, Échap ou clic sur le fond pour fermer
 *
 * @param pictures URL des photos
 */
export default function Carroussel({ pictures }: { pictures: Array<string> }): ReactNode {
    const [position, setPosition] = useState(0)
    const [zoomed, setZoomed] = useState(false)
    const [direction, setDirection] = useState<"previous" | "next" | null>(null)

    // Bouton qui ouvre le zoom : le focus y revient à la fermeture (navigation au clavier)
    const openButtonRef = useRef<HTMLButtonElement>(null)

    const showPrevious = () => {
        setDirection("previous")
        setPosition((prev) => (prev - 1 + pictures.length) % pictures.length)
    }
    const showNext = () => {
        setDirection("next")
        setPosition((prev) => (prev + 1) % pictures.length)
    }

    // showPrevious et showNext sont recréées à chaque rendu : useEffectEvent permet aux useEffects
    // d'appeler leur dernière version sans les mettre dans leurs dépendances
    const onZoomKeyDown = useEffectEvent((e: KeyboardEvent) => {
        if (e.key === "ArrowLeft") showPrevious()
        if (e.key === "ArrowRight") showNext()
    })

    // avec transition de vue si le navigateur la connaît, sinon changement direct.
    // flushSync : React applique tout de suite le changement d'état de showNext, pendant la transition
    const onTick = useEffectEvent(() => document.startViewTransition
        ? document.startViewTransition(() => flushSync(showNext))
        : showNext())

    // le bouton d'ouverture a pu être remplacé si on a changé de photo : on vise le bouton actuel
    const focusOpenButton = useEffectEvent(() => openButtonRef.current?.focus())

    // Pendant le zoom : flèches gauche/droite, écoutées sur le document car React Aria
    // ne transmet pas onKeyDown au dialog (il garde le clavier pour Échap et Tab).
    // À la fermeture : le focus revient au bouton d'ouverture (la page n'est alors plus inerte).
    useEffect(() => {
        if (!zoomed) return
        document.addEventListener("keydown", onZoomKeyDown)
        return () => {
            document.removeEventListener("keydown", onZoomKeyDown)
            focusOpenButton()
        }
    }, [zoomed])

    // Rotation automatique
    useEffect(() => {
        if (pictures.length <= 1 || zoomed) return
        const timer = setInterval(onTick, 5000)

        //on nettoie
        return () => clearInterval(timer)
    }, [pictures.length, zoomed])

    // une fois la page affichée : précharge toutes les photos à la taille du zoom, sans gêner le reste
    useEffect(() => {
        pictures.forEach(preloadZoomImage)
    }, [pictures])

    // indices des photos affichées (5 au plus), à partir de la photo courante
    const visible = pictures.slice(0, 5).map((_, i) => (position + i) % pictures.length)

    return (
        <>
            <div className="grid grid-cols-4 gap-2.5 lg:col-span-2 lg:grid-rows-2 lg:h-89.5">

                {
                    // on map les 5 photos visibles à notre grid Carroussel, l'index 0 occupe plus de place
                    visible.map((pictureIndex, i) => {
                        const image = (
                            <Image
                                src={pictures[pictureIndex]}
                                alt={`Photo ${pictureIndex + 1} du logement`}
                                width={800}
                                height={600}
                                sizes={i === 0
                                    ? "(min-width: 1024px) 33vw, 100vw"
                                    : "(min-width: 1024px) 17vw, 25vw"}
                                // lazy loading se charge au dernier moment quand on en a besoin,
                                // eager loading se charge tout de suite
                                loading={i === 0 ? "eager" : "lazy"}
                                fetchPriority={i === 0 ? "high" : "auto"}
                                className="size-full object-cover"
                            />
                        )

                        // viewTransitionName unique par photo : pendant startViewTransition (onTick), le navigateur
                        // reconnaît chaque photo avant/après et la fait glisser vers sa nouvelle case
                        return (
                            <div
                                key={pictureIndex}
                                style={{ viewTransitionName: `photo-${pictureIndex}` }}
                                className={
                                    "overflow-hidden rounded-md lg:min-h-0 lg:aspect-auto " +
                                    (i === 0
                                        ? "col-span-4 aspect-6/7 lg:col-span-2 lg:row-span-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-kasa-main-red"
                                        : "aspect-4/5")
                                }
                            >
                                {i === 0 ? (
                                    <button
                                        ref={openButtonRef}
                                        type="button"
                                        onClick={() => { setDirection(null); setZoomed(true) }}
                                        aria-label="Agrandir la photo"
                                        className="size-full cursor-zoom-in outline-none"
                                    >
                                        {image}
                                    </button>
                                ) : image}
                            </div>
                        )
                    })}
            </div>

            {/* Photo agrandie : la modale HeroUI (React Aria) garde le focus dedans,
                rend le reste de la page inerte, bloque le défilement et ferme sur Échap */}
            <Modal.Backdrop
                isOpen={zoomed}
                onOpenChange={setZoomed}
                className="bg-black/60"
            >
                <Modal.Container size="full" className="w-full">
                    <Modal.Dialog
                        aria-label="Photos du logement en plein écran"
                        // ferme seulement si on clique sur le fond, pas sur la photo ou les boutons
                        onClick={(e) => { if (e.target === e.currentTarget) setZoomed(false) }}
                        className="size-full flex-row justify-center items-center p-0 rounded-none bg-transparent shadow-none cursor-zoom-out"
                    >
                        {/* slot="close" : ferme la modale. autoFocus : à l'ouverture, le focus va sur Fermer */}
                        <Button
                            slot="close"
                            isIconOnly
                            autoFocus
                            aria-label="Fermer"
                            className={`${ROUND_BUTTON} top-4 right-4 size-10`}
                        >
                            <Icon name="close" className="size-5" />
                        </Button>

                        {/* Tailwind s'occupe des transitions gauche, droite, on lui passe juste la bonne classe correspondant à la direction */}
                        <Image
                            key={position}
                            src={pictures[position]}
                            alt={`Photo ${position + 1} du logement, agrandie`}
                            width={1600}
                            height={1200}
                            sizes={ZOOM_SIZES}
                            className={
                                "w-auto h-auto max-w-[90vw] lg:max-w-[60vw] max-h-[85vh] rounded-lg shadow-2xl cursor-default " +
                                (direction === "next" ? "animate-page-next" : direction === "previous" ? "animate-page-previous" : "")
                            }
                        />

                        {pictures.length > 1 && (
                            <>
                                <Button
                                    isIconOnly
                                    onPress={showPrevious}
                                    aria-label="Photo précédente"
                                    className={`${ROUND_BUTTON} left-1/4 top-1/2 -translate-y-1/2 size-12`}
                                >
                                    <Icon name="back" className="size-10" />
                                </Button>
                                <Button
                                    isIconOnly
                                    onPress={showNext}
                                    aria-label="Photo suivante"
                                    className={`${ROUND_BUTTON} right-1/4 top-1/2 -translate-y-1/2 size-12`}
                                >
                                    <Icon name="back" className="rotate-180 size-10" />
                                </Button>
                                <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white text-sm">
                                    {position + 1} / {pictures.length}
                                </p>
                            </>
                        )}
                    </Modal.Dialog>
                </Modal.Container>
            </Modal.Backdrop>
        </>
    )
}