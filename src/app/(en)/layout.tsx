import { RootDocument } from "@/components/layout/RootDocument";
import { rootMetadata } from "@/i18n/metadata";
import "../globals.css";

export { viewport } from "@/i18n/metadata";
export const metadata = rootMetadata("en");

export default function EnglishRootLayout({ children }: { children: React.ReactNode }) {
  return <RootDocument locale="en">{children}</RootDocument>;
}
