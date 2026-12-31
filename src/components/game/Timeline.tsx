import { Plus } from "lucide-react";
import { Fragment, useEffect, useRef } from "react";
import type { Track } from "../../types/game";
import { describeSlot } from "../../utils/slots";
import { MysterySleeve, Sleeve } from "../shared/Sleeve";

type Props = {
  timeline: Track[];
  selectedIndex: number | null;
  /** Leave out for a read-only timeline. */
  onSelect?: (index: number) => void;
};

export function Timeline({ timeline, selectedIndex, onSelect }: Props) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  // Keep the chosen gap in the middle, without moving the page itself.
  useEffect(() => {
    const scroller = scrollerRef.current;
    const chosen = scroller?.querySelector<HTMLElement>("[data-chosen]");
    if (!scroller || !chosen) return;
    scroller.scrollTo({
      left: chosen.offsetLeft - (scroller.clientWidth - chosen.offsetWidth) / 2,
      behavior: "smooth"
    });
  }, [selectedIndex, timeline.length]);

  const gap = (index: number) => {
    if (index === selectedIndex) {
      return (
        <div data-chosen className="shrink-0">
          <MysterySleeve />
        </div>
      );
    }
    if (!onSelect) return null;
    return (
      <button
        type="button"
        aria-label={`Place the song ${describeSlot(timeline, index)}`}
        className="grid h-28 w-12 shrink-0 place-items-center rounded-xl border-2 border-dashed border-quiet/50 text-quiet transition hover:border-ink hover:text-ink"
        onClick={() => onSelect(index)}
      >
        <Plus className="h-5 w-5" />
      </button>
    );
  };

  return (
    <div ref={scrollerRef} className="no-scrollbar relative -mx-5 overflow-x-auto overscroll-x-contain">
      <div className="mx-auto flex w-max items-start gap-2 px-5 py-1">
        {gap(0)}
        {timeline.map((track, index) => (
          <Fragment key={`${track.id}-${index}`}>
            <Sleeve
              year={track.releaseYear}
              title={track.isYearMarker ? "Start" : track.title}
              artworkUrl={track.artworkUrl}
            />
            {gap(index + 1)}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
