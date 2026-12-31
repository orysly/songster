import { describe, expect, it, vi } from "vitest";
import type { Track } from "../types/game";
import type { SpotifyDevice } from "../types/spotify";
import { listUserPlaylists } from "../services/spotifyApi";
import { pickDevice } from "../utils/devices";
import { ALL_ERAS, ALL_GENRES, isYearInEras } from "../data/builtinPlaylists";
import { BUILT_IN_HITS, findHits, pickHits } from "../data/hits";
import { toHits } from "../services/songCatalog";
import { chooseSong } from "../services/songLookup";
import { getRandomSnippetStartMs, shuffleTracks } from "../utils/deck";
import { calculateRoundScore, getNextPlayerIndex, getWinner } from "../utils/scoring";
import { describeSlot } from "../utils/slots";
import {
  getCorrectInsertionRange,
  insertTrackIntoTimeline,
  isCorrectPlacement
} from "../utils/timelineRules";
import { extractSpotifyPlaylistId, getReleaseYear, normalizeSpotifyTrack } from "../utils/spotifyTrack";

function track(id: string, year: number): Track {
  return {
    id,
    title: `Song ${id}`,
    artists: ["Artist"],
    releaseDate: `${year}`,
    releaseYear: year,
    durationMs: 180000,
    spotifyUri: `spotify:track:${id}`,
    spotifyUrl: `https://open.spotify.com/track/${id}`,
    previewUrl: null
  };
}

describe("spotify playlist utilities", () => {
  it("extracts playlist IDs from URL and URI formats", () => {
    expect(extractSpotifyPlaylistId("https://open.spotify.com/playlist/abc123?si=test")).toBe("abc123");
    expect(extractSpotifyPlaylistId("spotify:playlist:def456")).toBe("def456");
    expect(extractSpotifyPlaylistId("https://example.com/playlist/nope")).toBeNull();
  });

  it("parses release years from Spotify date formats", () => {
    expect(getReleaseYear("1997")).toBe(1997);
    expect(getReleaseYear("1997-05")).toBe(1997);
    expect(getReleaseYear("1997-05-12")).toBe(1997);
    expect(getReleaseYear("May 1997")).toBeNull();
  });

  it("normalizes valid Spotify tracks and filters bad items", () => {
    expect(
      normalizeSpotifyTrack({
        track: {
          id: "abc",
          name: "Track",
          type: "track",
          is_local: false,
          is_playable: true,
          uri: "spotify:track:abc",
          duration_ms: 200000,
          external_urls: { spotify: "https://open.spotify.com/track/abc" },
          artists: [{ name: "One" }, { name: "Two" }],
          album: { name: "Album", release_date: "2001-01-01", images: [{ url: "art", height: 1, width: 1 }] },
          preview_url: null
        }
      })?.releaseYear
    ).toBe(2001);
    expect(normalizeSpotifyTrack({ track: null })).toBeNull();
    expect(normalizeSpotifyTrack({ track: { id: "ep", name: "Episode", type: "episode" } })).toBeNull();
  });

  it("normalizes the renamed Spotify playlist item shape", () => {
    expect(
      normalizeSpotifyTrack({
        item: {
          id: "new-shape",
          name: "Track",
          type: "track",
          uri: "spotify:track:new-shape",
          duration_ms: 200000,
          external_urls: { spotify: "https://open.spotify.com/track/new-shape" },
          artists: [{ name: "Artist" }],
          album: { name: "Album", release_date: "2010", images: [] },
          preview_url: null
        }
      })?.id
    ).toBe("new-shape");
  });
});

describe("deck utilities", () => {
  it("shuffles without mutating the original array", () => {
    const tracks = [track("a", 1980), track("b", 1990)];
    const shuffled = shuffleTracks(tracks);
    expect(shuffled).toHaveLength(2);
    expect(tracks[0].id).toBe("a");
  });

  it("chooses a safe snippet start or zero for short tracks", () => {
    expect(getRandomSnippetStartMs(20_000, 30)).toBe(0);
    vi.spyOn(Math, "random").mockReturnValue(0);
    expect(getRandomSnippetStartMs(120_000, 30)).toBe(10_000);
    vi.restoreAllMocks();
  });
});

