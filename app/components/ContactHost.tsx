"use client"

import { Button, Form, Label, TextArea, TextField, toast } from "@heroui/react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { sendMessage } from "@actions/messages";

/**
 * Premier message à l'hôte, écrit depuis la page du logement, puis redirection vers la conversation.
 *
 * @param props          props du composant
 * @param props.hostId   id de l'hôte
 * @param props.hostName nom de l'hôte, affiché dans le formulaire
 */
export default function ContactHost({ hostId, hostName }: { hostId: number, hostName: string }) {
    const [isOpen, setIsOpen] = useState(false)
    const [isPending, startTransition] = useTransition()
    const [message, setMessage] = useState("Bonjour, votre logement est-il disponible du... au... ?")
    const router = useRouter()

    if (!isOpen) {
        return <Button className="w-full font-medium" onPress={() => setIsOpen(true)}>Contacter l’hôte</Button>
    }

    return (
        <Form
            onSubmit={(e) => {
                e.preventDefault()
                startTransition(async () => {
                    const result = await sendMessage(hostId, message)
                    if ("error" in result) toast.danger(result.error)
                    else router.push(`/messages/${hostId}`)
                })
            }}
            className="flex flex-col gap-2"
        >
            <TextField name="content" isRequired autoFocus value={message} onChange={setMessage}>
                <Label className="text-[14px]">{`Votre message à ${hostName}`}</Label>
                <TextArea rows={4} maxLength={2000} className="text-[12px]" />
            </TextField>
            <div className="flex gap-2">
                <Button variant="secondary" className="flex-1" onPress={() => setIsOpen(false)}>Annuler</Button>
                <Button type="submit" className="flex-1" isDisabled={isPending}>{isPending ? "Envoi..." : "Envoyer"}</Button>
            </div>
        </Form>
    )
}