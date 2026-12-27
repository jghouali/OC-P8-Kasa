import "@testing-library/jest-dom/vitest"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import FavoriteButton from "@components/FavoriteButton"
import { addPropertyToFavorite, removePropertyFromFavorite, syncFavorites } from "@actions/properties"
import FavoritesSyncClient from "@components/FavoriteSyncClient"
import { useSyncExternalStore } from "react"
import { FavoritesContext, SessionContext } from "@components/Provider"
import { getFavoritesInLocalStorage, subscribeFavorites } from "@lib/favorites-store"

vi.mock("@actions/properties", () => ({
    addPropertyToFavorite: vi.fn(async () => ({ ok: true })),
    removePropertyFromFavorite: vi.fn(async () => ({ ok: true })),
    syncFavorites: vi.fn(async ({ ids }) => ["z", "y", "x", ...ids]),
}))

const KEY = "kasa-favoris"
const ID = "12abc34"

function TestProvider({ userId, children }: { userId?: number | null, children: React.ReactNode }) {
    const favorites = useSyncExternalStore(subscribeFavorites, getFavoritesInLocalStorage, () => null)

    return <SessionContext value={[userId, () => { }]}>
        <FavoritesContext value={favorites}>
            {children}
        </FavoritesContext>
    </SessionContext>
}

/** Prépare le localStorage puis affiche le bouton dans le Provider. */
function renderButton(userId: number | null | undefined = null, stored: { owner: number | null | undefined, ids: string[] } = { owner: null, ids: [] }) {
    localStorage.setItem(KEY, JSON.stringify(stored))
    return render(<TestProvider userId={userId}><FavoriteButton id={ID} title="Titre Test" /></TestProvider>)
}

/** Contenu du localStorage. */
const getStored = () => JSON.parse(localStorage.getItem(KEY) ?? "null")

let user: ReturnType<typeof userEvent.setup>

beforeEach(() => {
    user = userEvent.setup()
    vi.clearAllMocks()
})
afterEach(() => localStorage.clear())

describe("FavoriteButton : Affichage", () => {
    test("affiche un bouton dont le nom contient le titre du logement", () => {
        renderButton()
        expect(screen.getAllByRole("button")).toHaveLength(1)
        expect(screen.getByRole("button")).toHaveAccessibleName("Ajouter Titre Test aux favoris")
    })

    test("logement absent du localStorage : cœur gris, aria-pressed=false", () => {
        renderButton()
        expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "false")
        expect(screen.getByRole("button").children[0]).toHaveClass("text-[#868686]")
    })

    test("logement présent dans le localStorage : coeur rouge, aria-pressed=true", () => {
        renderButton(null, { owner: null, ids: [ID] })
        expect(screen.getByRole("button", { name: "Retirer Titre Test des favoris" })).toHaveAttribute("aria-pressed", "true")
        expect(screen.getByRole("button").children[0]).toHaveClass("group-hover:text-kasa-main-red")
    })

    test("survol du bouton : la classe group-hover:text-kasa-main-red (rouge) est présente", () => {
        renderButton()
        expect(screen.getByRole("button")).toHaveClass("group")
        expect(screen.getByRole("button").children[0]).toHaveClass("group-hover:text-kasa-main-red")
    })

    test("localStorage qui n'est pas du JSON : aucun favori, pas d'erreur", () => {
        localStorage.setItem(KEY, "{pas du json")
        render(<TestProvider><FavoriteButton id={ID} title="Titre Test" /></TestProvider>)
        expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "false")
    })

    test("localStorage au mauvais format : aucun favori, pas d'erreur", () => {
        localStorage.setItem(KEY, JSON.stringify({ owner: null, ids: ID }))
        render(<TestProvider><FavoriteButton id={ID} title="Titre Test" /></TestProvider>)
        expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "false")
    })
})

describe("FavoriteButton : visiteur (localStorage seulement)", () => {
    test("au clic, le favori est ajouté au localStorage, sans appel au backend", async () => {
        renderButton()
        await user.click(screen.getByRole("button"))

        expect(getStored()).toEqual({ owner: null, ids: [ID] })
        expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true")
        expect(addPropertyToFavorite).not.toHaveBeenCalled()
    })

    test("au second clic, le favori est retiré", async () => {
        renderButton(null, { owner: null, ids: [ID, "autre"] })
        await user.click(screen.getByRole("button"))

        expect(getStored()).toEqual({ owner: null, ids: ["autre"] })
        expect(removePropertyFromFavorite).not.toHaveBeenCalled()
    })
})

