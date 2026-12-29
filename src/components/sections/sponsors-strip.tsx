import { Check, Mail, MessageCircle, Minus } from "lucide-react";
import { useTranslations } from "next-intl";
import { CONTACT } from "@/lib/facts";
import { Name } from "@/components/name";

// Each partner package includes the first `count` benefits of the same list.
const TIERS = [
  { key: "gold", count: 5 },
  { key: "silver", count: 4 },
  { key: "bronze", count: 2 },
] as const;

export function SponsorsStrip() {
  const t = useTranslations("sponsorsSection");
  const page = useTranslations("sponsors");
  const benefits = t.raw("benefits") as string[];
  const steps = t.raw("steps") as string[];
  const whatsapp = (message: string) => `${CONTACT.whatsappUrl}?text=${encodeURIComponent(message)}`;

  return (
    <section className="container-edge mx-auto grid gap-10 py-12 md:py-16 lg:grid-cols-12 lg:items-center lg:gap-14">
      <div className="lg:col-span-5">
        <p className="text-eyebrow-soft text-ochre">{t("eyebrow")}</p>
        <h2 className="mt-2 text-big">{t("title")}</h2>
        <p className="mt-3 max-w-xl leading-relaxed text-ink/80 md:text-lg">{t("pitch")}</p>
        <ol className="mt-6 grid gap-3 md:text-lg">
          {steps.map((step, i) => (
            <li key={step} className="flex items-baseline gap-4">
              <span aria-hidden className="w-4 shrink-0 font-display text-2xl leading-none text-ochre">{i + 1}</span>{step}
            </li>
          ))}
        </ol>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href={whatsapp(t("message"))} className="press-button"><MessageCircle aria-hidden />{page("becomePartner")}</a>
          <a href={`mailto:${CONTACT.email}`} className="inline-flex min-h-13 items-center gap-2.5 rounded-input border border-ink px-6 font-semibold transition-colors hover:bg-ink hover:text-snow active:bg-ink active:text-snow"><Mail aria-hidden className="size-4.5" />{t("email")}</a>
        </div>
        <p className="mt-4 text-sm text-ink/75"><Name>{CONTACT.name}</Name> · WhatsApp <span className="whitespace-nowrap tabular-nums">{CONTACT.whatsapp}</span></p>
      </div>

      <div className="relative min-w-0 lg:col-span-7">
        <table className="w-full table-fixed border-collapse">
          <caption className="sr-only">{t("tableLabel")}</caption>
          <thead>
            <tr className="border-b border-ink/50 align-bottom">
              <td className="w-[36%]" />
              {TIERS.map(({ key }) => (
                <th key={key} scope="col" className="pb-4 font-normal sm:px-1">
                  <span className="block font-display text-lg leading-tight text-ochre uppercase sm:text-3xl">{t(`levels.${key}`)}</span>
                  <span className="mt-1 block text-sm text-ink/75 max-sm:hidden">{page(`tierTitles.${key}`)}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {benefits.map((benefit, i) => (
              <tr key={benefit} className="border-b border-line-strong">
                <th scope="row" className="py-3.5 pr-2 text-left text-sm leading-snug font-medium sm:text-base md:text-lg">{benefit}</th>
                {TIERS.map(({ key, count }) => {
                  const included = i < count;
                  const Mark = included ? Check : Minus;
                  return (
                    <td key={key} className="px-1 text-center">
                      <Mark aria-hidden className={"mx-auto " + (included ? "size-6 text-ochre" : "size-5 text-ink/35")} />
                      <span className="sr-only">{page(included ? "included" : "notIncluded")}</span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td className="pt-4 pr-2 text-sm text-ink/75 sm:text-base">{t("ask")}</td>
              {TIERS.map(({ key }) => (
                <td key={key} className="px-1 pt-4 sm:px-2">
                  <a href={whatsapp(t("tierMessage", { tier: page(`tiers.${key}`) }))}
                    className="flex min-h-11 items-center justify-center rounded-input border border-ink text-sm font-semibold transition-colors hover:bg-ink hover:text-snow active:bg-ink active:text-snow sm:text-base">
                    {t("choose")}<span className="sr-only">: {page(`tiers.${key}`)}</span>
                  </a>
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
