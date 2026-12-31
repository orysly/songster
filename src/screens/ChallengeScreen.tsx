import { useState } from "react";
import { GameHeader } from "../components/game/GameHeader";
import { Timeline } from "../components/game/Timeline";
import { Stage } from "../components/shared/Stage";
import type { GameState, Player } from "../types/game";
import { getBettingOrder } from "../utils/scoring";
import { describeSlot, voteOptions, type Vote } from "../utils/slots";
import { HandoffScreen } from "./HandoffScreen";

type Props = {
  state: GameState;
  currentPlayer: Player;
  onSubmit: (votes: Record<string, Vote>) => void;
  onQuit: () => void;
};

/** The phone goes round the table; each player bets with one tap. The last one holds it for the reveal. */
export function ChallengeScreen({ state, currentPlayer, onSubmit, onQuit }: Props) {
  const [votes, setVotes] = useState<Record<string, Vote>>({});
  const [turn, setTurn] = useState(0);
  const [handedOver, setHandedOver] = useState(false);
  const bettors = getBettingOrder(state.players, state.turn.currentPlayerIndex);
  const bettor = bettors[turn];
  const previous = bettors[turn - 1];
  const slot = state.turn.selectedInsertionIndex ?? 0;
  const claim = describeSlot(currentPlayer.timeline, slot);

  if (!handedOver) {
    return (
      <HandoffScreen
        key={bettor.id}
        name={bettor.name}
        detail={`Time to bet on ${currentPlayer.name}’s guess.`}
        onReady={() => setHandedOver(true)}
        backLabel={previous ? `Change ${previous.name}’s bet` : undefined}
        onBack={
          previous
            ? () => {
                setTurn(turn - 1);
                setHandedOver(true);
              }
            : undefined
        }
      />
    );
  }

  function bet(vote: Vote) {
    const next = { ...votes, [bettor.id]: vote };
    setVotes(next);
    if (turn === bettors.length - 1) {
      onSubmit(next);
      return;
    }
    setTurn(turn + 1);
    setHandedOver(false);
  }

  return (
    <Stage
      header={
        <GameHeader
          players={state.players}
          activePlayerId={bettor.id}
          targetScore={state.settings.targetScore}
          onQuit={onQuit}
        />
      }
      footer={
        <div className="flex gap-2">
          {voteOptions(currentPlayer.timeline, slot).map(({ vote, label, detail }) => (
            <button
              key={vote}
              type="button"
              className="min-h-24 min-w-0 flex-1 rounded-3xl bg-ink px-1 text-ground transition active:scale-[0.97]"
              onClick={() => bet(vote)}
            >
              <span className="block font-display text-2xl font-extrabold">{label}</span>
              <span className="block text-sm opacity-75">{detail}</span>
            </button>
          ))}
        </div>
      }
    >
      <h1 className="text-center text-4xl [overflow-wrap:anywhere]">
        {bettor.name}, is {currentPlayer.name} right?
      </h1>
      <p className="mt-3 text-center text-quiet">
        {currentPlayer.name} says it came out <strong className="text-ink">{claim}</strong>.
      </p>
      <div className="my-auto py-6">
        <Timeline timeline={currentPlayer.timeline} selectedIndex={slot} />
      </div>
      <p className="text-center text-[15px] text-quiet">Tap your bet. Right is +2, wrong is −2.</p>
    </Stage>
  );
}
