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

/** Every decade has its own sleeve colour. All of them carry dark text. */
export function decadeColor(year: number): string {
  if (year < 1960) return "#dcc7a6";
  if (year < 1970) return "#ff8f45";
  if (year < 1980) return "#ffc933";
  if (year < 1990) return "#ff7fa8";
  if (year < 2000) return "#3fc4b1";
  if (year < 2010) return "#6c9bff";
  if (year < 2020) return "#b196ff";
  return "#8ed66b";
}
