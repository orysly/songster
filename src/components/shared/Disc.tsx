export type Mood = "idle" | "listening" | "nervous" | "happy" | "sad";

type Props = {
  mood?: Mood;
  label?: string;
  className?: string;
};

const INK = "#141414";
const stroke = { fill: "none", stroke: INK, strokeWidth: 5, strokeLinecap: "round" as const };

function Face({ mood }: { mood: Mood }) {
  if (mood === "nervous") {
    return (
      <>
        <circle cx="84" cy="91" r="10" fill="#fff" />
        <circle cx="116" cy="91" r="10" fill="#fff" />
        <circle cx="86" cy="92" r="4" fill={INK} />
        <circle cx="114" cy="92" r="4" fill={INK} />
        <path d="M84 119q4-6 8 0t8 0 8 0 8 0" {...stroke} strokeWidth={4} />
      </>
    );
  }
  if (mood === "listening" || mood === "happy") {
    return (
      <>
        <path d="M76 93q7-10 14 0M110 93q7-10 14 0" {...stroke} />
        {mood === "happy" ? (
          <path d="M82 108h36q-2 20-18 20t-18-20z" fill={INK} />
        ) : (
          <path d="M88 113q12 12 24 0" {...stroke} />
        )}
      </>
    );
  }
  return (
    <>
      <g className="disc-blink">
        <ellipse cx="84" cy="91" rx="5" ry="7.5" fill={INK} />
        <ellipse cx="116" cy="91" rx="5" ry="7.5" fill={INK} />
      </g>
      <path d={mood === "sad" ? "M87 121q13-12 26 0" : "M87 112q13 12 26 0"} {...stroke} />
    </>
  );
}

/** The Songster record: logo, play button and mood ring in one. */
export function Disc({ mood = "idle", label = "#ff5436", className = "" }: Props) {
  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden="true"
      className={`${mood === "listening" ? "disc-spin" : ""} ${mood === "nervous" ? "disc-shake" : ""} ${className}`}
    >
      <circle cx="100" cy="100" r="98" fill="var(--disc)" />
      <g fill="none" stroke="var(--groove)" strokeWidth="1.5">
        <circle cx="100" cy="100" r="97" />
        <circle cx="100" cy="100" r="86" />
        <circle cx="100" cy="100" r="76" />
        <circle cx="100" cy="100" r="66" />
      </g>
      <g className="disc-shine" fill="#fff" opacity="0.13">
        <path d="M100 100 38 24A98 98 0 0 1 70 7z" />
        <path d="M100 100 162 176A98 98 0 0 1 130 193z" />
      </g>
      <circle cx="100" cy="100" r="50" fill={label} />
      <g className="disc-face">
        <Face mood={mood} />
      </g>
    </svg>
  );
}
