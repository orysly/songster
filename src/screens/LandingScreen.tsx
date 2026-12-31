import { useState } from "react";
import { ButtonLink } from "../components/shared/Button";
import { Dino } from "../components/shared/Dino";
import { Sleeve } from "../components/shared/Sleeve";
import { BRAND } from "../config/brand";
import { ROUTES } from "../hooks/useRoute";
import { loadGameState } from "../services/storage";

const IN_PROGRESS = ["playing", "tension", "reveal"];
const YEARS = [1965, 1984, 1999, 2007, 2016];

/** One screen: what it is, what it looks like, and one way in. */
export function LandingScreen() {
  const [gameInProgress] = useState(() => IN_PROGRESS.includes(loadGameState()?.phase ?? "setup"));

  return (
    <main className="flex min-h-svh flex-col overflow-hidden bg-cobalt text-white">
      <div className="pt-safe mx-auto w-full max-w-xl px-5">
        <h1 className="mt-6 text-[clamp(4.2rem,21vw,8rem)] leading-[0.9]">{BRAND.productName}</h1>
        <p className="mt-4 max-w-sm text-xl leading-snug [text-wrap:balance]">
          Hear a song and guess when it came out.
        </p>
        <p className="mt-2 max-w-sm text-xl font-bold leading-snug">Bring your own Spotify playlists. One phone is enough.</p>
      </div>

      <div aria-hidden="true" className="relative mx-auto my-auto w-full max-w-xl pb-12 pt-6">
        <Dino className="mx-auto w-[min(72vw,20rem,33svh)]" />
        <div className="absolute inset-x-0 bottom-0 flex justify-center gap-2">
          {YEARS.map((year, index) => (
            <div
              key={year}
              className="shrink-0"
              style={{ transform: `rotate(${(index - 2) * 4}deg) translateY(${Math.abs(index - 2) * 7}px)` }}
            >
              <Sleeve year={year} className="w-[5.5rem] sm:w-28" />
            </div>
          ))}
        </div>
      </div>

      <div className="pb-safe mx-auto grid w-full max-w-xl gap-1 px-5 pt-6 text-center">
        <ButtonLink className="!bg-white text-lg !text-night" href={ROUTES.play}>
          {gameInProgress ? "Continue your game" : "Start a game"}
        </ButtonLink>
        <ButtonLink variant="quiet" className="!text-base !text-white" href={ROUTES.how}>
          How it works
        </ButtonLink>
        <p className="text-sm">The host needs Spotify Premium.</p>
      </div>
    </main>
  );
}
