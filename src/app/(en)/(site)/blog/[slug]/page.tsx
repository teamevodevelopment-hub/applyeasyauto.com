import type { Metadata } from "next";
import { BlogPostPage } from "@/components/pages/BlogPostPage";
import { BLOG_SLUGS } from "@/content/blog";
import { postMetadata } from "@/i18n/metadata";

type Props = { params: Promise<{ slug: string }> };

// Every article, drafts included, is prerendered; drafts are noindex and unlisted.
export function generateStaticParams() {
  return Object.values(BLOG_SLUGS).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return postMetadata((await params).slug);
}

export default async function Page({ params }: Props) {
  return <BlogPostPage slug={(await params).slug} />;
}
