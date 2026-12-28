"use client"

import { Button, Form, Link } from "@heroui/react"
import { GenericInput } from "@components/FormElement"
import { requestReset } from "@actions/auth"
import { useActionState } from "react"

/** Formulaire de demande du lien de réinitialisation. */
export default function RequestForm() {
    const [result, action, pending] = useActionState(requestReset, null)

    // Même message que l'adresse ait un compte ou non
    if (result && "ok" in result) {
        return (
            <div className="flex flex-col gap-5.5 items-center">
                <p role="status" className="text-sm text-center text-black sm:w-97.5">
                    Si un compte existe pour cette adresse, un lien vient de lui être envoyé. Il est valable 1 heure.
                    Pensez à regarder dans vos spams.
                </p>
                <Link href="/login" className="text-sm font-normal text-center no-underline">Retour à la connexion</Link>
            </div>
        )
    }

    return (
        <>
            <div className="flex flex-col gap-5.5 w-full sm:w-90 sm:mx-auto">
                <Form id="recover-form" aria-label="Demande de lien de réinitialisation" action={action} className="flex flex-col gap-5.5">
                    <GenericInput type="email" name="email" autoComplete="username" label="Adresse email" placeholder="john@example.com" isRequired className="gap-1"
                        validate={(value) => {
                            if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(value)) return "Entrez une adresse email valide";
                            return null;
                        }}
                    />
                </Form>

                {result && "error" in result && <p role="alert" className="text-sm text-center text-kasa-main-red">{result.error}</p>}
            </div>

            <div className="flex flex-col gap-5.5 items-center">
                <Button form="recover-form" type="submit" className="w-full max-w-57.5" isDisabled={pending}>{pending ? "Envoi..." : "Envoyer le lien"}</Button>
                <Link href="/login" className="text-sm font-normal text-center no-underline">Retour à la connexion</Link>
            </div>
        </>
    )
}