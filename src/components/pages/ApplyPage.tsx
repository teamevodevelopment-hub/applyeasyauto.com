import { Suspense } from "react";
import { phoneCheckEnabled } from "@/lib/phone-verify";
import { ApplicationForm } from "../apply/ApplicationForm";

function Loading() {
  return (
    <div className="min-h-dvh bg-surface">
      <div className="h-16 border-b border-line bg-white" />
      <div className="h-[60px] border-b border-success-600/15 bg-success-50" />
      <div className="mx-auto max-w-2xl px-4 pt-5 sm:px-6 sm:pt-8">
        <div className="mt-12 h-1.5 rounded-full bg-line" />
        <div className="mt-5 h-[26rem] animate-pulse rounded-2xl bg-white ring-1 ring-line" />
      </div>
    </div>
  );
}

/**
 * The application is prerendered; URL pre-fills (?vehicle=, ?credit=…) and saved progress are read in the browser.
 * The text-code check on the phone shows only when Twilio is set up (redeploy after adding its keys).
 */
export function ApplyPage() {
  return (
    <Suspense fallback={<Loading />}>
      <ApplicationForm phoneCheck={phoneCheckEnabled()} />
    </Suspense>
  );
}
