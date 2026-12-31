import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { ALL_ERAS, ALL_GENRES, ERA_YEAR_RANGES, type Era, type Genre } from "../../data/builtinPlaylists";
import type { PlaylistMeta } from "../../types/game";
import type { SpotifyAuthStatus, UserPlaylistOption } from "../../types/spotify";
import { sleeveStyle } from "../../utils/slots";
import { Button } from "../shared/Button";
import { Disc } from "../shared/Disc";
import { ErrorBanner } from "../shared/ErrorBanner";
import { Segmented } from "../shared/Segmented";

export type MusicStepProps = {
  spotifyStatus: SpotifyAuthStatus;
  error: string | null;
  loading: boolean;
  /** Songs confirmed so far while a mix is being built, or null when idle. */
  mixProgress: number | null;
  userPlaylistsLoading: boolean;
  userPlaylists: UserPlaylistOption[];
  playlists: PlaylistMeta[];
  onConnectSpotify: () => void;
  onDisconnectSpotify: () => void;
  onBuildMix: (eras: Era[], genres: Genre[]) => Promise<void>;
  onLoadPlaylist: (input: string) => Promise<void>;
  onLoadPlaylistById: (playlistId: string) => Promise<void>;
  onLoadUserPlaylists: () => Promise<void>;
  onLoadDeveloperTracks: () => void;
  onRemovePlaylist: (playlistId: string) => void;
};

const chip = "min-h-11 rounded-full px-4 text-[15px] font-semibold transition disabled:opacity-50";

export function MusicStep(props: MusicStepProps) {
  const connected = props.spotifyStatus === "connected";
  return (
    <>
      <h1 className="text-5xl">Pick the music</h1>
      <div className="mt-3 empty:hidden">
        <ErrorBanner message={props.error} />
      </div>
      {connected ? <ChooseMusic {...props} /> : <ConnectSpotify {...props} />}
      <DeckList playlists={props.playlists} onRemove={props.onRemovePlaylist} />
      {import.meta.env.DEV && props.playlists.length === 0 ? (
        <Button variant="quiet" className="mt-4 self-center" onClick={props.onLoadDeveloperTracks}>
          Use silent test songs (dev only)
        </Button>
      ) : null}
      {connected ? (
        <Button variant="quiet" className="mt-auto self-center" onClick={props.onDisconnectSpotify}>
          Disconnect Spotify
        </Button>
      ) : null}
    </>
  );
}

function ConnectSpotify({ spotifyStatus, onConnectSpotify }: MusicStepProps) {
  const connecting = spotifyStatus === "connecting";
  return (
    <>
      <p className="mt-3 text-quiet">
        Connect Spotify to play your own playlists, or mix hits by decade and genre. Only the host signs in, with a Premium account.
      </p>
      <Disc mood={connecting ? "listening" : "idle"} className="mx-auto my-8 w-48" />
      <Button disabled={connecting || spotifyStatus === "missingConfig"} onClick={onConnectSpotify}>
        {connecting ? "Connecting…" : "Connect Spotify"}
      </Button>
      {spotifyStatus === "missingConfig" ? (
        <p className="mt-3 text-center text-sm text-bad">This copy of Songster has no Spotify client ID set up.</p>
      ) : null}
    </>
  );
}

function ChooseMusic(props: MusicStepProps) {
  const [source, setSource] = useState<"mix" | "playlist">("playlist");
  return (
    <>
      <div className="mt-6">
        <Segmented
          label="Music source"
          value={source}
          onChange={setSource}
          options={[
            { value: "playlist", label: "Your playlists" },
            { value: "mix", label: "Make a mix" }
          ]}
        />
      </div>
      {source === "mix" ? <MixBuilder {...props} /> : <PlaylistPicker {...props} />}
    </>
  );
}

function toggle<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((candidate) => candidate !== item) : [...list, item];
}

