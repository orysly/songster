import type { ReactNode } from "react";

/** One phone-sized screen: a header, one job, and one main action at the thumb (none when the content holds it). */
export function Stage({ header, footer, children }: { header?: ReactNode; footer: ReactNode; children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col px-5">
      {header ? <div className="pt-safe">{header}</div> : null}
      <div className="flex min-w-0 flex-1 flex-col py-5">{children}</div>
      {footer ? (
        <div className="pb-safe sticky bottom-0 z-10 -mx-5 grid gap-2 bg-ground px-5 pt-3">{footer}</div>
      ) : null}
    </main>
  );
}
