import { RootDocument } from "@/components/layout/RootDocument";
import { rootMetadata } from "@/i18n/metadata";
import "../globals.css";

export { viewport } from "@/i18n/metadata";
export const metadata = rootMetadata("fr");

export default function FrenchRootLayout({ children }: { children: React.ReactNode }) {
  return <RootDocument locale="fr">{children}</RootDocument>;
}
