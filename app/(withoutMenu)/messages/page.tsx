import BackButton from "@components/BackButton";
import ConversationList, { ConversationListSkeleton } from "./ConversationList";
import { Suspense } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Messagerie", robots: { index: false, follow: false } }

/** Page de la messagerie, sans conversation ouverte. */
export default function MessagesPage() {
    return (
        <div data-messagerie className="grid lg:grid-cols-[376px_1fr] w-full lg:h-dvh bg-white lg:rounded-[10px] lg:shadow-sm">
            <div className="flex flex-col gap-2 lg:gap-2 lg:pt-2.75 lg:pl-2">
                <BackButton label="Retour" to="/" className="ml-2 my-4" />
                <h1 className="text-[32px] text-left font-medium text-kasa-noir px-2.75">Messages</h1>
                <Suspense fallback={<ConversationListSkeleton />}>
                    <ConversationList />
                </Suspense>
            </div>
            <section className="hidden lg:flex items-center justify-center p-10 bg-kasa-light-orange">
                <p className="text-[14px] text-kasa-gris-dark">Sélectionnez une conversation pour afficher les messages.</p>
            </section>
        </div>
    )
}