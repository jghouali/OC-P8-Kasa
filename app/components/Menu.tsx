"use client"

import Logo from "./Logo";
import Icon from "./Icon";
import { Disclosure, DisclosureBody, DisclosureContent, DisclosureTrigger, Link, Separator } from "@heroui/react";
import { useState } from "react";

/**
 * En-tête du site : menu déroulant sur mobile, barre de navigation sur grand écran.
 *
 * @param className classes à ajouter
 */
export default function Menu({ className = "" }) {
    const [menuExpanded, setMenuExpanded] = useState(false)
    return (
        <header className={`w-full lg:max-w-195.5 bg-white lg:mx-auto py-2 lg:rounded-normal shadow-[0px_4px_4px_0px_rgba(182,182,182,0.05)] ${className}`}>
            <Logo variant="picto" className="block lg:hidden relative ml-4 my-4" />
            <div className="flex flex-row w-full justify-between items-center lg:hidden">
                <Disclosure isExpanded={menuExpanded} onExpandedChange={setMenuExpanded} className="w-full">
                    <DisclosureTrigger aria-label={menuExpanded ? "Fermer le menu" : "Ouvrir le menu"} className="absolute right-2 -top-15 z-10">
                        <Icon name="menu" className={`size-11.25 text-kasa-gris-dark ${menuExpanded ? "hidden" : ""}`} />
                        <Icon name="close" className={`size-11.25 text-kasa-gris-dark ${!menuExpanded ? "hidden" : ""}`} />
                    </DisclosureTrigger>
                    <DisclosureContent>
                        <DisclosureBody>
                            <nav aria-label="Menu principal" className="flex flex-col gap-7 pt-10">
                                <Link onPress={() => setMenuExpanded(false)} href="/" className="text-2xl font-normal text-foreground">
                                    Accueil
                                </Link>
                                <Separator />
                                <Link onPress={() => setMenuExpanded(false)} href="/a-propos" className="text-2xl font-normal text-foreground">
                                    À propos
                                </Link>
                                <Separator />
                                <Link onPress={() => setMenuExpanded(false)} href="/messages" className="text-2xl font-normal text-foreground">
                                    Messagerie
                                </Link>
                                <Separator />
                                <Link onPress={() => setMenuExpanded(false)} href="/favoris" className="text-2xl font-normal text-foreground">
                                    Favoris
                                </Link>
                                <Link onPress={() => setMenuExpanded(false)} href="/ajouter" className="button button--primary text-white h-9 w-50 mt-3 ">
                                    Ajouter un logement
                                </Link>
                            </nav>
                        </DisclosureBody>
                    </DisclosureContent>
                </Disclosure>
            </div>

            <nav aria-label="Menu principal" className="hidden lg:flex lg:px-25 flex-row justify-between items-center">

                {/* Menu de Gauche */}
                <div className="flex gap-7">
                    <Link href="/" className="text-sm font-normal text-foreground hover:font-bold hover:text-kasa-main-red">Accueil</Link>
                    <Link href="/a-propos" className="text-sm font-normal text-foreground hover:font-bold hover:text-kasa-main-red">À propos</Link>
                </div>

                {/* Bouton Logo */}
                <div className="relative group h-10">
                    <Link href="/" aria-label="Kasa, accueil">
                        <Logo />
                    </Link>
                </div>

                <Link href="/ajouter" aria-label="Ajouter un logement" className="text-sm font-normal text-kasa-main-red hover:font-bold hover:text-kasa-main-red">+ Ajouter un logement</Link>
                <div className="flex gap-2 items-center">
                    <Link href="/favoris" aria-label="Favoris" className="group">
                        <Icon name="favoris" className="text-kasa-main-red group-hover:stroke-[1.5]" />
                    </Link>
                    <span aria-hidden="true">
                        <Icon name="separator" className="text-kasa-main-red h-1.75 w-1" />
                    </span>
                    <Link href="/messages" aria-label="Messagerie" className="group">
                        <Icon name="messages" className="text-kasa-main-red group-hover:stroke-1" />
                    </Link>
                </div>
            </nav>
        </header>
    )
}