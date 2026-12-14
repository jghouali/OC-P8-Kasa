"use client"

import { Button, Form, TextArea, toast } from "@heroui/react";
import { useRef, useTransition } from "react";
import Icon from "../../components/Icon";
import { sendMessage } from "../../lib/actions/messages";

export default function MessageForm({ userId }: { userId: number }) {
    const [isPending, startTransition] = useTransition()
    const formRef = useRef<HTMLFormElement>(null)

    function submit(form: HTMLFormElement) {
        const content = new FormData(form).get("content")?.toString() ?? ""
        if (content.trim() === "") return

        startTransition(async () => {
            const result = await sendMessage(userId, content)
            if ("error" in result) toast.danger(result.error)
            else formRef.current?.reset()
        })
    }

    return (
        <Form
            ref={formRef}
            onSubmit={(e) => { e.preventDefault(); submit(e.currentTarget) }}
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
                // Entrée envoie, Maj + Entrée va à la ligne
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