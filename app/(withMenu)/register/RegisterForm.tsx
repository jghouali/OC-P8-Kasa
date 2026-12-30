"use client"

import { Button, Form } from "@heroui/react"
import Link from "next/link"
import { useActionState } from "react"
import { CGUInput, GenericInput } from "@components/FormElement"
import { register } from "@actions/auth"

/** Type de compte qu'on peut créer à l'inscription. */
export type Role = "client" | "owner"

/**
 * Formulaire d'inscription (champs et liens), affiché dans la carte de la page.
 *
 * @param role type de compte créé, envoyé dans un champ caché
 */
export default function RegisterForm({ role }: { role: Role }) {
    const [state, action, pending] = useActionState(register, null)

    // Compte créé : le message remplace le formulaire, pour éviter un second envoi
    if (state && "ok" in state) {
        return (
            <div className="flex flex-col gap-5.5 items-center">
                <p role="status" className="text-sm text-center text-black sm:w-97.5">
                    Votre compte est créé. Pour le valider, ouvrez le lien que nous venons de vous envoyer par e-mail.
                    Il est valable 1 heure. Pensez à regarder dans vos spams.
                </p>
                <Link href="/login" className="text-sm font-normal text-center no-underline text-kasa-main-red">Retour à la connexion</Link>
            </div>
        )
    }

    return (
        <>
            <Form id="register-form" aria-label="Formulaire d'inscription" action={action} className="flex flex-col gap-5.5 w-full sm:w-90 sm:mx-auto">
                <input type="hidden" name="role" value={role} />

                <GenericInput name="lastname" autoComplete="family-name" label="Nom" placeholder="Doe" isRequired className="gap-1" minLength={2} />

                <GenericInput name="firstname" autoComplete="given-name" label="Prénom" placeholder="John" isRequired className="gap-1" minLength={2} />

                <GenericInput type="email" name="email" autoComplete="email" label="Adresse email" placeholder="john@example.com" isRequired className="gap-1" />

                <GenericInput name="password" autoComplete="new-password" label="Mot de passe" placeholder="Entrez un mot de passe" isRequired minLength={8} type="password" className="gap-1"
                    validate={(value) => {
                        if (value.length < 8) return "Le mot de passe doit contenir au moins 8 caractères";
                        if (!/[A-Z]/.test(value)) return "Le mot de passe doit contenir au moins une majuscule";
                        if (!/[0-9]/.test(value)) return "Le mot de passe doit contenir au moins un nombre";
                        return null;
                    }} />

                <CGUInput name="accept" isRequired className="flex flex-row gap-1" />

                {state && "error" in state && <p role="alert" className="text-sm text-center text-kasa-main-red">{state.error}</p>}
            </Form>
            <div className="flex flex-col gap-5.5 items-center">
                <Button form="register-form" type="submit" className="w-full max-w-57.5" isDisabled={pending}>{pending ? "Inscription..." : "S’inscrire"}</Button>
                <Link href="/register" className="text-sm font-normal text-center no-underline text-kasa-main-red">Changer de type de compte</Link>
                <Link href="/login" className="text-sm font-normal text-center no-underline text-kasa-main-red">Déjà membre ? Se connecter</Link>
            </div>
        </>
    )
}
