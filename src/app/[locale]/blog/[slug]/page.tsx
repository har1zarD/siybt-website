import { ArrowLeft, ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { PostCard } from "@/components/blog/post-card";
import { JsonLd } from "@/components/json-ld";
import { Photo } from "@/components/photo";
import { ART, captionOf } from "@/content/art";
import { findPost, POSTS, readingMinutes, relatedTo } from "@/content/blog";
import { langOf, type Lang } from "@/i18n/lang";
import { Link } from "@/i18n/navigation";
import { CONTACT, EVENT } from "@/lib/facts";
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

function SectionPhoto({ src, lang }: { src: string; lang: Lang }) {
  const caption = captionOf(src, lang);
  return (
    <figure className="mt-7 md:mt-9">
      <div className="relative aspect-3/2 overflow-hidden rounded-card bg-ink">
        <Photo src={src} alt={caption} fill sizes="(min-width: 64rem) 50rem, 91vw" />
      </div>
      <figcaption className="mt-3 text-sm text-ink/75">{caption}</figcaption>
    </figure>
  );
}

export default async function PostPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const lang = langOf(locale);
  const post = findPost(slug, lang);
  if (!post) notFound();
  const [t, common, nav] = await Promise.all([getTranslations("blog"), getTranslations("common"), getTranslations("nav")]);
  const format = await getFormatter();
  const { title, description, body } = post[lang];
  const changed = post.updated ?? post.published;

  const { intro, sections } = postParts(body, lang);
  const art = ART[post.id];

  return (
    <>
      <article>
        <header className="relative isolate overflow-hidden bg-ink text-snow">
          <Photo src={post.image} alt="" fill loading="eager" fetchPriority="high" className="-z-20"
            sizes="(min-width: 48rem) max(100vw, 63rem), calc(max(100vw, 54rem) * 0.7)" style={{ objectPosition: art.position }} />
          <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/55 via-45% to-ink/20" />
          <div className="container-edge mx-auto flex min-h-[clamp(30rem,74svh,46rem)] flex-col justify-between gap-16 pt-24 pb-9 md:pt-28 md:pb-14">
            <Link href="/blog" className="inline-flex min-h-11 w-fit self-start items-center gap-2 font-semibold underline-offset-4 hover:underline">
              <ArrowLeft aria-hidden className="size-5" />{t("all")}
            </Link>
            <div className="mx-auto max-w-6xl text-center">
              <h1 className="animate-rise text-[clamp(2rem,4.9vw,5.5rem)] leading-[1.12] text-balance [overflow-wrap:normal]">{title}</h1>
              <p className="mx-auto mt-4 max-w-3xl leading-relaxed text-balance md:mt-6 md:text-xl">{description}</p>
              <p className="mt-5 text-sm text-snow/85">
                {CONTACT.organization} · <time dateTime={changed}>{format.dateTime(new Date(changed), { dateStyle: "long", timeZone: EVENT.timeZone })}</time> · {t("minutes", { n: readingMinutes(body) })}
              </p>
            </div>
          </div>
        </header>
        <div className="container-edge mx-auto py-9 md:py-14">
          <dl className="mx-auto grid max-w-[50rem] grid-cols-2 gap-y-6 border-b border-line-strong pb-8 text-center md:grid-cols-4 md:pb-10">
            {art.facts.map(({ value, label }) => (
              <div key={label.en} className="flex flex-col-reverse justify-end border-line-strong px-2 even:border-l md:border-l md:first:border-l-0">
                <dt className="text-sm leading-snug text-ink/75 text-balance">{label[lang]}</dt>
                <dd className="font-display text-[clamp(1.75rem,2.6vw,2.5rem)] leading-tight whitespace-nowrap text-primary">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mx-auto max-w-[50rem] pt-8 md:pt-10">
            <div className="post-body post-intro" dangerouslySetInnerHTML={{ __html: intro }} />
            <nav aria-label={t("contents")} className="mt-8 rounded-card border border-line-strong bg-snow px-5 py-4 md:px-7 md:py-6">
              <p className="font-semibold">{t("contents")}</p>
              <ol className="mt-1 gap-x-10 md:mt-2 md:columns-2">
              {sections.map(({ id, title: heading }) => (
                  <li key={id} className="break-inside-avoid">
                    <a href={`#${id}`} className="block py-2 leading-snug text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary">{heading}</a>
                  </li>
                ))}
              </ol>
            </nav>
            {sections.map(({ id, title: heading, html }, i) => (
              <section key={id} id={id} className="scroll-mt-16 pt-10 md:scroll-mt-20 md:pt-14">
                <h2 className="mb-4 text-[clamp(1.625rem,2.6vw,2.75rem)] leading-tight text-balance [overflow-wrap:normal] md:mb-5">{heading}</h2>
                <div className="post-body" dangerouslySetInnerHTML={{ __html: html }} />
                {art.photos[i] && <SectionPhoto src={art.photos[i]} lang={lang} />}
              </section>
            ))}
          </div>
        </div>
      </article>
      <section className="bg-primary text-snow">
        <div className="container-edge mx-auto flex flex-col items-center gap-6 py-10 text-center md:py-14">
          <h2 className="text-big">{t("next")}</h2>
          <div className="flex flex-wrap justify-center gap-3 max-sm:w-full">
            <Link href="/schedule" className="press-button phone-full">{common("viewSchedule")}<ArrowRight aria-hidden /></Link>
            <Link href="/contact" className="press-button phone-full" data-tone="light">{nav("contact")}</Link>
          </div>
        </div>
      </section>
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