describe("timeline rules", () => {
  it("checks sorted insertion with equal-year flexibility", () => {
    const timeline = [track("a", 1984), track("b", 1991), track("c", 2003)];
    expect(isCorrectPlacement(timeline, track("x", 1997), 2)).toBe(true);
    expect(isCorrectPlacement(timeline, track("x", 1997), 1)).toBe(false);
    expect(isCorrectPlacement(timeline, track("y", 1991), 1)).toBe(true);
    expect(isCorrectPlacement(timeline, track("y", 1991), 2)).toBe(true);
  });

  it("passes when the guessed song year matches the year before or after the slot", () => {
    const timeline = [track("a", 1984), track("b", 1991), track("c", 1991), track("d", 2003)];
    expect(isCorrectPlacement(timeline, track("same-before", 1991), 2)).toBe(true);
    expect(isCorrectPlacement(timeline, track("same-after", 1991), 1)).toBe(true);
    expect(isCorrectPlacement(timeline, track("same-end", 1991), 3)).toBe(true);
  });

  it("returns the valid insertion range and inserts immutably", () => {
    const timeline = [track("a", 1984), track("b", 1991), track("c", 1991), track("d", 2003)];
    expect(getCorrectInsertionRange(timeline, track("x", 1991))).toEqual({ minIndex: 1, maxIndex: 3 });
    const inserted = insertTrackIntoTimeline(timeline, track("x", 1997), 3);
    expect(inserted.map((item) => item.id)).toEqual(["a", "b", "c", "x", "d"]);
    expect(timeline).toHaveLength(4);
  });
});

describe("scoring", () => {
  it("awards independent points for timeline, artist, and title in standard mode", () => {
    // 0 correct = 0
    expect(calculateRoundScore({ placementCorrect: false, artistCorrect: false, titleCorrect: false })).toBe(0);
    // Artist and title count for nothing when the placement is wrong
    expect(calculateRoundScore({ placementCorrect: false, artistCorrect: true, titleCorrect: true })).toBe(0);
    // 1 correct = 5
    expect(calculateRoundScore({ placementCorrect: true, artistCorrect: false, titleCorrect: false })).toBe(5);
    // 3 correct = 15
    expect(calculateRoundScore({ placementCorrect: true, artistCorrect: true, titleCorrect: true })).toBe(15);
  });

  it("calculates Double or Nothing correctly", () => {
    // 3/3 correct = +30
    expect(calculateRoundScore({ placementCorrect: true, artistCorrect: true, titleCorrect: true, doubleOrNothing: true })).toBe(30);
    // 2/3 correct = -5 (1 incorrect)
    expect(calculateRoundScore({ placementCorrect: true, artistCorrect: true, titleCorrect: false, doubleOrNothing: true })).toBe(-5);
    // 1/3 correct = -10 (2 incorrect)
    expect(calculateRoundScore({ placementCorrect: true, artistCorrect: false, titleCorrect: false, doubleOrNothing: true })).toBe(-10);
    // 0/3 correct = -15 (3 incorrect)
    expect(calculateRoundScore({ placementCorrect: false, artistCorrect: false, titleCorrect: false, doubleOrNothing: true })).toBe(-15);
  });

  it("rotates players and finds a winner", () => {
    const players = [
      { id: "a", name: "A", score: 5, timeline: [], hasUsedDoubleOrNothing: false },
      { id: "b", name: "B", score: 100, timeline: [], hasUsedDoubleOrNothing: false }
    ];
    expect(getNextPlayerIndex(players, 0)).toBe(1);
    expect(getNextPlayerIndex(players, 1)).toBe(0);
    expect(getWinner(players, 100)?.id).toBe("b");
  });
});

describe("slot wording", () => {
  const timeline = [1984, 1991].map((releaseYear) => ({ releaseYear }) as Track);

  it("describes first, middle and last gaps", () => {
    expect(describeSlot(timeline, 0)).toBe("in 1984 or before");
    expect(describeSlot(timeline, 1)).toBe("between 1984 and 1991");
    expect(describeSlot(timeline, 2)).toBe("in 1991 or after");
  });

});

