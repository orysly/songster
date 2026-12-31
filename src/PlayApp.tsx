import { useEffect, useState } from "react";
import type { PlaylistMeta, Track } from "./types/game";
import { isSpotifyRedirect } from "./hooks/useRoute";
import { useGameState } from "./hooks/useGameState";
import { useSpotifyAuth } from "./hooks/useSpotifyAuth";
import { useSpotifyPlayer } from "./hooks/useSpotifyPlayer";
import { useSpotifyPlaylist } from "./hooks/useSpotifyPlaylist";
import { searchItunesReleaseDate } from "./services/itunesApi";
import { fetchOriginalReleaseDate, loadDynamicSearch } from "./services/spotifyApi";
import { cacheVerifiedTracks, fetchCachedTracks } from "./services/supabaseClient";
import { generateSearchQueries, isYearInEras, type Era, type Genre } from "./data/builtinPlaylists";
import { ChallengeScreen } from "./screens/ChallengeScreen";
import { GameScreen } from "./screens/GameScreen";
import { HandoffScreen } from "./screens/HandoffScreen";
import { RevealScreen } from "./screens/RevealScreen";
import { SetupScreen } from "./screens/SetupScreen";
import { TensionScreen } from "./screens/TensionScreen";
import { WinnerScreen } from "./screens/WinnerScreen";

function mixName(eras: Era[], genres: Genre[]): string {
  if (eras.length === 0 && genres.length === 0) return "Hits from every decade";
  return [eras.join(", "), genres.join(", ")].filter(Boolean).join(" · ");
}

