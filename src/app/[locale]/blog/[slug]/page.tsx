import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { PostCard } from "@/components/blog/post-card";
import { JsonLd } from "@/components/json-ld";
import { Photo } from "@/components/photo";
import { findPost, POSTS, readingMinutes, relatedTo } from "@/content/blog";
import { langOf } from "@/i18n/lang";
import { Link } from "@/i18n/navigation";
import { CONTACT, EVENT } from "@/lib/facts";
import { postHtml } from "@/lib/markdown";
import { postJsonLd, postMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = ({ params }: { params: { locale: string } }) =>
  POSTS.map((post) => ({ slug: post[langOf(params.locale)].slug }));

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  const post = findPost(slug, langOf(locale));
  if (!post) notFound();
  return postMetadata(post, locale);
}

export default async function PostPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const lang = langOf(locale);
  const post = findPost(slug, lang);
  if (!post) notFound();
  const t = await getTranslations("blog");
  const format = await getFormatter();
  const { title, description, body } = post[lang];
  const changed = post.updated ?? post.published;

  return (
    <>
      <article>
        <header className="bg-ink text-snow">
          <div className="container-edge mx-auto grid gap-6 pt-24 pb-9 md:pt-32 md:pb-14 lg:grid-cols-[7fr_5fr] lg:items-center lg:gap-[4vw]">
            <div>
              <Link href="/blog" className="inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline">
                <ArrowLeft aria-hidden className="size-5" />{t("all")}
              </Link>
              <h1 className="mt-3 text-[clamp(1.875rem,3.9vw,4.5rem)] leading-[1.15] text-balance [overflow-wrap:normal]">{title}</h1>
              <p className="mt-5 max-w-2xl leading-relaxed text-snow/85 md:text-lg">{description}</p>
              <p className="mt-6 text-sm text-snow/85">
                {CONTACT.organization} · <time dateTime={changed}>{format.dateTime(new Date(changed), { dateStyle: "long", timeZone: EVENT.timeZone })}</time> · {t("minutes", { n: readingMinutes(body) })}
              </p>
            </div>
            <div className="relative aspect-3/2 overflow-hidden rounded-card">
              <Photo src={post.image} alt="" fill loading="eager" fetchPriority="high" sizes="(min-width: 120rem) 730px, (min-width: 64rem) 38vw, 91vw" />
            </div>
          </div>
        </header>
        <div className="container-edge mx-auto py-10 md:py-16">
          <div className="post-body mx-auto max-w-3xl" dangerouslySetInnerHTML={{ __html: postHtml(body, lang) }} />
        </div>
      </article>
      <section className="border-t border-line-strong bg-paper-warm py-10 md:py-16">
        <div className="container-edge mx-auto">
          <h2 className="mb-7 text-big">{t("more")}</h2>
          <div className="grid gap-x-[min(2.5vw,3rem)] gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {relatedTo(post).map((other) => <PostCard key={other.id} post={other} as="h3" />)}
          </div>
        </div>
      </section>
      <JsonLd data={await postJsonLd(post, locale)} />
    </>
  );
}
