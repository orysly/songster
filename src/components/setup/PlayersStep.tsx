import { X } from "lucide-react";
import { useState } from "react";
import type { Player } from "../../types/game";
import { decadeColor } from "../../utils/slots";

type Props = {
  players: Player[];
  onAdd: (name: string) => void;
  onEdit: (id: string, name: string) => void;
  onRemove: (id: string) => void;
};

export function PlayersStep({ players, onAdd, onEdit, onRemove }: Props) {
  const [name, setName] = useState("");

  return (
    <>
      <h1 className="text-5xl">Who’s playing?</h1>
      <p className="mt-3 text-quiet">Two or more. You’ll pass one phone around.</p>
      <ul className="mt-8">
        {players.map((player, index) => (
          <li key={player.id} className="rise flex items-center gap-3 border-b border-line">
            <span
              aria-hidden="true"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full font-display font-extrabold text-night"
              style={{ backgroundColor: decadeColor(1960 + (index % 7) * 10) }}
            >
              {player.name.slice(0, 1).toUpperCase()}
            </span>
            <input
              aria-label={`Name of player ${index + 1}`}
              className="min-h-14 min-w-0 flex-1 bg-transparent text-lg font-semibold outline-offset-0"
              defaultValue={player.name}
              maxLength={24}
              onBlur={(event) => {
                if (event.target.value.trim()) onEdit(player.id, event.target.value);
                else event.target.value = player.name;
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") event.currentTarget.blur();
              }}
            />
            <button
              type="button"
              aria-label={`Remove ${player.name}`}
              className="-mr-3 grid h-11 w-11 shrink-0 place-items-center text-quiet hover:text-ink"
              onClick={() => onRemove(player.id)}
            >
              <X className="h-5 w-5" />
            </button>
          </li>
        ))}
      </ul>
      <form
        className="mt-4 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          onAdd(name);
          setName("");
        }}
      >
        <input
          aria-label="New player name"
          className="min-h-14 min-w-0 flex-1 rounded-full bg-panel px-6 placeholder:text-quiet"
          placeholder={players.length === 0 ? "First player’s name" : "Next player’s name"}
          autoComplete="off"
          enterKeyHint="done"
          maxLength={24}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <button
          type="submit"
          disabled={!name.trim()}
          className="min-h-14 shrink-0 rounded-full bg-ink px-6 font-semibold text-ground disabled:bg-panel disabled:text-quiet"
        >
          Add
        </button>
      </form>
    </>
  );
}
