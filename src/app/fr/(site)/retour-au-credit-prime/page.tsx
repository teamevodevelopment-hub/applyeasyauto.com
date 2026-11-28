import { PrimePage } from "@/components/pages/PrimePage";
import { pageMetadata } from "@/i18n/metadata";

export const metadata = pageMetadata("fr", "prime");

export default function Page() {
  return <PrimePage locale="fr" />;
}