export function PlayApp() {
  const game = useGameState();
  const spotify = useSpotifyAuth();
  const playlist = useSpotifyPlaylist();
  const player = useSpotifyPlayer(spotify.status === "connected");
  const [mixProgress, setMixProgress] = useState<number | null>(null);
  const [mixError, setMixError] = useState<string | null>(null);
  // Setup opens on the players, except right after a Spotify sign-in (music) or an ended game (summary).
  const [setupStep, setSetupStep] = useState(() => (isSpotifyRedirect() ? 1 : 0));
  // Only the first turn needs a hand-off; after that the next player bets last and keeps the phone.
  const [startHandoff, setStartHandoff] = useState(false);
  const [offline, setOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const markOnline = () => setOffline(false);
    const markOffline = () => setOffline(true);
    window.addEventListener("online", markOnline);
    window.addEventListener("offline", markOffline);
    return () => {
      window.removeEventListener("online", markOnline);
      window.removeEventListener("offline", markOffline);
    };
  }, []);

  /** Real songs replace the silent test deck rather than mixing with it. */
  function addToDeck(meta: PlaylistMeta, tracks: Track[]) {
    game.actions.removePlaylist("developer-fallback");
    game.actions.addPlaylistTracks(meta, tracks);
  }

  async function handleLoadPlaylist(input: string) {
    const token = spotify.accessToken ?? (await spotify.refreshToken());
    const result = await playlist.loadPlaylist(input, token);
    if (!result) return;
    addToDeck(
      {
        id: result.id,
        name: result.name,
        usableCount: result.tracks.length,
        skippedCount: result.skippedCount,
        tracks: result.tracks
      },
      result.tracks
    );
  }

  async function handleLoadPlaylistById(playlistId: string) {
    const token = spotify.accessToken ?? (await spotify.refreshToken());
    const result = await playlist.loadPlaylistById(playlistId, token);
    if (!result) return;
    addToDeck(
      {
        id: result.id,
        name: result.name,
        usableCount: result.tracks.length,
        skippedCount: result.skippedCount,
        tracks: result.tracks
      },
      result.tracks
    );
  }

  async function handleBuildMix(eras: Era[], genres: Genre[]) {
    setMixError(null);
    setMixProgress(0);
    try {
      const added = await buildMix(eras, genres);
      if (!added) setMixError("No songs found for that mix. Try more decades or genres.");
    } catch (error) {
      console.error("Building the mix failed", error);
      setMixError("The mix could not be built. Check your connection and try again.");
    } finally {
      setMixProgress(null);
    }
  }

  /** Returns how many songs were added. */
  async function buildMix(eras: Era[], genres: Genre[]): Promise<number> {
    const token = spotify.accessToken ?? (await spotify.refreshToken());
    if (!token) throw new Error("Spotify is not connected.");

    const TARGET_COUNT = 50;

    const startWithTracks = (tracks: Track[]) => {
      addToDeck(
        {
          id: `cached-${Date.now()}`,
          name: mixName(eras, genres),
          usableCount: tracks.length,
          skippedCount: 0,
          tracks: tracks.slice(0, TARGET_COUNT)
        },
        tracks.slice(0, TARGET_COUNT)
      );
    };

    // STEP 1: Attempt to load from Supabase Cache instantly!
    // An empty eras/genres array acts as "All Time" and selects from everything in the cache!
    const cachedTracks = await fetchCachedTracks(eras, genres);
    if (cachedTracks.length >= TARGET_COUNT) {
      console.log(`Cache hit! Loaded ${cachedTracks.length} tracks from Supabase.`);
      startWithTracks(cachedTracks);
      return TARGET_COUNT; // INSTANT START!
    }

    // STEP 2: Fallback to manual generation
    // If it's an "All Time" request but the cache was empty, we can't scrape 66 combos.
    // So we just generate 2 unconstrained queries (which fetches all 10 top offset pages from Spotify)
    // to grab 100 pure random legendary hits from Spotify!
    let searchQueries = [];
    if (eras.length === 0 && genres.length === 0) {
      searchQueries = [
        { query: `year:1950-2024`, era: "All Time" as any, genre: "Greatest Hits" as any },
        { query: `year:1950-2024`, era: "All Time" as any, genre: "Greatest Hits" as any }
      ];
    } else {
      searchQueries = generateSearchQueries(eras, genres);
    }

    // Execute all queries in parallel and attach the era/genre metadata to each track
    const resultsWithMeta = await Promise.all(
      searchQueries.map(async (sq) => {
        const res = await loadDynamicSearch(sq.query, token);
        return { res, era: sq.era, genre: sq.genre };
      })
    );

    // Combine all tracks and attach metadata
    const rawTracksWithMeta = resultsWithMeta
      .flatMap((r) => (r.res ? r.res.tracks.map((t) => ({ track: t, era: r.era, genre: r.genre })) : []))
      .filter((item, index, self) => self.findIndex((t) => t.track.id === item.track.id) === index);

    // Shuffle the raw pool
    rawTracksWithMeta.sort(() => Math.random() - 0.5);

    const validTracksWithMeta: { track: Track; era: Era; genre: Genre }[] = [];
    const CHUNK_SIZE = 5;

    // Process in batches of 5 to avoid iTunes rate limits
    for (let i = 0; i < rawTracksWithMeta.length && validTracksWithMeta.length < TARGET_COUNT; i += CHUNK_SIZE) {
      const chunk = rawTracksWithMeta.slice(i, i + CHUNK_SIZE);
      const verifiedChunk = await Promise.all(
        chunk.map(async (item) => {
          const { track } = item;
          let result = null;

          try {
            // Check iTunes first
            result = await searchItunesReleaseDate(track.title, track.artists[0] ?? "");
          } catch (e) {
            console.warn(`iTunes search failed for ${track.title} (likely rate limit).`);
          }

          try {
            // STRICT ITUNES ONLY: If we found a verified true original release date from iTunes
            if (result) {
              const year = result.releaseYear;
              // STRICT ERA CHECK: Only allow if it belongs in the selected decades
              if (isYearInEras(year, eras)) {
                return {
                  ...item,
                  track: { ...track, releaseDate: result.releaseDate, releaseYear: year, isOriginalDateResolved: true }
                };
              }
              return null; // Silent discard: fell outside selected eras
            }
            return null; // Silent discard: iTunes did not find it
          } catch (e) {
            console.error("Verification failed for", track.title, e);
            return null; // Silent discard: ONLY allow iTunes verified tracks
          }
        })
      );

      for (const verifiedItem of verifiedChunk) {
        if (verifiedItem && validTracksWithMeta.length < TARGET_COUNT) {
          validTracksWithMeta.push(verifiedItem);
        }
      }

      setMixProgress(validTracksWithMeta.length);

      // Crucial: Wait 600ms between batches to prevent iTunes 429 Too Many Requests
      if (validTracksWithMeta.length < TARGET_COUNT) {
        await new Promise((r) => setTimeout(r, 600));
      }
    }

    if (validTracksWithMeta.length > 0) {
      const validTracks = validTracksWithMeta.map((item) => item.track);
      addToDeck(
        {
          id: `curated-${Date.now()}`,
          name: mixName(eras, genres),
          usableCount: validTracks.length,
          skippedCount: rawTracksWithMeta.length - validTracks.length,
          tracks: validTracks
        },
        validTracks
      );

      // STEP 3: Push newly verified tracks to Supabase to grow the cache!
      cacheVerifiedTracks(validTracksWithMeta).catch(console.error);
    }
    return validTracksWithMeta.length;
  }

  async function handleLoadUserPlaylists() {
    const token = spotify.accessToken ?? (await spotify.refreshToken());
    await playlist.loadUserPlaylists(token);
  }

  async function playSnippet() {
    const track = game.state.turn.currentTrack;
    if (!track) return;
    if (game.state.playlists.some((loadedPlaylist) => loadedPlaylist.id === "developer-fallback")) {
      game.actions.markSnippetPlayed();
      return;
    }
    const played = await player.playSnippet(
      track,
      game.state.turn.snippetStartMs ?? 0,
      game.state.settings.snippetSeconds
    );
    if (played) game.actions.markSnippetPlayed();
  }

  async function lockPlacement(isDoubleOrNothing?: boolean) {
    await player.pause();
    game.actions.lockPlacement(isDoubleOrNothing);
  }

  async function skipTrack() {
    await player.pause();
    game.actions.skipTrack(true);
  }

  async function finishTurn() {
    await player.pause();
    game.actions.applyPoints();
    game.actions.nextPlayer();
  }

  async function abortGame() {
    await player.pause();
    setSetupStep(2);
    game.actions.abortGame();
  }

  // Every new phase starts at the top of the page.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [game.state.phase, game.state.turn.currentTrack?.id]);

  useEffect(() => {
    if (game.state.phase === "winner") void player.pause();
  }, [game.state.phase]);

  useEffect(() => {
    const track = game.state.turn.currentTrack;
    if (game.state.phase === "playing" && track && track.isrc && !track.isOriginalDateResolved) {
      let active = true;
      const resolveDate = async () => {
        try {
          const token = spotify.accessToken ?? (await spotify.refreshToken());

          let result = await searchItunesReleaseDate(track.title, track.artists[0] ?? "");

          if (!result && token && track.isrc) {
            result = await fetchOriginalReleaseDate(track.isrc, token);
          }

          if (active && result) {
            game.actions.updateTrackReleaseDate(track.id, result.releaseDate, result.releaseYear);
          }
        } catch (e) {
          console.error("Failed to resolve original date", e);
        }
      };
      resolveDate();
      return () => {
        active = false;
      };
    }
  }, [game.state.phase, game.state.turn.currentTrack?.id, spotify]);

  const currentPlayer = game.currentPlayer;

  const { state, actions } = game;

  function renderPhase() {
    if (currentPlayer) {
      switch (state.phase) {
        case "playing":
          if (startHandoff) {
            return (
              <HandoffScreen
                name={currentPlayer.name}
                detail="You’re first. Everyone else, get comfortable."
                onReady={() => setStartHandoff(false)}
              />
            );
          }
          return (
            <GameScreen
              key={state.turn.currentTrack?.id}
              state={state}
              currentPlayer={currentPlayer}
              playbackError={player.error}
              isConnecting={player.isConnecting}
              isPlaying={player.isPlaying}
              remainingSeconds={player.remainingSeconds}
              onPlay={playSnippet}
              onPause={player.pause}
              onLockPlacement={lockPlacement}
              onSelectInsertion={actions.selectInsertion}
              onSkipTrack={skipTrack}
              onQuit={abortGame}
              onClearPlaybackError={player.clearError}
            />
          );
        case "challenge":
          return (
            <ChallengeScreen
              state={state}
              currentPlayer={currentPlayer}
              onSubmit={actions.submitChallengeVotes}
              onQuit={abortGame}
            />
          );
        case "tension":
          return <TensionScreen onComplete={actions.revealPlacement} />;
        case "reveal":
          return (
            <RevealScreen
              state={state}
              currentPlayer={currentPlayer}
              onToggle={actions.setScoreToggle}
              onFinishTurn={finishTurn}
              onQuit={abortGame}
            />
          );
      }
    }
    if (state.phase === "winner") {
      return (
        <WinnerScreen
          state={state}
          winner={game.winner}
          onPlayAgain={() => {
            setStartHandoff(true);
            actions.playAgainSamePlayers();
          }}
          onNewGame={() => {
            setSetupStep(0);
            actions.newGame();
          }}
        />
      );
    }
    return (
      <SetupScreen
        spotifyStatus={spotify.status}
        error={spotify.error ?? mixError ?? playlist.error}
        loading={playlist.loading}
        mixProgress={mixProgress}
        userPlaylistsLoading={playlist.loadingUserPlaylists}
        userPlaylists={playlist.userPlaylists}
        playlists={state.playlists}
        players={state.players}
        settings={state.settings}
        canStart={game.canStart}
        initialStep={setupStep}
        onConnectSpotify={spotify.connect}
        onDisconnectSpotify={spotify.disconnect}
        onBuildMix={handleBuildMix}
        onLoadPlaylist={handleLoadPlaylist}
        onLoadPlaylistById={handleLoadPlaylistById}
        onLoadUserPlaylists={handleLoadUserPlaylists}
        onLoadDeveloperTracks={actions.loadDeveloperTracks}
        onRemovePlaylist={actions.removePlaylist}
        onAddPlayer={actions.addPlayer}
        onEditPlayer={actions.editPlayer}
        onRemovePlayer={actions.removePlayer}
        onSettingsChange={actions.updateSettings}
        onStart={() => {
          setStartHandoff(true);
          actions.startGame();
        }}
      />
    );
  }

  return (
    <>
      {offline ? (
        <p role="alert" className="bg-cobalt px-5 py-2 text-center text-[15px] font-semibold text-white">
          You’re offline. Songs need internet to play.
        </p>
      ) : null}
      {renderPhase()}
    </>
  );
}
