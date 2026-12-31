export type Mood = "idle" | "listening" | "nervous" | "happy" | "sad";

type Props = {
  mood?: Mood;
  /** How much of the clip is left, from 0 to 1. Draws a ring around the record. */
  progress?: number;
  className?: string;
};

const INK = "#141414";
const SKIN = "#aab4ff";
const SHADE = "#8391ff";
const RING = 2 * Math.PI * 57;
const line = { fill: "none", stroke: INK, strokeWidth: 4.5, strokeLinecap: "round" as const };

function Face({ mood }: { mood: Mood }) {
  if (mood === "nervous") {
    return (
      <>
        <circle cx="138" cy="38" r="9" fill="#fff" />
        <circle cx="166" cy="38" r="9" fill="#fff" />
        <circle cx="140" cy="39" r="3.6" fill={INK} />
        <circle cx="164" cy="39" r="3.6" fill={INK} />
        <path d="M140 59q4-5 8 0t8 0 8 0" {...line} strokeWidth={4} />
      </>
    );
  }
  if (mood === "listening" || mood === "happy") {
    return (
      <>
        <path d="M131 41q7-10 14 0M159 41q7-10 14 0" {...line} />
        {mood === "happy" ? (
          <path d="M138 50h30q-2 16-15 16t-15-16z" fill={INK} />
        ) : (
          <path d="M143 54q10 10 20 0" {...line} />
        )}
      </>
    );
  }
  return (
    <>
      <g className="dino-blink">
        <ellipse cx="138" cy="38" rx="4.6" ry="7" fill={INK} />
        <ellipse cx="166" cy="38" rx="4.6" ry="7" fill={INK} />
      </g>
      <path d={mood === "sad" ? "M142 61q11-11 22 0" : "M142 54q11 11 22 0"} {...line} />
    </>
  );
}

/** Melodino: a small dinosaur with a record for a belly. Mascot, play button and mood in one. */
export function Dino({ mood = "idle", progress = 0, className = "" }: Props) {
  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden="true"
      className={`${mood === "listening" ? "dino-dance" : ""} ${mood === "nervous" ? "dino-shake" : ""} ${className}`}
    >
      <path d="M44 104Q14 118 6 78 0 140 44 160z" fill={SKIN} />
      <rect x="104" y="160" width="28" height="36" rx="12" fill={SHADE} />
      <rect x="48" y="160" width="28" height="36" rx="12" fill={SKIN} />
      <g className="dino-head">
        <g fill={SHADE}>
          <circle cx="112" cy="40" r="9" />
          <circle cx="104" cy="58" r="9" />
        </g>
        <path d="M112 100Q122 78 130 52" fill="none" stroke={SKIN} strokeWidth="42" strokeLinecap="round" />
        <rect x="110" y="8" width="82" height="68" rx="33" fill={SKIN} />
        <Face mood={mood} />
        <g fill={SHADE}>
          <circle cx="181" cy="50" r="2.6" />
        </g>
      </g>
      <circle cx="88" cy="122" r="64" fill={SKIN} />
      <circle cx="88" cy="122" r="51" fill="var(--disc)" />
      <g fill="none" stroke="var(--groove)" strokeWidth="1.5">
        <circle cx="88" cy="122" r="43" />
        <circle cx="88" cy="122" r="35" />
        <circle cx="88" cy="122" r="27" />
      </g>
      <g className="dino-shine" fill="#fff" opacity="0.16">
        <path d="M88 122 55.5 82.7A51 51 0 0 1 72 73.6z" />
        <path d="M88 122 120.5 161.3A51 51 0 0 1 104 170.4z" />
      </g>
      <circle cx="88" cy="122" r="17" fill="#fff" />
      <circle cx="88" cy="122" r="3.5" fill={INK} />
      {progress > 0 ? (
        <circle
          cx="88"
          cy="122"
          r="57"
          fill="none"
          stroke="#2436d9"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={RING}
          strokeDashoffset={RING * (1 - progress)}
          transform="rotate(-90 88 122)"
          className="transition-[stroke-dashoffset] duration-1000 ease-linear"
        />
      ) : null}
    </svg>
  );
}
