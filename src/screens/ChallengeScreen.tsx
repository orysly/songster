import { useState } from "react";
import { GameHeader } from "../components/game/GameHeader";
import { Timeline } from "../components/game/Timeline";
import { Button } from "../components/shared/Button";
import { Stage } from "../components/shared/Stage";
import type { GameState, Player } from "../types/game";
import { describeSlot, voteOptions, type Vote } from "../utils/slots";

type Props = {
  state: GameState;
  currentPlayer: Player;
  onSubmit: (votes: Record<string, Vote>) => void;
  onQuit: () => void;
};

export function ChallengeScreen({ state, currentPlayer, onSubmit, onQuit }: Props) {
  const [votes, setVotes] = useState<Record<string, Vote>>({});
  const challengers = state.players.filter((player) => player.id !== currentPlayer.id);
  const waiting = challengers.filter((player) => !votes[player.id]);
  const slot = state.turn.selectedInsertionIndex ?? 0;
  const options = voteOptions(currentPlayer.timeline, slot);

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
        <Button disabled={waiting.length > 0} onClick={() => onSubmit(votes)}>
          {waiting.length === 0
            ? "Reveal the song"
            : waiting.length === 1
              ? `Waiting for ${waiting[0].name}`
              : `Waiting for ${waiting.length} bets`}
        </Button>
      }
    >
      <h1 className="text-center text-4xl [overflow-wrap:anywhere]">Is {currentPlayer.name} right?</h1>
      <p className="mt-3 text-center text-quiet">
        {currentPlayer.name} says it came out{" "}
        <strong className="text-ink">{describeSlot(currentPlayer.timeline, slot)}</strong>. Everyone else, place a bet:
        +2 if you’re right, −2 if not.
      </p>
      <div className="mt-6">
        <Timeline timeline={currentPlayer.timeline} selectedIndex={slot} />
      </div>
      <div className="mt-6 grid gap-6">
        {challengers.map((challenger) => (
          <fieldset key={challenger.id}>
            <legend className="mb-2 font-display text-xl font-extrabold">{challenger.name}</legend>
            <div className="flex gap-2">
              {options.map(({ vote, label, detail }) => {
                const selected = votes[challenger.id] === vote;
                return (
                  <button
                    key={vote}
                    type="button"
                    aria-pressed={selected}
                    className={`min-h-16 min-w-0 flex-1 rounded-2xl px-1 transition active:scale-[0.97] ${
                      selected ? "bg-ink text-ground" : "bg-panel"
                    }`}
                    onClick={() => setVotes((current) => ({ ...current, [challenger.id]: vote }))}
                  >
                    <span className="block font-semibold">{label}</span>
                    <span className={`block text-sm ${selected ? "opacity-75" : "text-quiet"}`}>{detail}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>
    </Stage>
  );
}
