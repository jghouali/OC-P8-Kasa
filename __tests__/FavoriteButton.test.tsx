import "@testing-library/jest-dom/vitest"
import { beforeEach, describe, expect, test, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import FavoriteButton from "@/app/components/FavoriteButton"
import { addPropertyToFavorite, removePropertyFromFavorite } from "@/app/lib/actions/properties"

vi.mock("@/app/lib/actions/properties", () => ({
    addPropertyToFavorite: vi.fn(async () => ({ ok: true })),
    removePropertyFromFavorite: vi.fn(async () => ({ ok: true })),
}))

let user: ReturnType<typeof userEvent.setup>

describe("FavoriteButton : Affichage", () => {

    test("affiche un bouton dont le nom contient le titre du logement", () => {
        render(<FavoriteButton isFavorite={false} id="12abc34" title="Titre Test" />)

        expect(screen.getAllByRole("button")).toHaveLength(1)
        expect(screen.getByRole("button", { name: "Ajouter Titre Test aux favoris" })).toBeInTheDocument()
    })


    test("avec isFavorite=false, affiche le bouton avec le coeur gris (classe text-[#868686] )", () => {
        render(
            <FavoriteButton isFavorite={false} id="12abc34" title={"Titre Test"} />
        )

        expect(
            screen.getByRole("button").children[0]
        ).toHaveClass("text-[#868686]")
    })

    test("avec isFavorite=true, affiche le bouton avec le coeur rouge (class text-kasa-main-red )", () => {
        render(
            <FavoriteButton isFavorite={true} id="12abc34" title={"Titre Test"} />
        )

        expect(
            screen.getByRole("button").children[0]
        ).toHaveClass("text-kasa-main-red")
    })

    test("survol du bouton : la classe group-hover:text-kasa-main-red (rouge) est présente", () => {
        render(
            <FavoriteButton isFavorite={false} id="12abc34" title={"Titre Test"} />
        )

        expect(
            screen.getByRole("button")
        ).toHaveClass("group")
        expect(
            screen.getByRole("button").children[0]
        ).toHaveClass("group-hover:text-kasa-main-red")
    })
})

describe("FavoriteButton : Comportement", () => {
    beforeEach(() => {
        user = userEvent.setup()
        vi.clearAllMocks()
    })

    test("Au clic, avec isFavorite=false : la fonction addPropertyToFavorite() est appelé avec l'ID de la propriété", async () => {
        render(
            <FavoriteButton isFavorite={false} id="12abc34" title={"Titre Test"} />
        )
        await user.click(screen.getByRole("button"))

        expect(
            addPropertyToFavorite
        ).toHaveBeenCalledWith("12abc34")
    })

    test("Au clic, avec isFavorite=true : la fonction removePropertyFromFavorite() est appelé avec l'ID de la propriété", async () => {
        render(
            <FavoriteButton isFavorite={true} id="12abc34" title={"Titre Test"} />
        )
        await user.click(screen.getByRole("button"))

        expect(
            removePropertyFromFavorite
        ).toHaveBeenCalledWith("12abc34")
    })

    test("Au clic, avec isFavorite=false : le bouton se désactive en attendant l'action", async () => {
        // promesse contrôlée : l'action reste "en cours" jusqu'à resolve()
        let resolve!: (value: { ok: true }) => void
        vi.mocked(addPropertyToFavorite).mockImplementationOnce(
            () => new Promise((r) => { resolve = r })
        )
        render(<FavoriteButton isFavorite={false} id="12abc34" title={"Titre Test"} />)
        await user.click(screen.getByRole("button"))

        expect(screen.getByRole("button")).toBeDisabled()

        // l'action se termine : le bouton redevient cliquable
        resolve({ ok: true })
        await vi.waitFor(() => expect(screen.getByRole("button")).toBeEnabled())
    })

    test("Au clic, avec isFavorite=true : le bouton se désactive en attendant l'action", async () => {
        // promesse contrôlée : l'action reste "en cours" jusqu'à resolve()
        let resolve!: (value: { ok: true }) => void
        vi.mocked(removePropertyFromFavorite).mockImplementationOnce(
            () => new Promise((r) => { resolve = r })
        )
        render(<FavoriteButton isFavorite={true} id="12abc34" title={"Titre Test"} />)
        await user.click(screen.getByRole("button"))

        expect(screen.getByRole("button")).toBeDisabled()

        // l'action se termine : le bouton redevient cliquable
        resolve({ ok: true })
        await vi.waitFor(() => expect(screen.getByRole("button")).toBeEnabled())
    })
})