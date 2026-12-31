import { useEffect, useState } from "react";
import type { PlaylistMeta, Track } from "./types/game";
import { isSpotifyRedirect } from "./hooks/useRoute";
import { useGameState } from "./hooks/useGameState";
import { useSpotifyAuth } from "./hooks/useSpotifyAuth";
import { useSpotifyPlayer } from "./hooks/useSpotifyPlayer";
import { useSpotifyPlaylist } from "./hooks/useSpotifyPlaylist";
import { searchItunesReleaseDate } from "./services/itunesApi";
import { loadSongCatalog } from "./services/songCatalog";
import { lookUpSong } from "./services/songLookup";
import { fetchOriginalReleaseDate } from "./services/spotifyApi";
import type { Era, Genre } from "./data/builtinPlaylists";
import { BUILT_IN_HITS, findHits, MIX_SIZE, pickHits } from "./data/hits";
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
  // Setup opens on the players, except right after a Spotify sign-in (music) or an ended game (summary).
  const [setupStep, setSetupStep] = useState(() => (isSpotifyRedirect() ? 1 : 0));
  // The phone changes hands at the start of every turn, but not after a skipped song.
  const [handoff, setHandoff] = useState(false);
  const [hits, setHits] = useState(BUILT_IN_HITS);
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

  useEffect(() => {
    void loadSongCatalog().then((catalog) => {
      if (catalog) setHits(catalog);
    });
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

  function buildMix(eras: Era[], genres: Genre[]) {
    const tracks = pickHits(findHits(hits, eras, genres, game.state.originalDeck), MIX_SIZE);
    if (tracks.length === 0) return;
    addToDeck(
      { id: `mix-${Date.now()}`, name: mixName(eras, genres), usableCount: tracks.length, skippedCount: 0, tracks },
      tracks
    );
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
      async (token) => {
        if (track.spotifyUri) return track.spotifyUri;
        const source = await lookUpSong(track, token);
        if (!source) game.actions.dropSong(track.id);
        return source?.spotifyUri ?? null;
      },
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
    setHandoff(true);
    game.actions.applyPoints();
    game.actions.nextPlayer();
  }

  async function abortGame() {
    await player.pause();
    setSetupStep(2);
    game.actions.abortGame();
  }

  // Collection songs only have a name until Spotify is asked. Stay a few songs ahead of the game.
  const upcoming = [game.state.turn.currentTrack, ...game.state.deck.slice(0, 3)].filter(
    (track) => track && !track.spotifyUri
  );
  const upcomingIds = upcoming.map((track) => track?.id).join();
  useEffect(() => {
    if (spotify.status !== "connected" || !upcomingIds) return;
    let active = true;
    const lookAhead = async () => {
      const token = await spotify.refreshToken();
      for (const track of upcoming) {
        if (!token || !track || !active) return;
        const source = await lookUpSong(track, token);
        if (source) game.actions.setSongSource(track.id, source);
        else game.actions.dropSong(track.id);
      }
    };
    // A failed look-ahead is harmless: tapping the record asks again and shows the error.
    lookAhead().catch((error) => console.warn("Looking up songs failed", error));
    return () => {
      active = false;
    };
    // The ids say when there is something new to look up.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [upcomingIds, spotify.status]);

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
          if (handoff) {
            return (
              <HandoffScreen
                name={currentPlayer.name}
                detail="It’s your turn to guess."
                onReady={() => setHandoff(false)}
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
            setHandoff(true);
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
        error={spotify.error ?? playlist.error}
        loading={playlist.loading}
        userPlaylistsLoading={playlist.loadingUserPlaylists}
        userPlaylists={playlist.userPlaylists}
        playlists={state.playlists}
        players={state.players}
        settings={state.settings}
        canStart={game.canStart}
        initialStep={setupStep}
        onConnectSpotify={spotify.connect}
        onDisconnectSpotify={spotify.disconnect}
        hits={hits}
        onBuildMix={buildMix}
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
          setHandoff(true);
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
