import { PrimePage } from "@/components/pages/PrimePage";
import { pageMetadata } from "@/i18n/metadata";

export const metadata = pageMetadata("en", "prime");

export default function Page() {
  return <PrimePage locale="en" />;
}
