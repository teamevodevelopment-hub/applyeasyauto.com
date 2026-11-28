import { HomePage } from "@/components/pages/HomePage";
import { pageMetadata } from "@/i18n/metadata";

export const metadata = pageMetadata("fr", "home");

export default function Page() {
  return <HomePage locale="fr" />;
}
