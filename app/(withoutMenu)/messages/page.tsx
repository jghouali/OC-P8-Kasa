import BackButton from "@components/BackButton";
import ConversationList, { ConversationListSkeleton } from "./ConversationList";
import { Suspense } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Messagerie", robots: { index: false, follow: false } }

/** Page de la messagerie, sans conversation ouverte. */
export default function MessagesPage() {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 w-full lg:h-dvh pt-2.5 lg:pt-0 pb-12 lg:pb-0 px-4 lg:px-0 lg:bg-white lg:rounded-[10px] lg:shadow-sm">
            <div className="flex flex-col gap-6 lg:gap-4 lg:p-3">
                <BackButton label="Retour" to="/" />
                <h1 className="text-[24px] lg:text-[32px] font-medium text-kasa-noir px-1">Messages</h1>
                <Suspense fallback={<ConversationListSkeleton />}>
                    <ConversationList />
                </Suspense>
            </div>
            <section className="hidden lg:flex col-span-2 items-center justify-center p-10 bg-kasa-light-orange">
                <p className="text-[14px] text-kasa-gris-dark">Sélectionnez une conversation pour afficher les messages.</p>
            </section>
        </div>
    )
}