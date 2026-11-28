import { BlogIndexPage } from "@/components/pages/BlogIndexPage";
import { blogIndexMetadata } from "@/i18n/metadata";

export const metadata = blogIndexMetadata();

export default function Page() {
  return <BlogIndexPage />;
}
