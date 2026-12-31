import type { GameSettings, Player } from "../../types/game";
import { ROUTES } from "../../hooks/useRoute";
import { Segmented } from "../shared/Segmented";
import { Switch } from "../shared/Switch";

type Props = {
  players: Player[];
  songCount: number;
  settings: GameSettings;
  onSettingsChange: (settings: Partial<GameSettings>) => void;
};

const TARGETS = [50, 75, 100, 150];

function isIphoneBrowser(): boolean {
  return /iPhone|iPad/.test(navigator.userAgent) && !window.matchMedia("(display-mode: standalone)").matches;
}

export function ReadyStep({ players, songCount, settings, onSettingsChange }: Props) {
  // A saved game may hold a target from the old free-form field.
  const targets = [...new Set([...TARGETS, settings.targetScore])].sort((a, b) => a - b);
  return (
    <>
      <h1 className="text-5xl">All set</h1>
      <p className="mt-3 text-quiet">
        {players.map((player) => player.name).join(", ")}. {songCount} songs.
      </p>
      <h2 className="mb-3 mt-9 text-xl">First to</h2>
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
      <p className="mt-auto pt-8 text-center text-sm text-quiet">
        New here?{" "}
        <a className="font-semibold text-ink underline underline-offset-4" href={ROUTES.how}>
          See how it works
        </a>
        {isIphoneBrowser() ? <span className="mt-2 block">For full screen, tap Share, then Add to Home Screen.</span> : null}
      </p>
    </>
  );
}