function MixBuilder({ loading, mixProgress, playlists, onBuildMix }: MusicStepProps) {
  const [eras, setEras] = useState<Era[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const building = mixProgress !== null;
  const everything = eras.length === 0 && genres.length === 0;

  return (
    <>
      <h2 className="mt-7 text-xl">Decades</h2>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {ALL_ERAS.map((era) => {
          const selected = eras.includes(era);
          return (
            <button
              key={era}
              type="button"
              aria-pressed={selected}
              disabled={building}
              className={`min-h-14 rounded-xl font-display text-xl font-extrabold transition disabled:opacity-50 ${
                selected ? "" : "bg-panel text-quiet"
              }`}
              style={selected ? sleeveStyle(Number(ERA_YEAR_RANGES[era].slice(0, 4))) : undefined}
              onClick={() => setEras(toggle(eras, era))}
            >
              {era}
            </button>
          );
        })}
      </div>
      <h2 className="mt-7 text-xl">Genres</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {ALL_GENRES.map((genre) => {
          const selected = genres.includes(genre);
          return (
            <button
              key={genre}
              type="button"
              aria-pressed={selected}
              disabled={building}
              className={`${chip} ${selected ? "bg-ink text-ground" : "bg-panel text-quiet"}`}
              onClick={() => setGenres(toggle(genres, genre))}
            >
              {genre}
            </button>
          );
        })}
      </div>
      {building ? (
        <div role="status" className="mt-7 flex items-center gap-4 rounded-3xl bg-panel p-4">
          <Disc mood="listening" className="h-14 w-14 shrink-0" />
          <p>
            <span className="block font-semibold">Digging through the crates…</span>
            <span className="text-[15px] text-quiet">
              {mixProgress === 0 ? "Checking release years" : `${mixProgress} songs ready`}
            </span>
          </p>
        </div>
      ) : (
        <Button
          className="mt-7"
          variant={playlists.length > 0 ? "secondary" : "primary"}
          disabled={loading}
          onClick={() => void onBuildMix(eras, genres)}
        >
          {everything ? "Mix hits from every decade" : "Make this mix"}
        </Button>
      )}
    </>
  );
}

function PlaylistPicker({
  loading,
  userPlaylistsLoading,
  userPlaylists,
  playlists,
  onLoadPlaylist,
  onLoadPlaylistById,
  onLoadUserPlaylists
}: MusicStepProps) {
  const [link, setLink] = useState("");

  useEffect(() => {
    if (userPlaylists.length === 0) void onLoadUserPlaylists();
    // Load once when the tab opens; "Refresh" covers the rest.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <form
        className="mt-6 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void onLoadPlaylist(link);
        }}
      >
        <input
          aria-label="Spotify playlist link"
          className="min-h-14 min-w-0 flex-1 rounded-full bg-panel px-6 placeholder:text-quiet"
          placeholder="Paste a playlist link"
          value={link}
          onChange={(event) => setLink(event.target.value)}
        />
        <button
          type="submit"
          disabled={loading || !link.trim()}
          className="min-h-14 shrink-0 rounded-full bg-ink px-6 font-semibold text-ground disabled:bg-panel disabled:text-quiet"
        >
          Add
        </button>
      </form>
      <p className="mt-3 text-sm text-quiet">
        Spotify only shares playlists you own or collaborate on. For anyone else’s, copy the songs into your own first.
      </p>
      <div className="mt-6 flex items-center justify-between">
        <h2 className="text-xl">On your Spotify</h2>
        <Button variant="quiet" disabled={userPlaylistsLoading} onClick={() => void onLoadUserPlaylists()}>
          {userPlaylistsLoading ? "Loading…" : "Refresh"}
        </Button>
      </div>
      <ul className="max-h-80 overflow-y-auto">
        {userPlaylists.map((playlist) => {
          const added = playlists.some((candidate) => candidate.id === playlist.id);
          return (
            <li key={playlist.id} className="border-b border-line">
              <button
                type="button"
                disabled={loading || added}
                className="flex min-h-14 w-full items-center gap-3 text-left disabled:opacity-50"
                onClick={() => void onLoadPlaylistById(playlist.id)}
              >
                <span className="min-w-0 flex-1 truncate font-semibold">{playlist.name}</span>
                <span className="text-sm text-quiet">{added ? "Added" : playlist.trackCount === null ? "" : `${playlist.trackCount} songs`}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {!userPlaylistsLoading && userPlaylists.length === 0 ? (
        <p className="py-3 text-quiet">No playlists of your own found.</p>
      ) : null}
      {loading ? <p role="status" className="mt-3 text-quiet">Adding songs…</p> : null}
    </>
  );
}

function DeckList({ playlists, onRemove }: { playlists: PlaylistMeta[]; onRemove: (id: string) => void }) {
  if (playlists.length === 0) return null;
  return (
    <section className="mt-8">
      <h2 className="text-xl">Your deck</h2>
      <ul className="mt-1">
        {playlists.map((playlist) => (
          <li key={playlist.id} className="rise flex min-h-14 items-center gap-3 border-b border-line">
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{playlist.name}</span>
              <span className="block text-sm text-quiet">
                {playlist.usableCount} songs
                {playlist.skippedCount > 0 ? `, ${playlist.skippedCount} left out` : ""}
              </span>
            </span>
            <button
              type="button"
              aria-label={`Remove ${playlist.name}`}
              className="-mr-3 grid h-11 w-11 shrink-0 place-items-center text-quiet hover:text-ink"
              onClick={() => onRemove(playlist.id)}
            >
              <X className="h-5 w-5" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
