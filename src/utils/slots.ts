import type { Track } from "../types/game";

export type Vote = "before" | "correct" | "after";

function neighbours(timeline: Track[], index: number) {
  return {
    previous: timeline[index - 1]?.releaseYear ?? null,
    next: timeline[index]?.releaseYear ?? null
  };
}

/** Reads naturally after "It came out" or "It goes": "between 1984 and 1991", "before 1984". */
export function describeSlot(timeline: Track[], index: number): string {
  const { previous, next } = neighbours(timeline, index);
  if (previous !== null && next !== null) {
    return previous === next ? `in ${previous}` : `between ${previous} and ${next}`;
  }
  if (next !== null) return `in ${next} or before`;
  if (previous !== null) return `in ${previous} or after`;
  return "anywhere";
}

/** Only the answers that can be right: nothing is earlier than the first gap or later than the last. */
export function voteOptions(timeline: Track[], index: number): { vote: Vote; label: string; detail: string }[] {
  const { previous, next } = neighbours(timeline, index);
  const agreeDetail =
    previous !== null && next !== null
      ? previous === next
        ? String(previous)
        : `${previous}–${next}`
      : next !== null
        ? `Up to ${next}`
        : previous !== null
          ? `From ${previous}`
          : "Any year";
  return [
    ...(previous !== null ? [{ vote: "before" as const, label: "Earlier", detail: `Before ${previous}` }] : []),
    { vote: "correct" as const, label: "Agree", detail: agreeDetail },
    ...(next !== null ? [{ vote: "after" as const, label: "Later", detail: `After ${next}` }] : [])
  ];
}

const SLEEVES = ["#eef0ff", "#dbe0ff", "#bac4ff", "#93a1ff", "#6e7eff", "#4355ee", "#2230b0", "#141c6b"];

/** One blue, deepening decade by decade: older songs are pale, newer ones dark. */
export function sleeveStyle(year: number): { backgroundColor: string; color: string } {
  const step = Math.max(0, Math.min(SLEEVES.length - 1, Math.floor((year - 1950) / 10)));
  return { backgroundColor: SLEEVES[step], color: step >= 5 ? "#ffffff" : "#141414" };
}
