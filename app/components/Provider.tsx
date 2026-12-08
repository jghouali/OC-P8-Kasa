"use client";

import { useRouter } from "next/navigation";
import { RouterProvider, Toast } from "@heroui/react";

export default function Providers({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    return (
        <RouterProvider navigate={router.push}>
            {children}
            <Toast.Provider placement="top" />
        </RouterProvider>
    )
}
