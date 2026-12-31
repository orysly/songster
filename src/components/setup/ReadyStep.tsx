import { useState } from "react";
import type { GameSettings, Player } from "../../types/game";
import { ROUTES } from "../../hooks/useRoute";
import { Segmented } from "../shared/Segmented";
import { Switch } from "../shared/Switch";

type Props = {
  players: Player[];
  songCount: number;
  settings: GameSettings;
  onSettingsChange: (settings: Partial<GameSettings>) => void;
  onEditPlayers: () => void;
  onEditMusic: () => void;
};

const TARGETS = [50, 75, 100, 150];

function isIphoneBrowser(): boolean {
  return /iPhone|iPad/.test(navigator.userAgent) && !window.matchMedia("(display-mode: standalone)").matches;
}

export function ReadyStep({ players, songCount, settings, onSettingsChange, onEditPlayers, onEditMusic }: Props) {
  const [customizing, setCustomizing] = useState(false);
  // A saved game may hold a target from the old free-form field.
  const targets = [...new Set([...TARGETS, settings.targetScore])].sort((a, b) => a - b);
  return (
    <>
      <h1 className="text-5xl">Ready to play?</h1>
      <div className="mt-5">
        <SummaryRow
          title={players.map((player) => player.name).join(", ")}
          detail={`${players[0].name} goes first`}
          editLabel="Change players"
          onEdit={onEditPlayers}
        />
        <SummaryRow title={`${songCount} songs`} detail="Shuffled" editLabel="Change music" onEdit={onEditMusic} />
        <SummaryRow
          title={`First to ${settings.targetScore} points`}
          detail={`${settings.snippetSeconds}-second clips, ${settings.allowReplay ? "replays allowed" : "one listen only"}`}
          editLabel={customizing ? "Close game options" : "Change game options"}
          expanded={customizing}
          onEdit={() => setCustomizing(!customizing)}
        />
      </div>
      {customizing ? (
        <div className="rise">
          <h2 className="mb-3 mt-7 text-xl">First to</h2>
          <Segmented
            label="Points needed to win"
            value={settings.targetScore}
            options={targets.map((target) => ({ value: target, label: String(target) }))}
            onChange={(targetScore) => onSettingsChange({ targetScore })}
          />
          <h2 className="mb-3 mt-7 text-xl">Clip length</h2>
          <Segmented
            label="Clip length"
            value={settings.snippetSeconds}
            options={([15, 30, 45] as const).map((seconds) => ({ value: seconds, label: `${seconds} sec` }))}
            onChange={(snippetSeconds) => onSettingsChange({ snippetSeconds })}
          />
          <div className="mt-5">
            <Switch
              label="Allow replays"
              detail="Hear the clip as often as you like"
              checked={settings.allowReplay}
              onChange={(allowReplay) => onSettingsChange({ allowReplay })}
            />
          </div>
        </div>
      ) : null}
      <p className="mt-auto pt-8 text-center text-sm text-quiet">
        New here?{" "}
        <a className="font-semibold text-ink underline underline-offset-4" href={ROUTES.how}>
          See how it works
        </a>
        {isIphoneBrowser() ? (
          <span className="mt-2 block">For full screen, tap Share, then Add to Home Screen.</span>
        ) : null}
      </p>
    </>
  );
}

function SummaryRow(props: {
  title: string;
  detail: string;
  editLabel: string;
  /** Only for a row that opens in place. */
  expanded?: boolean;
  onEdit: () => void;
}) {
  return (
    <div className="flex min-h-16 items-center gap-3 border-b border-line">
      <p className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{props.title}</span>
        <span className="block truncate text-sm text-quiet">{props.detail}</span>
      </p>
      <button
        type="button"
        aria-label={props.editLabel}
        aria-expanded={props.expanded}
        className="min-h-11 shrink-0 text-[15px] font-semibold text-accent"
        onClick={props.onEdit}
      >
        {props.expanded ? "Done" : "Change"}
      </button>
    </div>
  );
}
