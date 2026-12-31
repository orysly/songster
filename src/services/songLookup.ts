import type { Track } from "../types/game";
import type { SpotifyPageResponse, SpotifyTrackObject } from "../types/spotify";
import { spotifyFetch } from "./spotifyApi";

export type SongSource = Pick<Track, "spotifyUri" | "spotifyUrl" | "durationMs" | "album" | "artworkUrl">;

const OTHER_VERSION = /\b(live|karaoke|remix|cover|tribute|acoustic|instrumental|demo|sped up|slowed|re-?recorded)\b/i;

function simplify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/\bpart\b/g, "pt")
    .replace(/^the /, "")
    .replace(/[^a-z0-9]/g, "");
}

/** Hungarian names come in either order: Kovács Kati, Kati Kovács. */
function sortedWords(name: string): string {
  return name.split(" ").map(simplify).sort().join(" ");
}

function baseTitle(title: string): string {
  return title.replace(/\([^)]*\)/g, "").trim() || title;
}

/** The studio recording by the right artist, or null when none of the results is one. */
export function chooseSong(track: Track, results: SpotifyTrackObject[]): SpotifyTrackObject | null {
  const artist = simplify(track.artists[0]);
  const base = simplify(baseTitle(track.title));
  const full = simplify(track.title);
  const score = (result: SpotifyTrackObject) => {
    const name = simplify(result.name);
    const extra = result.name.slice(baseTitle(track.title).length);
    return (
      (name === full || name === base ? 2 : 0) +
      (name.startsWith(full) ? 1 : 0) -
      (OTHER_VERSION.test(extra) || OTHER_VERSION.test(result.album?.name ?? "") ? 4 : 0)
    );
  };
  const matches = results.filter((result) => {
    if (!result.id || !result.uri || !result.duration_ms || result.is_playable === false) return false;
    const artistMatches = result.artists?.some(({ name }) => {
      const candidate = simplify(name);
      return (
        candidate !== "" &&
        (candidate.includes(artist) ||
          artist.includes(candidate) ||
          sortedWords(name) === sortedWords(track.artists[0]))
      );
    });
    return artistMatches && simplify(result.name).includes(base);
  });
  // Equal scores keep Spotify's own order, which puts the best-known release first.
  return matches.sort((a, b) => score(b) - score(a))[0] ?? null;
}

const lookups = new Map<string, Promise<SongSource | null>>();

async function search(track: Track, token: string): Promise<SongSource | null> {
  const title = baseTitle(track.title);
  for (const query of [`track:${title} artist:${track.artists[0]}`, `${track.artists[0]} ${title}`]) {
    const data = await spotifyFetch<{ tracks?: SpotifyPageResponse<SpotifyTrackObject | null> }>(
      `/search?type=track&limit=10&q=${encodeURIComponent(query)}`,
      token
    );
    const song = chooseSong(
      track,
      (data?.tracks?.items ?? []).filter((item) => item !== null)
    );
    if (song) {
      return {
        spotifyUri: song.uri!,
        spotifyUrl: song.external_urls?.spotify ?? `https://open.spotify.com/track/${song.id}`,
        durationMs: song.duration_ms!,
        album: song.album?.name,
        artworkUrl: song.album?.images?.[0]?.url
      };
    }
  }
  return null;
}

/** Finds a collection song on Spotify. Asks once per song; a failed request can be tried again. */
export function lookUpSong(track: Track, token: string): Promise<SongSource | null> {
  let lookup = lookups.get(track.id);
  if (!lookup) {
    lookup = search(track, token);
    lookup.catch(() => lookups.delete(track.id));
    lookups.set(track.id, lookup);
  }
  return lookup;
}
