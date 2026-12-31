import { BRAND } from "../../config/brand";
import { ROUTES } from "../../hooks/useRoute";
import { Disc } from "./Disc";

export function Logo() {
  return (
    <a href={ROUTES.home} className="inline-flex min-h-11 items-center gap-2 font-display text-xl font-extrabold tracking-tight">
      <Disc className="h-8 w-8" />
      {BRAND.productName}
    </a>
  );
}