describe("Spotify playback and playlists", () => {
  const device = (id: string, over: Partial<SpotifyDevice> = {}): SpotifyDevice => ({
    id,
    name: id,
    type: "Computer",
    is_active: false,
    is_restricted: false,
    ...over
  });

  it("plays on the active device, then a phone, then anything usable", () => {
    const phone = device("phone", { type: "Smartphone" });
    expect(pickDevice([device("a"), phone, device("b", { is_active: true })])?.id).toBe("b");
    expect(pickDevice([device("a"), phone])?.id).toBe("phone");
    expect(pickDevice([device("tv", { is_restricted: true }), device("a")])?.id).toBe("a");
    expect(pickDevice([device("a")], "a")).toBeNull();
  });

  it("lists playlists in both the new and the old Spotify format", async () => {
    const pages: Record<string, unknown> = {
      "/me": { id: "me" },
      "/me/playlists": {
        next: null,
        items: [
          { id: "new", name: "New", owner: { id: "me" }, items: { total: 12 } },
          { id: "old", name: "Old", owner: { id: "me" }, tracks: { total: 7 } },
          { id: "bare", name: "Bare", owner: { id: "me" } },
          { id: "other", name: "Other", owner: { id: "you" } },
          null
        ]
      }
    };
    vi.stubGlobal("fetch", async (url: string) => Response.json(pages[new URL(url).pathname.replace("/v1", "")]));
    const playlists = await listUserPlaylists("token");
    vi.unstubAllGlobals();
    expect(playlists.map(({ id, trackCount }) => [id, trackCount])).toEqual([
      ["new", 12],
      ["old", 7],
      ["bare", null]
    ]);
  });
});

describe("hit collection", () => {
  it("has valid, unique songs", () => {
    const bad = BUILT_IN_HITS.filter(
      ({ track, genres }) =>
        !isYearInEras(track.releaseYear, ALL_ERAS) ||
        !track.title ||
        genres.length === 0 ||
        genres.some((genre) => !ALL_GENRES.includes(genre))
    );
    expect(bad.map(({ track }) => track.id)).toEqual([]);
    const ids = BUILT_IN_HITS.map(({ track }) => track.id);
    expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
  });

  it("spreads a mix over the decades and leaves out songs already in the deck", () => {
    const mix = pickHits(findHits(BUILT_IN_HITS, [], []), 60);
    ALL_ERAS.forEach((era) => expect(mix.filter((song) => isYearInEras(song.releaseYear, [era]))).toHaveLength(10));
    const again = pickHits(findHits(BUILT_IN_HITS, [], [], mix), 60);
    expect(again.some((song) => mix.some((other) => other.id === song.id))).toBe(false);
    expect(findHits(BUILT_IN_HITS, ["1980s"], ["Disco"]).every(({ track }) => track.releaseYear >= 1980 && track.releaseYear < 1990)).toBe(true);
  });

  it("skips broken rows in the online list", () => {
    const row = { year: 1999, artist: "Cher", title: "Believe", genres: ["Pop", "Polka"] };
    const hits = toHits([row, { ...row, genres: ["Polka"] }, { ...row, title: "" }]);
    expect(hits.map(({ track, genres }) => [track.title, track.releaseYear, genres])).toEqual([["Believe", 1999, ["Pop"]]]);
  });

  it("finds the studio recording by the right artist", () => {
    const wanted = BUILT_IN_HITS.find(({ track }) => track.title === "Another Brick in the Wall, Pt. 2")!.track;
    const result = (id: string, name: string, artist: string, album = "The Wall") => ({
      id, name, uri: `spotify:track:${id}`, duration_ms: 200000, artists: [{ name: artist }], album: { name: album }
    });
    const studio = result("studio", "Another Brick in the Wall, Pt. 2 - 2011 Remaster", "Pink Floyd");
    expect(
      chooseSong(wanted, [
        result("cover", "Another Brick in the Wall, Pt. 2", "Karaoke Kings"),
        result("live", "Another Brick in the Wall, Pt. 2 - Live", "Pink Floyd", "Pulse"),
        result("part1", "Another Brick in the Wall, Pt. 1", "Pink Floyd"),
        studio
      ])
    ).toBe(studio);
    expect(chooseSong(wanted, [result("other", "Money", "Pink Floyd")])).toBeNull();
    const hungarian = BUILT_IN_HITS.find(({ track }) => track.artists[0] === "Kovács Kati")!.track;
    expect(chooseSong(hungarian, [result("kati", hungarian.title, "Kati Kovács", "Album")])?.id).toBe("kati");
  });
});
