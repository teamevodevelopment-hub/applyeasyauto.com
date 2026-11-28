import { SiteChrome } from "@/components/layout/SiteChrome";

export default function FrenchSiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteChrome locale="fr">{children}</SiteChrome>;
}
