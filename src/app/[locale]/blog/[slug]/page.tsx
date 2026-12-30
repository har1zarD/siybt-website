import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { PostCard } from "@/components/blog/post-card";
import { JsonLd } from "@/components/json-ld";
import { Photo } from "@/components/photo";
import { captionOf, POST_PHOTOS } from "@/content/art";
import { findPost, POSTS, readingMinutes, relatedTo } from "@/content/blog";
import { langOf } from "@/i18n/lang";
import { Link } from "@/i18n/navigation";
import { CONTACT, EVENT, LOGOS } from "@/lib/facts";
import { postParts } from "@/lib/markdown";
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
  const { intro, sections } = postParts(body, lang);

  return (
    <div className="bg-snow">
      <article className="container-edge mx-auto pt-24 pb-14 md:pt-32 md:pb-20">
        <header className="mx-auto max-w-[44rem]">
          <Link href="/blog" className="inline-flex min-h-11 items-center gap-2 text-primary underline-offset-4 hover:underline">
            <ArrowLeft aria-hidden className="size-4" />{t("all")}
          </Link>
          <h1 className="post-title mt-3 text-[clamp(1.875rem,1.4rem+2.2vw,3rem)] leading-[1.15]">{title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-pretty text-ink/75 md:text-xl md:leading-relaxed">{description}</p>
          <div className="mt-6 flex items-center gap-3 text-sm leading-snug">
            <Image src={LOGOS.bt} alt="" width={44} height={44} className="size-11 object-contain" />
            <div>
              <p className="font-semibold">{CONTACT.organization}</p>
              <p className="text-ink/75">
                <time dateTime={changed}>{format.dateTime(new Date(changed), { dateStyle: "long", timeZone: EVENT.timeZone })}</time> · {t("minutes", { n: readingMinutes(body) })}
              </p>
            </div>
          </div>
        </header>
        <div className="relative mx-auto mt-8 aspect-3/2 max-w-[60rem] overflow-hidden rounded-card bg-ink md:mt-10 md:aspect-video">
          <Photo src={post.image} alt="" fill loading="eager" fetchPriority="high" sizes="(min-width: 66rem) 60rem, 91vw" style={{ objectPosition: "50% 35%" }} />
        </div>
        <div className="mx-auto mt-9 max-w-[44rem] md:mt-12">
          <div className="post-body" dangerouslySetInnerHTML={{ __html: intro }} />
          {sections.map(({ id, title: heading, html }, i) => {
            const photo = POST_PHOTOS[post.id][i];
            const caption = photo && captionOf(photo, lang);
            return (
              <section key={id} className="post-body">
                <h2 id={id}>{heading}</h2>
                <div className="post-body" dangerouslySetInnerHTML={{ __html: html }} />
                {photo && (
                  <figure>
                    <div className="relative aspect-3/2 overflow-hidden rounded-card bg-ink">
                      <Photo src={photo} alt={caption} fill sizes="(min-width: 50rem) 44rem, 91vw" />
                    </div>
                    <figcaption className="mt-2 text-sm text-ink/75">{caption}</figcaption>
                  </figure>
                )}
              </section>
            );
          })}
        </div>
      </article>
      <section className="border-t border-line-strong py-10 md:py-16">
        <div className="container-edge mx-auto">
          <h2 className="post-title mb-6 text-2xl md:text-3xl">{t("more")}</h2>
          <div className="grid gap-x-[min(2.5vw,3rem)] gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {relatedTo(post).map((other) => <PostCard key={other.id} post={other} as="h3" />)}
          </div>
        </div>
      </section>
      <JsonLd data={await postJsonLd(post, locale)} />
    </div>
  );
}
