import { decadeColor } from "../../utils/slots";

type Props = {
  year: number;
  title?: string;
  artworkUrl?: string;
  className?: string;
};

/** A record sleeve in its decade's colour. */
export function Sleeve({ year, title, artworkUrl, className = "w-28" }: Props) {
  return (
    <div className={`shrink-0 ${className}`}>
      <div
        className="grid aspect-square place-items-center overflow-hidden rounded-xl bg-cover bg-center text-night"
        style={{ backgroundColor: decadeColor(year), backgroundImage: artworkUrl ? `url("${artworkUrl}")` : undefined }}
      >
        <span
          className={`font-display text-[2rem] font-extrabold leading-none tracking-tight ${
            artworkUrl ? "rounded-lg px-2 py-1" : ""
          }`}
          style={artworkUrl ? { backgroundColor: decadeColor(year) } : undefined}
        >
          {year}
        </span>
      </div>
      {title !== undefined ? <p className="mt-1.5 truncate text-center text-sm text-quiet">{title}</p> : null}
    </div>
  );
}

export function MysterySleeve({ className = "w-28" }: { className?: string }) {
  return (
    <div className={`pop shrink-0 ${className}`}>
      <div className="grid aspect-square place-items-center rounded-xl bg-night font-display text-5xl font-extrabold text-white ring-1 ring-white/25">
        ?
      </div>
    </div>
  );
}
