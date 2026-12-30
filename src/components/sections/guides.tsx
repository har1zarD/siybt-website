import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { PostCard } from "@/components/blog/post-card";
import { POSTS } from "@/content/blog";
import { Link } from "@/i18n/navigation";

export function Guides() {
  const t = useTranslations("blog");
  return (
    <section className="container-edge mx-auto py-12 md:py-20">
      <p className="text-eyebrow-soft text-ochre">{t("eyebrow")}</p>
      <div className="mt-3 mb-8 flex flex-wrap items-end justify-between gap-5 md:mb-10">
        <h2 className="text-big">{t("homeTitle")}</h2>
        <Link href="/blog" className="press-button">{t("all")}<ArrowRight aria-hidden /></Link>
      </div>
      <div className="grid gap-x-[min(2.5vw,3rem)] gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {POSTS.slice(0, 3).map((post) => <PostCard key={post.id} post={post} as="h3" />)}
      </div>
    </section>
  );
}
