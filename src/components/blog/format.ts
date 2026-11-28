import { postById, postPath } from "@/content/blog";
import { ROUTES } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { anchorHref } from "@/i18n/links";

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-CA", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));

/** Resolve a link target written in an article ({apply}, {rates}, {post:id}…) to a URL. */
export function resolveHref(target: string): string | null {
  const token = target.match(/^\{(\w+)(?::([\w-]+))?\}$/);
  if (!token) return target;
  const [, name, arg] = token;
  const anchors = getDictionary("en").anchors;
  switch (name) {
    case "apply":
      return ROUTES.en.apply;
    case "rates":
      return ROUTES.en.rates;
    case "calculator":
      return anchorHref("en", anchors.calculator);
    case "faq":
      return anchorHref("en", anchors.faq);
    case "post": {
      // Link only to published articles, so a live page never points at a draft.
      // Until the target is published, the link text shows as plain text.
      const target = arg ? postById(arg) : undefined;
      return target && !target.draft ? postPath(target.id) : null;
    }
    default:
      return null;
  }
}

/** Anchor id for a heading. */
export const headingId = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
