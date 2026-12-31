import { ChevronLeft } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button, ButtonLink } from "../components/shared/Button";
import { Dino } from "../components/shared/Dino";
import { MysterySleeve, Sleeve } from "../components/shared/Sleeve";
import { ROUTES } from "../hooks/useRoute";

type Slide = { title: string; body: string; picture: ReactNode };

const tag = "rounded-2xl bg-cobalt px-5 py-3 text-white font-display text-2xl font-extrabold";

const backClass = "-ml-2.5 grid h-11 w-11 place-items-center";

const SLIDES: Slide[] = [
  {
    title: "Bring your playlists",
    body: "Play with the songs you all know from your own Spotify playlists. Or let Melodino mix the hits for you.",
    picture: (
      <div className="grid w-64 gap-2 text-left">
        {["Road trip", "Kitchen disco", "Our wedding"].map((name, index) => (
          <div
            key={name}
            className={`flex items-center gap-3 rounded-2xl p-2.5 pr-4 font-display text-xl font-extrabold ${
              index === 1 ? "-mx-4 bg-cobalt text-white" : "bg-panel"
            }`}
          >
            <Dino mood={index === 1 ? "happy" : "idle"} className="w-14 shrink-0" />
            {name}
          </div>
        ))}
      </div>
    )
  },
  {
    title: "Press play",
    body: "On your turn, tap the record. A mystery song plays for the whole room.",
    picture: <Dino mood="listening" className="w-[min(68vw,17rem,38svh)]" />
  },
  {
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
    title: "Say it out loud",
    body: "Name the artist and title before you lock in. If your spot is right, each one adds 5 points.",
    picture: (
      <div className="relative">
        <Dino mood="happy" className="w-[min(60vw,14rem,32svh)]" />
        <span className={`${tag} absolute -left-8 top-0 -rotate-6`}>“ABBA!”</span>
        <span className={`${tag} absolute -right-8 bottom-0 rotate-3`}>“Waterloo!”</span>
      </div>
    )
  },
  {
    title: "Double or nothing",
    body: "Once per game, risk it. Get year, artist and title all right for 30 points. Every miss costs you 5.",
    picture: (
      <div className="relative">
        <Dino mood="nervous" className="w-[min(60vw,14rem,32svh)]" />
        <span className={`${tag} absolute -right-6 -top-2 rotate-6 !text-4xl`}>+30</span>
        <span className={`${tag} absolute -left-6 bottom-0 -rotate-6 !text-4xl`}>−5</span>
      </div>
    )
  },
  {
    title: "First to 100 wins",
    body: "Or 50, if dinner’s almost ready. You choose before you start.",
    picture: (
      <div className="flex items-end gap-2 text-center font-display text-3xl font-extrabold">
        <div className="grid h-24 w-24 place-items-center rounded-t-2xl bg-panel">64</div>
        <div>
          <Dino mood="happy" className="mx-auto mb-2 w-24" />
          <div className="grid h-40 w-24 place-items-center rounded-t-2xl bg-cobalt text-white">100</div>
        </div>
        <div className="grid h-16 w-24 place-items-center rounded-t-2xl bg-panel">47</div>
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
    <main className="flex h-dvh flex-col">
      <h1 className="sr-only">How Melodino works</h1>
      <header className="pt-safe mx-auto flex w-full max-w-5xl items-center justify-between px-5">
        {current === 0 ? (
          <a href={ROUTES.home} aria-label="Back to the start page" className={backClass}>
            <ChevronLeft className="h-6 w-6" />
          </a>
        ) : (
          <button type="button" aria-label="Back" className={backClass} onClick={() => goTo(current - 1)}>
            <ChevronLeft className="h-6 w-6" />
          </button>
        )}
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
                className={`block h-2.5 rounded-full bg-ink transition-all duration-300 ${
                  index === current ? "w-7" : "w-2.5 opacity-30"
                }`}
              />
            </button>
          ))}
        </div>
        {last ? (
          <ButtonLink href={ROUTES.play}>Start a game</ButtonLink>
        ) : (
          <Button onClick={() => goTo(current + 1)}>Next</Button>
        )}
      </footer>
    </main>
  );
}
