import { Suspense } from "react";
import { Conversation } from "../apply/Conversation";

function Loading() {
  return (
    <div className="min-h-dvh bg-[linear-gradient(180deg,#f3f7fe_0%,#fbfcfe_100%)]">
      <div className="h-16 border-b border-line/70 bg-white/85" />
      <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6">
        <div className="flex items-end gap-2.5">
          <span className="size-8 rounded-full bg-brand-100" />
          <span className="h-12 w-64 animate-pulse rounded-2xl bg-white ring-1 ring-line" />
        </div>
      </div>
    </div>
  );
}

/** The application is prerendered; URL pre-fills (?vehicle=, ?credit=…) are read in the browser. */
export function ApplyPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Conversation />
    </Suspense>
  );
}