describe("FavoriteButton : compte connecté (localStorage + backend)", () => {
    test("au clic, ajout immédiat dans le localStorage puis addPropertyToFavorite(id)", async () => {
        renderButton(7, { owner: 7, ids: [] })
        await user.click(screen.getByRole("button"))

        expect(getStored()).toEqual({ owner: 7, ids: [ID] })
        expect(addPropertyToFavorite).toHaveBeenCalledWith(ID)
    })

    test("au clic sur un favori, removePropertyFromFavorite(id)", async () => {
        renderButton(7, { owner: 7, ids: [ID] })
        await user.click(screen.getByRole("button"))

        expect(getStored()).toEqual({ owner: 7, ids: [] })
        expect(removePropertyFromFavorite).toHaveBeenCalledWith(ID)
    })

    test("le bouton est désactivé pendant l'enregistrement", async () => {
        let resolve!: (value: { ok: true }) => void
        vi.mocked(addPropertyToFavorite).mockImplementationOnce(() => new Promise((r) => { resolve = r }))
        renderButton(7, { owner: 7, ids: [] })
        await user.click(screen.getByRole("button"))

        expect(screen.getByRole("button")).toBeDisabled()
        // affichage déjà à jour, sans attendre le backend
        expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true")

        await act(async () => resolve({ ok: true }))
        expect(screen.getByRole("button")).toBeEnabled()
    })

    test("erreur du backend : le changement est annulé", async () => {
        vi.mocked(addPropertyToFavorite).mockResolvedValueOnce({ error: "Le serveur est injoignable." })
        renderButton(7, { owner: 7, ids: [] })
        await user.click(screen.getByRole("button"))

        await vi.waitFor(() => expect(getStored()).toEqual({ owner: 7, ids: [] }))
        expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "false")
    })
})

describe("Favoris : synchronisation entre onglets", () => {
    test("un changement fait dans un autre onglet (événement storage) met le bouton à jour", () => {
        renderButton()
        act(() => {
            localStorage.setItem(KEY, JSON.stringify({ owner: null, ids: [ID] }))
            window.dispatchEvent(new StorageEvent("storage", { key: KEY }))
        })
        expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true")
    })
})

describe("FavoritesSync : synchronisation avec le backend", () => {
    test("connexion : les favoris du visiteur sont envoyés, puis la liste du backend remplace la liste locale", async () => {
        localStorage.setItem(KEY, JSON.stringify({ owner: null, ids: ["a"] }))
        render(<FavoritesSyncClient userId={7} />)

        expect(syncFavorites).toHaveBeenCalledWith({ owner: null, ids: ["a"] })
        await vi.waitFor(() => expect(getStored()).toEqual({ owner: 7, ids: ["z", "y", "x", "a"] }))
    })

    test("favoris d'un autre compte : ils ne sont pas fusionnés", async () => {
        localStorage.setItem(KEY, JSON.stringify({ owner: 3, ids: ["b"] }))
        render(<FavoritesSyncClient userId={7} />)

        expect(syncFavorites).toHaveBeenCalledWith({ owner: 3, ids: ["b"] })
        await vi.waitFor(() => expect(getStored()).toEqual({ owner: 3, ids: ["b"] }))
    })

    test("erreur du backend : la liste locale est gardée", async () => {
        vi.mocked(syncFavorites).mockResolvedValueOnce({ error: "Le serveur est injoignable." })
        localStorage.setItem(KEY, JSON.stringify({ owner: null, ids: ["a"] }))
        render(<FavoritesSyncClient userId={7} />)

        await vi.waitFor(() => expect(syncFavorites).toHaveBeenCalledWith({ owner: null, ids: ["a"] }))
        expect(getStored()).toEqual({ owner: null, ids: ["a"] })
    })

    test("déconnexion : les favoris du compte sont effacés du navigateur", () => {
        localStorage.setItem(KEY, JSON.stringify({ owner: 7, ids: ["a"] }))
        render(<FavoritesSyncClient userId={null} />)

        expect(getStored()).toEqual({ owner: null, ids: [] })
        expect(syncFavorites).not.toHaveBeenCalled()
    })

    test("visiteur : ses favoris restent en place", () => {
        localStorage.setItem(KEY, JSON.stringify({ owner: null, ids: ["a"] }))
        render(<FavoritesSyncClient userId={7} />)

        expect(getStored()).toEqual({ owner: null, ids: ["a"] })
    })
})
