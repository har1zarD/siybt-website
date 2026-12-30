import { ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { Bracket } from "@/components/blog/bracket";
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
    <figure>
      <div className="relative aspect-3/2 overflow-hidden rounded-card bg-ink">
        <Photo src={src} alt={caption} fill sizes="(min-width: 120rem) 840px, (min-width: 64rem) 43vw, 91vw" />
      </div>
      <figcaption className="mt-2 text-sm text-ink/75">{caption}</figcaption>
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
          <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/65 via-45% to-ink/35" />
          <div className="container-edge mx-auto flex min-h-[clamp(30rem,74svh,46rem)] flex-col justify-between gap-16 pt-24 pb-9 md:pt-28 md:pb-14">
            <Link href="/blog" className="inline-flex min-h-11 w-fit items-center gap-2 font-semibold underline-offset-4 hover:underline">
              <ArrowLeft aria-hidden className="size-5" />{t("all")}
            </Link>
            <div className="max-w-6xl">
              <h1 className="animate-rise text-[clamp(2rem,4.9vw,5.5rem)] leading-[1.12] text-balance [overflow-wrap:normal]">{title}</h1>
              <p className="mt-4 max-w-3xl leading-relaxed text-pretty md:mt-6 md:text-xl">{description}</p>
              <p className="mt-5 text-sm text-snow/85">
                {CONTACT.organization} · <time dateTime={changed}>{format.dateTime(new Date(changed), { dateStyle: "long", timeZone: EVENT.timeZone })}</time> · {t("minutes", { n: readingMinutes(body) })}
              </p>
            </div>
          </div>
        </header>
        <ul className="bg-accent text-ink">
          <li className="container-edge mx-auto grid grid-cols-2 gap-x-4 gap-y-5 py-6 md:grid-cols-4 md:gap-x-8 md:py-8">
            {art.facts.map(({ value, label }) => (
              <p key={label.en} className="flex flex-col">
                <span className="font-display text-[clamp(1.75rem,3.4vw,3.5rem)] leading-tight whitespace-nowrap">{value}</span>
                <span className="text-sm leading-snug font-medium text-balance md:text-base">{label[lang]}</span>
              </p>
            ))}
          </li>
        </ul>
        <div className="container-edge mx-auto">
          <div className="post-row pt-10 pb-10 md:pt-16 md:pb-14">
            <nav aria-label={t("contents")} className="max-lg:order-1">
              <p className="text-eyebrow-soft text-ochre">{t("contents")}</p>
              <ol className="mt-3">
                {sections.map(({ id, title: heading }) => (
                  <li key={id} className="border-b border-line-strong">
                    <a href={`#${id}`} className="flex min-h-11 items-center justify-between gap-4 py-2 leading-snug font-medium hover:text-primary">
                      {heading}<ArrowDown aria-hidden className="size-4 shrink-0 text-primary" />
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
            <div className="post-body post-intro" dangerouslySetInnerHTML={{ __html: intro }} />
          </div>
          {sections.map(({ id, title: heading, html }, i) => {
            const { photo, bracket } = art.sections[i] ?? {};
            const title = <h2 className="text-[clamp(1.625rem,2.9vw,3.25rem)] leading-tight text-balance [overflow-wrap:normal]">{heading}</h2>;
            const text = <div className="post-body" dangerouslySetInnerHTML={{ __html: html }} />;
            const figure = photo && <SectionPhoto src={photo} lang={lang} />;
            const frame = "scroll-mt-16 border-t border-line-strong py-10 md:py-14";
            // Lists and tables are long: they get their own column. Short text stands next to its picture.
            return /<(table|dl|ul|ol)\b/.test(html) ? (
              <section key={id} id={id} className={`post-row ${frame}`}>
                <div className="grid content-start gap-5 md:gap-7">
                  {title}
                  <div className="max-lg:hidden">{figure}</div>
                </div>
                <div className="min-w-0">
                  {text}
                  <div className="mt-7 lg:hidden">{figure}</div>
                </div>
              </section>
            ) : (
              <section key={id} id={id} className={`post-pair ${frame}`}>
                <div className="grid gap-4 md:gap-6">{title}{text}</div>
                <div className={i % 2 ? "lg:order-first" : undefined}>{bracket ? <Bracket kind={bracket} lang={lang} /> : figure}</div>
              </section>
            );
          })}
        </div>
      </article>
      <section className="bg-primary text-snow">
        <div className="container-edge mx-auto flex flex-wrap items-center justify-between gap-x-10 gap-y-6 py-10 md:py-14">
          <h2 className="text-big">{t("next")}</h2>
          <div className="flex flex-wrap gap-3 max-sm:w-full">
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
