import { RatesPage } from "@/components/pages/RatesPage";
import { pageMetadata } from "@/i18n/metadata";

export const metadata = pageMetadata("fr", "rates");

export default function Page() {
  return <RatesPage locale="fr" />;
}
