import { getTranslations, setRequestLocale } from "next-intl/server";
import { PostCard } from "@/components/blog/post-card";
import { FaqSection } from "@/components/faq";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { POSTS } from "@/content/blog";
import { pageJsonLd, pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return pageMetadata("/blog", (await params).locale);
}

export default async function BlogPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("blog");

  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} lead={t("lead")} variant="blog" index={9} />
      <section className="container-edge mx-auto grid gap-x-[min(2.5vw,3rem)] gap-y-12 py-10 sm:grid-cols-2 md:py-16 lg:grid-cols-3">
        {POSTS.map((post, i) => <PostCard key={post.id} post={post} lead={i === 0} />)}
      </section>
      <FaqSection route="/blog" />
      <JsonLd data={await pageJsonLd("/blog", locale)} />
    </>
  );
}
