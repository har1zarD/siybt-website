import { useTranslations } from "next-intl";
import { faqsFor, type Faq, type FaqRoute } from "@/content/faq";
import { useLang } from "@/i18n/lang";

/** The answers are in the HTML even while they are closed, so search engines and assistants read them. */
export function FaqList({ faqs }: { faqs: readonly Faq[] }) {
  return (
    <ul className="divide-y divide-line-strong border-y border-line-strong">
      {faqs.map(({ q, a }) => (
        <li key={q}>
          <details className="group">
            <summary className="flex items-baseline justify-between py-5">
              <h3 className="font-sans text-lg leading-snug font-medium tracking-normal normal-case">{q}</h3>
              <span aria-hidden className="ml-4 font-mono text-xl text-ochre transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="max-w-3xl pb-6 leading-relaxed text-ink/80">{a}</p>
          </details>
        </li>
      ))}
    </ul>
  );
}

/** The last section of a page. Its questions are also in the page's JSON-LD (pageJsonLd, gameJsonLd). */
export function FaqSection(props: { route: FaqRoute } | { faqs: readonly Faq[] }) {
  const t = useTranslations("faq");
  const lang = useLang();
  return (
    <section className="border-t border-line-strong bg-paper print:hidden">
      <div className="container-edge mx-auto grid gap-6 py-10 md:grid-cols-12 md:gap-12 md:py-16">
        <h2 className="text-big md:col-span-4">{t("title")}</h2>
        <div className="md:col-span-8"><FaqList faqs={"faqs" in props ? props.faqs : faqsFor(props.route, lang)} /></div>
      </div>
    </section>
  );
}
