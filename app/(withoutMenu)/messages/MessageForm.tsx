"use client"

import { Button, Form, TextArea, toast } from "@heroui/react";
import { useTransition } from "react";
import Icon from "@components/Icon";
import { sendMessage } from "@actions/messages";

/**
 * Champ d'envoi d'un message. Entrée envoie, Maj + Entrée va à la ligne.
 * Le champ est vidé après l'envoi ; un toast s'affiche en cas d'erreur.
 *
 * @param userId id du destinataire
 */
export default function MessageForm({ userId }: { userId: number }) {
    const [isPending, startTransition] = useTransition()

    return (
        <Form
            onSubmit={(e) => {
                e.preventDefault()
                const form = e.currentTarget
                const content = String(new FormData(form).get("content") ?? "")
                if (content.trim() === "") return

                startTransition(async () => {
                    const result = await sendMessage(userId, content)
                    if ("error" in result) toast.danger(result.error)
                    else form.reset()
                })
            }}
            className="flex items-end gap-2 p-3 lg:p-4 bg-white border-t border-kasa-gris-light"
        >
            <label htmlFor="message-content" className="sr-only">Votre message</label>
            <TextArea
                id="message-content"
                name="content"
                placeholder="Envoyer un message"
                rows={2}
                maxLength={2000}
                required
                // Entrée envoie, Maj + Entrée va à la ligne ; rien n'est envoyé pendant une saisie IME (japonais, chinois...)
                onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                        e.preventDefault()
                        e.currentTarget.form?.requestSubmit()
                    }
                }}
                className="flex-1 resize-none text-[12px]"
            />
            <Button type="submit" isIconOnly isDisabled={isPending} aria-label="Envoyer le message" className="shrink-0">
                <Icon name="send" />
            </Button>
        </Form>
    )
}