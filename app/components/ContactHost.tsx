"use client"

import { Button, Form, Label, TextArea, TextField, toast } from "@heroui/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { sendMessage } from "../lib/actions/messages";

/**
 * contact : ouvre la conversation avec l'hôte dans la messagerie (vide si aucun échange).
 * message : premier message écrit depuis la page du logement, puis redirection vers la conversation.
 */
export default function ContactHost({ type, hostId, hostName }: { type: "message" | "contact", hostId: number, hostName: string }) {
    const [isOpen, setIsOpen] = useState(false)
    const [isPending, startTransition] = useTransition()
    const [message, setMessage] = useState("Bonjour, votre logement est-il disponible du... au... ?")
    const router = useRouter()

    if (type === "contact") {
        return <Link href={`/messages/${hostId}`} className="button button--primary w-full">Contacter l’hôte</Link>
    }

    if (!isOpen) {
        return <Button className="w-full" onPress={() => setIsOpen(true)}>Envoyer un message</Button>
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
                <Button type="button" variant="secondary" className="flex-1" onPress={() => setIsOpen(false)}>Annuler</Button>
                <Button type="submit" className="flex-1" isDisabled={isPending}>{isPending ? "Envoi..." : "Envoyer"}</Button>
            </div>
        </Form>
    )
}