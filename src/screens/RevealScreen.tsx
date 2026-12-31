import { GameHeader } from "../components/game/GameHeader";
import { Button } from "../components/shared/Button";
import { Disc } from "../components/shared/Disc";
import { Stage } from "../components/shared/Stage";
import { Switch } from "../components/shared/Switch";
import type { GameState, Player } from "../types/game";
import { getNextPlayerIndex } from "../utils/scoring";
import { describeSlot, sleeveStyle } from "../utils/slots";
import { getCorrectInsertionRange } from "../utils/timelineRules";

type Props = {
  state: GameState;
  currentPlayer: Player;
  onToggle: (kind: "artistCorrect" | "titleCorrect", value: boolean) => void;
  onFinishTurn: () => void;
  onQuit: () => void;
};

function signed(points: number): string {
  return points > 0 ? `+${points}` : points < 0 ? `−${-points}` : "0";
}

export function RevealScreen({ state, currentPlayer, onToggle, onFinishTurn, onQuit }: Props) {
  const { turn } = state;
  const track = turn.currentTrack;
  if (!track) return null;
  const correct = Boolean(turn.placementCorrect);
  // With double or nothing, naming the song still softens the loss.
  const canNameSong = correct || turn.doubleOrNothing;
  const nextPlayer = state.players[getNextPlayerIndex(state.players, turn.currentPlayerIndex)];
  // The button below applies the points, so work out here whether that ends the game.
  const gameOver =
    currentPlayer.score + turn.pointsAwarded >= state.settings.targetScore || state.deck.length === 0;

  return (
    <Stage
      header={
        <GameHeader
          players={state.players}
          activePlayerId={currentPlayer.id}
          targetScore={state.settings.targetScore}
          onQuit={onQuit}
        />
      }
      footer={
        <Button onClick={onFinishTurn}>
          <span className="truncate">{gameOver ? "See who won" : `Next: ${nextPlayer.name}’s turn`}</span>
        </Button>
      }
    >
      <div className="pop relative mx-auto w-48 [@media(max-height:700px)]:w-40">
        <div
          className="relative grid aspect-square place-items-center overflow-hidden rounded-2xl bg-cover bg-center"
          style={{
            ...sleeveStyle(track.releaseYear),
            backgroundImage: track.artworkUrl ? `url("${track.artworkUrl}")` : undefined
          }}
        >
          <span
            className={`font-display text-6xl font-extrabold tracking-tight ${track.artworkUrl ? "rounded-xl px-3 pb-1" : ""}`}
            style={track.artworkUrl ? sleeveStyle(track.releaseYear) : undefined}
          >
            {track.releaseYear}
          </span>
        </div>
        <Disc mood={correct ? "happy" : "sad"} className="absolute -bottom-5 -right-16 w-24" />
      </div>
      <div className="mt-5 text-center">
        <h1 className="text-3xl [overflow-wrap:anywhere]">{track.title}</h1>
        <p className="mt-1.5">{track.artists.join(", ")}</p>
        <p className={`mt-3 font-semibold ${correct ? "text-good" : "text-bad"}`}>
          {correct
            ? "Right spot. It joins the timeline."
            : `Wrong spot. It goes ${describeSlot(currentPlayer.timeline, getCorrectInsertionRange(currentPlayer.timeline, track).minIndex)}.`}
        </p>
        {track.spotifyUrl ? (
          <a
            className="inline-flex min-h-11 items-center text-[15px] text-quiet underline underline-offset-4"
            href={track.spotifyUrl}
            target="_blank"
            rel="noreferrer"
          >
            Open in Spotify
          </a>
        ) : null}
      </div>

      {canNameSong ? (
        <section className="mt-4 rounded-3xl bg-panel px-5 py-3">
          <h2 className="pt-2 text-xl [overflow-wrap:anywhere]">Did {currentPlayer.name} also name…</h2>
          <Switch
            label="The artist"
            checked={turn.artistCorrect}
            onChange={(value) => onToggle("artistCorrect", value)}
          />
          <Switch label="The title" checked={turn.titleCorrect} onChange={(value) => onToggle("titleCorrect", value)} />
        </section>
      ) : (
        <p className="mt-2 text-center text-[15px] text-quiet">Artist and title only count in the right spot.</p>
      )}

      <section className="mt-5" aria-label="Points this round">
        <div className="flex items-center gap-3 py-2">
          <p className="min-w-0 flex-1">
            <span className="block truncate font-semibold">{currentPlayer.name}</span>
            {turn.doubleOrNothing ? (
              <span className="block text-sm text-quiet">
                Double or nothing: {turn.pointsAwarded > 0 ? "all three right" : "needed all three, lost 5 per miss"}
              </span>
            ) : null}
          </p>
          <span
            aria-live="polite"
            className={`font-display text-4xl font-extrabold tabular-nums ${turn.pointsAwarded < 0 ? "text-bad" : ""}`}
          >
            {signed(turn.pointsAwarded)}
          </span>
        </div>
      </section>
    </Stage>
  );
}
