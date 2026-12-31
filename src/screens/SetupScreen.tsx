import { ChevronLeft } from "lucide-react";
import { useState } from "react";
import { MusicStep, type MusicStepProps } from "../components/setup/MusicStep";
import { PlayersStep } from "../components/setup/PlayersStep";
import { ReadyStep } from "../components/setup/ReadyStep";
import { Button } from "../components/shared/Button";
import { Stage } from "../components/shared/Stage";
import { ROUTES } from "../hooks/useRoute";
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

const backClass = "-ml-2.5 grid h-11 w-11 place-items-center";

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
        <div className="grid min-h-11 grid-cols-[1fr_auto_1fr] items-center">
          {activeStep === 0 ? (
            <a href={ROUTES.home} aria-label="Back to the start page" className={backClass}>
              <ChevronLeft className="h-6 w-6" />
            </a>
          ) : (
            <button type="button" aria-label="Back" className={backClass} onClick={() => goTo(activeStep - 1)}>
              <ChevronLeft className="h-6 w-6" />
            </button>
          )}
          <p className="text-[15px] text-quiet">Step {activeStep + 1} of 3</p>
        </div>
      }
      footer={
        activeStep === 1 && !musicReady && !hint ? null : (
          <>
            {hint ? <p className="text-center text-sm text-quiet">{hint}</p> : null}
            {activeStep === 0 ? (
              <Button disabled={!playersReady} onClick={() => goTo(1)}>
                Next
              </Button>
            ) : activeStep === 1 ? (
              musicReady ? (
                <Button onClick={() => goTo(2)}>Next</Button>
              ) : null
            ) : (
              <Button disabled={!musicReady || !(canStart || testDeck)} onClick={props.onStart}>
                Start the game
              </Button>
            )}
          </>
        )
      }
    >
      {activeStep === 0 ? (
        <PlayersStep
          players={players}
          onAdd={props.onAddPlayer}
          onEdit={props.onEditPlayer}
          onRemove={props.onRemovePlayer}
        />
      ) : activeStep === 1 ? (
        <MusicStep {...props} />
      ) : (
        <ReadyStep
          players={players}
          songCount={songCount}
          settings={settings}
          onSettingsChange={props.onSettingsChange}
          onEditPlayers={() => goTo(0)}
          onEditMusic={() => goTo(1)}
        />
      )}
    </Stage>
  );
}
