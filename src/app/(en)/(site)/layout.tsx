import { SiteChrome } from "@/components/layout/SiteChrome";

export default function EnglishSiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteChrome locale="en">{children}</SiteChrome>;
}
