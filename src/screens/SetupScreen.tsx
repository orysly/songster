import { useState } from "react";
import { MusicStep, type MusicStepProps } from "../components/setup/MusicStep";
import { PlayersStep } from "../components/setup/PlayersStep";
import { ReadyStep } from "../components/setup/ReadyStep";
import { Button } from "../components/shared/Button";
import { Logo } from "../components/shared/Logo";
import { Stage } from "../components/shared/Stage";
import type { GameSettings, Player } from "../types/game";

type Props = MusicStepProps & {
  players: Player[];
  settings: GameSettings;
  canStart: boolean;
  onAddPlayer: (name: string) => void;
  onEditPlayer: (id: string, name: string) => void;
  onRemovePlayer: (id: string) => void;
  onSettingsChange: (settings: Partial<GameSettings>) => void;
  onStart: () => void;
};

const STEPS = ["Players", "Music", "Ready"];

export function SetupScreen(props: Props) {
  const { players, playlists, settings, canStart, spotifyStatus } = props;
  const songCount = new Set(playlists.flatMap((playlist) => playlist.tracks.map((track) => track.id))).size;
  const testDeck = playlists.some((playlist) => playlist.id === "developer-fallback");
  const playersReady = players.length >= 2;
  const musicReady = testDeck || (spotifyStatus === "connected" && songCount >= 10);

  // Pick up where the host left off, e.g. when Spotify sends them back after signing in.
  const [step, setStep] = useState(() => (!playersReady ? 0 : songCount === 0 ? 1 : 2));
  // Losing Spotify or a player on a later step brings you back to the one that needs fixing.
  const connecting = spotifyStatus === "connecting";
  const activeStep = !playersReady ? 0 : !musicReady && !connecting ? Math.min(step, 1) : step;

  function goTo(next: number) {
    setStep(next);
    window.scrollTo(0, 0);
  }

  const hint =
    activeStep === 0 && !playersReady
      ? players.length === 0
        ? "Add two players to continue"
        : "Add one more player"
      : activeStep === 1 && spotifyStatus === "connected" && songCount > 0 && songCount < 10
        ? `Add at least ${10 - songCount} more songs`
        : null;

  return (
    <Stage
      header={
        <div className="flex items-center justify-between gap-3">
          <Logo />
          <nav aria-label="Setup steps" className="-mr-2 flex">
            {STEPS.map((label, index) => {
              const reachable = index === 0 || (playersReady && (index === 1 || musicReady));
              return (
                <button
                  key={label}
                  type="button"
                  disabled={!reachable}
                  aria-current={index === activeStep ? "step" : undefined}
                  className={`min-h-11 px-2 text-[15px] font-semibold transition ${
                    index === activeStep ? "text-ink" : "text-quiet disabled:opacity-60"
                  }`}
                  onClick={() => goTo(index)}
                >
                  {label}
                </button>
              );
            })}
          </nav>
        </div>
      }
      footer={
        activeStep === 1 && !musicReady && !hint ? null : <>
          {hint ? <p className="text-center text-sm text-quiet">{hint}</p> : null}
          {activeStep === 0 ? (
            <Button disabled={!playersReady} onClick={() => goTo(1)}>
              Next: music
            </Button>
          ) : activeStep === 1 ? (
            musicReady ? (
              <Button onClick={() => goTo(2)}>Next: ready</Button>
            ) : null
          ) : (
            <Button disabled={!musicReady || !(canStart || testDeck)} onClick={props.onStart}>
              Start the game
            </Button>
          )}
        </>
      }
    >
      {activeStep === 0 ? (
        <PlayersStep players={players} onAdd={props.onAddPlayer} onEdit={props.onEditPlayer} onRemove={props.onRemovePlayer} />
      ) : activeStep === 1 ? (
        <MusicStep {...props} />
      ) : (
        <ReadyStep players={players} songCount={songCount} settings={settings} onSettingsChange={props.onSettingsChange} />
      )}
    </Stage>
  );
}
