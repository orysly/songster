import { Timeline } from "../components/game/Timeline";
import { Button } from "../components/shared/Button";
import { Dino } from "../components/shared/Dino";
import { Stage } from "../components/shared/Stage";
import type { GameState, Player } from "../types/game";

type Props = {
  state: GameState;
  winner: Player | null;
  onPlayAgain: () => void;
  onNewGame: () => void;
};

export function WinnerScreen({ state, winner, onPlayAgain, onNewGame }: Props) {
  const ranked = [...state.players].sort((a, b) => b.score - a.score);
  // When the songs run out nobody hit the target, so the highest score takes it.
  const leaders = ranked.filter((player) => player.score === ranked[0]?.score);
  const champion = winner ?? (leaders.length === 1 ? leaders[0] : null);

  return (
    <Stage
      footer={
        <>
          <Button onClick={onPlayAgain}>Play again</Button>
          <Button variant="quiet" onClick={onNewGame}>
            New players and music
          </Button>
        </>
      }
    >
      <div className="-mx-5 -mt-5 bg-cobalt px-5 pb-10 pt-12 text-center text-white sm:mt-0 sm:rounded-3xl">
        <Dino mood="happy" className="pop mx-auto w-44" />
        <h1 className="mt-6 text-5xl [overflow-wrap:anywhere]">{champion ? `${champion.name} wins!` : "It’s a tie!"}</h1>
        {state.turn.deckRunOut ? <p className="mt-3">You played every song in the deck.</p> : null}
      </div>
      <ol className="mt-4">
        {ranked.map((player) => {
          const songs = player.timeline.filter((track) => !track.isYearMarker).length;
          return (
            <li key={player.id} className="flex min-h-16 items-center gap-3 border-b border-line">
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{player.name}</span>
                <span className="block text-sm text-quiet">
                  {songs} {songs === 1 ? "song" : "songs"} placed
                </span>
              </span>
              <span className="font-display text-3xl font-extrabold tabular-nums">{player.score}</span>
            </li>
          );
        })}
      </ol>
      {champion ? (
        <section className="mt-7">
          <h2 className="mb-3 text-xl [overflow-wrap:anywhere]">{champion.name}’s timeline</h2>
          <Timeline timeline={champion.timeline} selectedIndex={null} />
        </section>
      ) : null}
    </Stage>
  );
}
