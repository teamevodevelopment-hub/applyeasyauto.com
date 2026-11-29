"use client";

import { useEffect } from "react";

/**
 * Links to the page you're already on. Next skips a navigation whose URL matches the
 * current one, so clicking "How it works" a second time, the logo on the homepage, or
 * "Rates" while on Rates did nothing. Here: a same-page section link always scrolls to
 * its section, and a link to the current page scrolls back to the top. Links to other
 * pages are left to Next, which opens them at the top (see data-scroll-behavior).
 */
export function SamePageLinks() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || !a.href || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname || url.search !== window.location.search) return;

      const smooth = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
      const id = decodeURIComponent(url.hash.slice(1));
      const section = id ? document.getElementById(id) : null;
      if (id && !section) return; // unknown anchor: let the browser handle it

      // Runs in the capture phase, before Next's Link, which then sees the click as handled.
      e.preventDefault();
      if (section) section.scrollIntoView({ behavior: smooth, block: "start" }); // honours scroll-padding-top for the header
      else window.scrollTo({ top: 0, left: 0, behavior: smooth });
      // Keep the address free of #section: with a hash in it, Back from another page jumps
      // to that section instead of returning to where you'd actually scrolled.
      if (window.location.hash) window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}`);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
