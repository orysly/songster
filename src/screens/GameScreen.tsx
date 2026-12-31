import { useState } from "react";
import { GameHeader } from "../components/game/GameHeader";
import { Timeline } from "../components/game/Timeline";
import { Button } from "../components/shared/Button";
import { Disc } from "../components/shared/Disc";
import { ErrorBanner } from "../components/shared/ErrorBanner";
import { Stage } from "../components/shared/Stage";
import { Switch } from "../components/shared/Switch";
import type { GameState, Player } from "../types/game";
import type { PlaybackError } from "../types/spotify";
import { describeSlot } from "../utils/slots";

type Props = {
  state: GameState;
  currentPlayer: Player;
  playbackError: PlaybackError | null;
  isConnecting: boolean;
  isPlaying: boolean;
  remainingSeconds: number;
  onPlay: () => void;
  onPause: () => void;
  onLockPlacement: (isDoubleOrNothing: boolean) => void;
  onSelectInsertion: (index: number) => void;
  onSkipTrack: () => void;
  onQuit: () => void;
  onClearPlaybackError: () => void;
};

const RING = 2 * Math.PI * 104;

export function GameScreen({
  state,
  currentPlayer,
  playbackError,
  isConnecting,
  isPlaying,
  remainingSeconds,
  onPlay,
  onPause,
  onLockPlacement,
  onSelectInsertion,
  onSkipTrack,
  onQuit,
  onClearPlaybackError
}: Props) {
  const [double, setDouble] = useState(false);
  const { selectedInsertionIndex: selected, hasPlayedSnippet } = state.turn;
  const { allowReplay, snippetSeconds } = state.settings;
  const replayBlocked = hasPlayedSnippet && !allowReplay;
  const discAction = isConnecting
    ? "Connecting to Spotify…"
    : isPlaying
    ? allowReplay
      ? "Tap to pause"
      : `${remainingSeconds} seconds left`
    : replayBlocked
      ? "That was your one listen"
      : hasPlayedSnippet
        ? "Tap to hear it again"
        : "Tap the record to play";

  return (
    <Stage
      header={
        <GameHeader
          players={state.players}
          currentPlayerId={currentPlayer.id}
          targetScore={state.settings.targetScore}
          onQuit={onQuit}
        />
      }
      footer={
        selected === null ? (
          <p className="grid min-h-14 place-items-center text-center text-quiet">
            Tap a gap in the timeline to place the song
          </p>
        ) : (
          <>
            {!currentPlayer.hasUsedDoubleOrNothing ? (
              <Switch
                label="Double or nothing"
                detail="Get year, artist and title for +30. Lose 5 for each miss. Once per game."
                checked={double}
                onChange={setDouble}
              />
            ) : null}
            <Button onClick={() => onLockPlacement(double && !currentPlayer.hasUsedDoubleOrNothing)}>Lock it in</Button>
          </>
        )
      }
    >
      <h1 className="text-center text-4xl [overflow-wrap:anywhere]">{currentPlayer.name}, you’re up</h1>
      <div className="mt-3 empty:hidden">
        <ErrorBanner
          message={playbackError?.message ?? null}
          actionLabel="Try again"
          onAction={onPlay}
          onDismiss={onClearPlaybackError}
        />
      </div>

      <div className="my-auto flex flex-col items-center py-5 [@media(max-height:700px)]:py-2">
        <button
          type="button"
          aria-label={isPlaying ? "Pause the clip" : hasPlayedSnippet ? "Play the clip again" : "Play the clip"}
          disabled={!state.turn.currentTrack || isConnecting || (isPlaying ? !allowReplay : replayBlocked)}
          className="relative w-52 rounded-full transition active:scale-95 [@media(max-height:700px)]:w-36"
          onClick={isPlaying ? onPause : onPlay}
        >
          <Disc mood={isPlaying ? "listening" : "idle"} className="w-full p-2.5" />
          <svg viewBox="0 0 216 216" aria-hidden="true" className="absolute inset-0 -rotate-90">
            <circle
              cx="108"
              cy="108"
              r="104"
              fill="none"
              stroke="rgb(var(--accent))"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={RING}
              strokeDashoffset={RING * (1 - remainingSeconds / snippetSeconds)}
              className="transition-[stroke-dashoffset] duration-1000 ease-linear"
              opacity={isPlaying ? 1 : 0}
            />
          </svg>
        </button>
        <p aria-live="polite" className="mt-3 font-semibold">
          {discAction}
        </p>
        <Button variant="quiet" onClick={onSkipTrack}>
          Skip this song (−5)
        </Button>
      </div>

      <section aria-label={`${currentPlayer.name}’s timeline`}>
        <Timeline
          timeline={currentPlayer.timeline}
          selectedIndex={selected}
          onSelect={onSelectInsertion}
        />
        <p className="mt-3 min-h-[3em] text-center text-[15px] text-quiet">
          {selected === null ? (
            "Know the artist or title? Say it for +5 each."
          ) : (
            <>
              You’re saying it came out{" "}
              <strong className="text-ink">{describeSlot(currentPlayer.timeline, selected)}</strong>. Artist and title
              are +5 each, so say them now.
            </>
          )}
        </p>
      </section>
    </Stage>
  );
}
