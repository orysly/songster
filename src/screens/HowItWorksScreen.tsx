import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button, ButtonLink } from "../components/shared/Button";
import { Disc } from "../components/shared/Disc";
import { Logo } from "../components/shared/Logo";
import { MysterySleeve, Sleeve } from "../components/shared/Sleeve";
import { ROUTES } from "../hooks/useRoute";

type Slide = { color: string; title: string; body: string; picture: ReactNode };

const tag = "rounded-2xl bg-white px-5 py-3 font-display text-2xl font-extrabold";

const SLIDES: Slide[] = [
  {
    color: "#ffc933",
    title: "Press play",
    body: "On your turn, tap the record. A mystery song plays for the whole room.",
    picture: <Disc mood="listening" className="w-[min(68vw,17rem,38svh)]" />
  },
  {
    color: "#ff7fa8",
    title: "Find its place",
    body: "Everyone builds their own timeline. Slide the song in where you think it belongs, for 5 points.",
    picture: (
      <div className="flex items-center gap-2">
        <Sleeve year={1965} />
        <MysterySleeve />
        <Sleeve year={2007} />
      </div>
    )
  },
  {
    color: "#3fc4b1",
    title: "Say it out loud",
    body: "Know the artist? The title? Call them out before the reveal for 5 more points each.",
    picture: (
      <div className="relative">
        <Disc mood="happy" className="w-[min(60vw,14rem,32svh)]" />
        <span className={`${tag} absolute -left-8 top-0 -rotate-6`}>“ABBA!”</span>
        <span className={`${tag} absolute -right-8 bottom-0 rotate-3`}>“Waterloo!”</span>
      </div>
    )
  },
  {
    color: "#ff8f45",
    title: "Bet on your friends",
    body: "Not your turn? Say if the song is earlier, later, or right where it is. Win 2 or lose 2.",
    picture: (
      <div className="grid justify-items-center gap-5">
        <MysterySleeve className="w-32" />
        <div className="flex gap-2">
          <span className={`${tag} !px-4 !text-xl`}>Earlier</span>
          <span className={`${tag} !bg-night !px-4 !text-xl text-white`}>Agree</span>
          <span className={`${tag} !px-4 !text-xl`}>Later</span>
        </div>
      </div>
    )
  },
  {
    color: "#6c9bff",
    title: "Double or nothing",
    body: "Once per game, risk it. Get year, artist and title all right for 30 points. Every miss costs you 5.",
    picture: (
      <div className="relative">
        <Disc mood="nervous" className="w-[min(60vw,14rem,32svh)]" />
        <span className={`${tag} absolute -right-6 -top-2 rotate-6 !text-4xl`}>+30</span>
        <span className={`${tag} absolute -left-6 bottom-0 -rotate-6 !text-4xl`}>−5</span>
      </div>
    )
  },
  {
    color: "#b196ff",
    title: "First to 100 wins",
    body: "Or 50, if dinner’s almost ready. You choose before you start.",
    picture: (
      <div className="flex items-end gap-2 text-center font-display text-3xl font-extrabold">
        <div className="grid h-24 w-24 place-items-center rounded-t-2xl bg-white">64</div>
        <div>
          <Disc mood="happy" className="mx-auto mb-2 w-24" />
          <div className="grid h-40 w-24 place-items-center rounded-t-2xl bg-night text-white">100</div>
        </div>
        <div className="grid h-16 w-24 place-items-center rounded-t-2xl bg-white">47</div>
      </div>
    )
  }
];

export function HowItWorksScreen() {
  const [current, setCurrent] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const last = current === SLIDES.length - 1;

  function goTo(index: number) {
    const track = trackRef.current;
    track?.scrollTo({ left: Math.max(0, Math.min(SLIDES.length - 1, index)) * track.clientWidth, behavior: "smooth" });
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") goTo(current + 1);
      if (event.key === "ArrowLeft") goTo(current - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current]);

  return (
    <main
      className="flex h-dvh flex-col text-night transition-colors duration-500"
      style={{ backgroundColor: SLIDES[current].color }}
    >
      <h1 className="sr-only">How Songster works</h1>
      <header className="pt-safe mx-auto flex w-full max-w-5xl items-center justify-between px-5">
        <Logo />
        <a href={ROUTES.play} className="inline-flex min-h-11 items-center font-semibold">
          Skip
        </a>
      </header>

      <div
        ref={trackRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="How to play, step by step"
        className="no-scrollbar flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain"
        onScroll={(event) => {
          const { scrollLeft, clientWidth } = event.currentTarget;
          setCurrent(Math.max(0, Math.min(SLIDES.length - 1, Math.round(scrollLeft / clientWidth))));
        }}
      >
        {SLIDES.map((slide, index) => (
          <section
            key={slide.title}
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${SLIDES.length}`}
            className="flex w-full shrink-0 snap-center snap-always flex-col px-6 text-center"
          >
            <div aria-hidden="true" className="grid min-h-0 flex-1 place-items-center">
              {slide.picture}
            </div>
            <h2 className="text-[clamp(2.6rem,9vw,4.5rem)]">{slide.title}</h2>
            <p className="mx-auto mt-3 min-h-[4.2em] max-w-sm text-lg leading-snug [text-wrap:balance]">{slide.body}</p>
          </section>
        ))}
      </div>

      <footer className="pb-safe mx-auto grid w-full max-w-sm gap-3 px-5">
        <div className="flex justify-center">
          {SLIDES.map((slide, index) => (
            <button
              key={slide.title}
              type="button"
              aria-label={`Go to step ${index + 1}: ${slide.title}`}
              aria-current={index === current ? "step" : undefined}
              className="grid h-11 min-w-7 place-items-center"
              onClick={() => goTo(index)}
            >
              <span
                className={`block h-2.5 rounded-full bg-night transition-all duration-300 ${
                  index === current ? "w-7" : "w-2.5 opacity-30"
                }`}
              />
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          {current > 0 ? (
            <Button
              className="!bg-transparent !text-night ring-2 ring-inset ring-night"
              onClick={() => goTo(current - 1)}
            >
              Back
            </Button>
          ) : null}
          {last ? (
            <ButtonLink className="flex-1 !bg-night !text-white" href={ROUTES.play}>
              Start a game
            </ButtonLink>
          ) : (
            <Button className="flex-1 !bg-night !text-white" onClick={() => goTo(current + 1)}>
              Next
            </Button>
          )}
        </div>
      </footer>
    </main>
  );
}
