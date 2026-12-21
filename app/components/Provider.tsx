"use client";

import { useRouter } from "next/navigation";
import { RouterProvider, Toast } from "@heroui/react";

/**
 * Fournisseurs côté client : routeur HeroUI branché sur le routeur Next, et zone des toasts.
 *
 * @param children contenu de la page
 */
export default function Providers({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    return (
        <RouterProvider navigate={router.push}>
            {children}
            <Toast.Provider placement="top" />
        </RouterProvider>
    )
}
