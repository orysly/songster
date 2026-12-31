import { X } from "lucide-react";
import { useRef } from "react";
import type { Player } from "../../types/game";
import { Button } from "../shared/Button";

type Props = {
  players: Player[];
  currentPlayerId: string;
  targetScore: number;
  onQuit: () => void;
};

export function GameHeader({ players, currentPlayerId, targetScore, onQuit }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  return (
    <header className="flex items-center gap-2">
      <ul className="no-scrollbar flex min-w-0 flex-1 gap-4 overflow-x-auto" aria-label={`Scores, first to ${targetScore} wins`}>
        {players.map((player) => (
          <li
            key={player.id}
            className={`flex shrink-0 items-baseline gap-1.5 border-b-[3px] py-1.5 text-[15px] ${
              player.id === currentPlayerId ? "border-accent font-semibold" : "border-transparent text-quiet"
            }`}
          >
            <span className="max-w-24 truncate">{player.name}</span>
            <span className="font-display text-lg font-extrabold tabular-nums">{player.score}</span>
          </li>
        ))}
      </ul>
      <button
        type="button"
        aria-label="End game"
        className="-mr-2 grid h-11 w-11 shrink-0 place-items-center text-quiet hover:text-ink"
        onClick={() => dialogRef.current?.showModal()}
      >
        <X className="h-5 w-5" />
      </button>
      <dialog
        ref={dialogRef}
        className="w-[min(22rem,calc(100vw-2rem))] rounded-3xl bg-ground p-6 text-center text-ink backdrop:bg-black/60"
      >
        <h2 className="text-2xl">End this game?</h2>
        <p className="mt-2 text-quiet">Scores and timelines will be lost. Your players and songs stay.</p>
        <div className="mt-6 grid gap-2">
          <Button onClick={() => dialogRef.current?.close()}>Keep playing</Button>
          <Button variant="quiet" className="!text-bad" onClick={onQuit}>
            End game
          </Button>
        </div>
      </dialog>
    </header>
  );
}
