import { BRAND } from "../config/brand";
import type { GameState } from "../types/game";
import type { SpotifyTokenSet } from "../types/spotify";

const GAME_VERSION = 2;

type StoredGame = {
  version: number;
  state: GameState;
};

export function saveGameState(state: GameState): void {
  localStorage.setItem(BRAND.storageKey, JSON.stringify({ version: GAME_VERSION, state }));
}

export function loadGameState(): GameState | null {
  const raw = localStorage.getItem(BRAND.storageKey);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as StoredGame;
    if (parsed.version !== GAME_VERSION) return null;
    return {
      ...parsed.state,
      // Games saved while players could still bet: go back to placing the song.
      phase: (parsed.state.phase as string) === "challenge" ? "playing" : parsed.state.phase,
      playlists: (parsed.state.playlists ?? (parsed.state.playlist ? [parsed.state.playlist] : [])).map((playlist) => ({
        ...playlist,
        tracks: playlist.tracks ?? []
      })),
      restoredFromStorage: false
    };
  } catch {
    return null;
  }
}

export function clearGameState(): void {
  localStorage.removeItem(BRAND.storageKey);
}

export function saveTokenSet(tokenSet: SpotifyTokenSet): void {
  localStorage.setItem(BRAND.tokenStorageKey, JSON.stringify(tokenSet));
}

export function loadTokenSet(): SpotifyTokenSet | null {
  const raw = localStorage.getItem(BRAND.tokenStorageKey);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SpotifyTokenSet;
  } catch {
    return null;
  }
}

export function clearTokenSet(): void {
  localStorage.removeItem(BRAND.tokenStorageKey);
}

export function saveAuthScratch(value: Record<string, string>): void {
  localStorage.setItem(BRAND.authStorageKey, JSON.stringify(value));
}

export function loadAuthScratch(): Record<string, string> | null {
  const raw = localStorage.getItem(BRAND.authStorageKey);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Record<string, string>;
  } catch {
    return null;
  }
}

export function clearAuthScratch(): void {
  localStorage.removeItem(BRAND.authStorageKey);
}
