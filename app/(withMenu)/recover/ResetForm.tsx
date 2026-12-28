"use client"

import { Button, Form, Link } from "@heroui/react"
import { GenericInput } from "@components/FormElement"
import { resetPassword } from "@actions/auth"
import { useActionState } from "react"

/**
 * Formulaire de choix du nouveau mot de passe.
 *
 * @param token jeton reçu dans le lien du mail
 */
export default function ResetForm({ token }: { token: string }) {
    const [result, action, pending] = useActionState(resetPassword, { error: "" })

    return (
        <>
            <div className="flex flex-col gap-5.5 w-full sm:w-90 sm:mx-auto">
                <Form id="reset-form" aria-label="Choix du nouveau mot de passe" action={action} className="flex flex-col gap-5.5">
                    <input type="hidden" name="token" value={token} />
                    <GenericInput type="password" name="password" autoComplete="new-password" label="Nouveau mot de passe" placeholder="6 caractères minimum" isRequired minLength={6} className="gap-1" />
                </Form>

                {result.error && (
                    <p role="alert" className="text-sm text-center text-kasa-main-red">
                        {result.error} {result.error.startsWith("Ce lien") && <Link href="/recover" className="text-sm">Nouveau lien</Link>}
                    </p>
                )}
            </div>

            <div className="flex flex-col gap-5.5 items-center">
                <Button form="reset-form" type="submit" className="w-full max-w-57.5" isDisabled={pending}>{pending ? "Enregistrement..." : "Changer le mot de passe"}</Button>
            </div>
        </>
    )
}