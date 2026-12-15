"use client"

import { Button } from "@heroui/react"
import { useRouter } from "next/navigation"
import Icon from "./Icon"

export default function BackButton({ label, to }: { label: string, to: string }) {
    const router = useRouter()
    return (
        <Button variant="secondary" type="button" onClick={() => router.push(to)} className="self-start">
            <Icon name="back" /> {label}
        </Button>
    )
}