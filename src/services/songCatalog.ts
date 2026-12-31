import { ALL_GENRES, type Genre } from "../data/builtinPlaylists";
import { makeHit, type Hit } from "../data/hits";

// The publishable key is meant to be public: the table's rules allow reading only.
const TABLE_URL = "https://fuhihryazoykadddanmq.supabase.co/rest/v1/melodino_songs";
const PUBLISHABLE_KEY = "sb_publishable_VAKA2y1DcrtsKyHNE47CZw_9k_XVslR";
const PAGE = 1000;
/** Fewer than this means something is wrong with the table, so the built-in list is the better choice. */
const MIN_SONGS = 300;

type Row = { year: number; artist: string; title: string; genres: string[] };

export function toHits(rows: Row[]): Hit[] {
  return rows.flatMap(({ year, artist, title, genres }) => {
    const known = (genres ?? []).filter((genre): genre is Genre => ALL_GENRES.includes(genre as Genre));
    return Number.isInteger(year) && artist && title && known.length > 0 ? [makeHit(year, artist, title, known)] : [];
  });
}

/** The current song list, or null when it cannot be used and the built-in one should stay. */
export async function loadSongCatalog(): Promise<Hit[] | null> {
  try {
    const rows: Row[] = [];
    for (;;) {
      const response = await fetch(
        `${TABLE_URL}?select=year,artist,title,genres&order=id&limit=${PAGE}&offset=${rows.length}`,
        { headers: { apikey: PUBLISHABLE_KEY } }
      );
      if (!response.ok) throw new Error(`Song list answered ${response.status}`);
      const page = (await response.json()) as Row[];
      rows.push(...page);
      if (page.length < PAGE) break;
    }
    const hits = toHits(rows);
    return hits.length >= MIN_SONGS ? hits : null;
  } catch (error) {
    console.warn("Using the built-in song list", error);
    return null;
  }
}
