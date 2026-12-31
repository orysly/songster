import { Button } from "../components/shared/Button";
import { Disc } from "../components/shared/Disc";

type Props = {
  name: string;
  detail: string;
  onReady: () => void;
  /** Lets the person still holding the phone fix what they just tapped. */
  backLabel?: string;
  onBack?: () => void;
};

/** Shown whenever the phone changes hands, so nobody has to guess who is next. */
export function HandoffScreen({ name, detail, onReady, backLabel, onBack }: Props) {
  return (
    <main className="pt-safe pb-safe flex min-h-dvh flex-col bg-cobalt px-5 text-center text-white">
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center py-6">
        <Disc className="pop w-40" />
        <h1 className="mt-8">
          <span className="block text-2xl">Hand the phone to</span>
          <span className="mt-2 block text-6xl [overflow-wrap:anywhere]">{name}</span>
        </h1>
        <p className="mt-4 max-w-xs text-lg leading-snug">{detail}</p>
      </div>
      <div className="mx-auto grid w-full max-w-lg gap-1">
        <Button className="!bg-white !text-night" onClick={onReady}>
          <span className="truncate">I’m {name}</span>
        </Button>
        {onBack ? (
          <Button variant="quiet" className="!text-white" onClick={onBack}>
            {backLabel}
          </Button>
        ) : null}
      </div>
    </main>
  );
}
