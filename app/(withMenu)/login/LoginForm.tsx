"use client"

import { Button, Form, Link } from "@heroui/react";
import { GenericInput } from "@components/FormElement";
import { login } from "@actions/auth";
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";

/** Formulaire de connexion */
export default function LoginForm() {
    const [result, action, pending] = useActionState(login, { error: "" });

    const searchParams = useSearchParams();
    // ?reset=1 : arrivée depuis /recover après le changement de mot de passe
    const passwordReset = useSearchParams().get("reset") === "1";
    // ?validate= : arrivée depuis /validate quand le lien n'a pas fonctionné
    const validate = searchParams.get("validate");

    return (
        <>
            <div className="flex flex-col gap-5.5 w-full sm:w-90 sm:mx-auto">
                {passwordReset && <p role="status" className="text-sm text-center text-black">Mot de passe modifié : vous pouvez vous connecter.</p>}
                <Form id="login-form" aria-label="Formulaire de connexion" action={action} className="flex flex-col gap-5.5">
                    <GenericInput type="email" name="email" autoComplete="username" label="Adresse email" placeholder="john@example.com" isRequired className="gap-1"
                        validate={(value) => {
                            if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(value)) return "Entrez une adresse email valide";
                            return null;
                        }}
                    />

                    <GenericInput type="password" name="password" autoComplete="current-password" label="Mot de passe" placeholder="Entrez un mot de passe" isRequired className="gap-1" />
                </Form>

                {result.error && <p role="alert" className="text-sm text-center text-kasa-main-red">{result.error}</p>}
                {validate === "expired" && <p role="status" className="text-sm text-center text-black">Ce lien a expiré ou a déjà été utilisé. Connectez-vous : si votre compte n’est pas encore validé, vous recevrez un nouveau lien.</p>}
                {validate === "error" && <p role="alert" className="text-sm text-center text-kasa-main-red">La validation a échoué. Réessayez dans quelques instants.</p>}
            </div>


            <div className="flex flex-col gap-5.5 items-center">
                <Button form="login-form" type="submit" className="w-full max-w-57.5" isDisabled={pending}>{pending ? "Connexion..." : "Se connecter"}</Button>
                <div className="flex flex-col gap-3 items-center">
                    <Link href="/recover" className="text-sm font-normal text-center no-underline">Mot de passe oublié</Link>
                    <Link href="/register" className="text-sm font-normal text-center no-underline">Pas encore de compte ? <span className="font-medium">&nbsp; Inscrivez-vous</span></Link>
                </div>
            </div>
        </>
    )
}