import { Suspense } from "react";
import { ApplicationForm } from "../apply/ApplicationForm";

function Loading() {
  return (
    <div className="min-h-dvh bg-surface">
      <div className="h-16 border-b border-line bg-white" />
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 sm:py-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-8">
        <div className="h-[34rem] animate-pulse rounded-2xl bg-white ring-1 ring-line" />
        <div className="hidden h-72 rounded-2xl bg-white ring-1 ring-line lg:block" />
      </div>
    </div>
  );
}

/** The application is prerendered; URL pre-fills (?vehicle=, ?credit=…) and saved progress are read in the browser. */
export function ApplyPage() {
  return (
    <Suspense fallback={<Loading />}>
      <ApplicationForm />
    </Suspense>
  );
}
