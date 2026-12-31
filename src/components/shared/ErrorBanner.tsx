import { X } from "lucide-react";

type Props = {
  message: string | null;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss?: () => void;
};

export function ErrorBanner({ message, actionLabel, onAction, onDismiss }: Props) {
  if (!message) return null;
  return (
    <div role="alert" className="flex items-center gap-2 rounded-2xl bg-bad/10 py-2 pl-4 pr-2 text-[15px]">
      <p className="min-w-0 flex-1 py-1.5 [overflow-wrap:anywhere]">{message}</p>
      {actionLabel && onAction ? (
        <button type="button" className="min-h-11 shrink-0 px-2 font-semibold underline underline-offset-4" onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
      {onDismiss ? (
        <button type="button" aria-label="Dismiss" className="grid h-11 w-9 shrink-0 place-items-center" onClick={onDismiss}>
          <X className="h-4 w-4" />
        </button>
      ) : null}
    </div>
  );
}
