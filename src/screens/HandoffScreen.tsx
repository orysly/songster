import { Button } from "../components/shared/Button";
import { Dino } from "../components/shared/Dino";

type Props = {
  name: string;
  detail: string;
  onReady: () => void;
};

/** Shown at the start of every turn, so nobody has to guess who is next. */
export function HandoffScreen({ name, detail, onReady }: Props) {
  return (
    <main className="pt-safe pb-safe flex min-h-dvh flex-col bg-cobalt px-5 text-center text-white">
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center py-6">
        <Dino className="pop w-40" />
        <h1 className="mt-8">
          <span className="block text-2xl">Hand the phone to</span>
          <span className="mt-2 block text-6xl [overflow-wrap:anywhere]">{name}</span>
        </h1>
        <p className="mt-4 max-w-xs text-lg leading-snug">{detail}</p>
      </div>
      <div className="mx-auto grid w-full max-w-lg">
        <Button className="!bg-white !text-night" onClick={onReady}>
          <span className="truncate">I’m {name}</span>
        </Button>
      </div>
    </main>
  );
}
