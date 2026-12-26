import { getSessionUser } from "../lib/session"
import FavoritesSyncClient from "./FavoriteSyncClient"

/** Partie dynaique du FavoritesSync, afin de fournir le userId */
export async function FavoritesSync() {
    const user = await getSessionUser()
    return <FavoritesSyncClient userId={user?.id ?? null} />
}