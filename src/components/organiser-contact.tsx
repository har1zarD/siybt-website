import Image from "next/image";
import { ArrowUpRight, Mail, MessageCircle, Phone } from "lucide-react";
import { useTranslations } from "next-intl";
import { useLang } from "@/i18n/lang";
import { CONTACT, LOGOS } from "@/lib/facts";
import { Name } from "@/components/name";

const channels = [
  { key: "whatsapp", icon: MessageCircle, label: CONTACT.whatsapp, href: CONTACT.whatsappUrl },
  { key: "phone", icon: Phone, label: CONTACT.phone, href: CONTACT.phoneUrl },
  { key: "email", icon: Mail, label: CONTACT.email, href: `mailto:${CONTACT.email}` },
] as const;

export function OrganiserContact() {
  const t = useTranslations("contact");
  const lang = useLang();

  return (
    <section className="container-edge mx-auto grid items-center gap-7 py-10 md:grid-cols-2 md:gap-10 md:py-16">
      <div className="min-w-0">
        <p className="text-eyebrow-soft text-ochre">{t("channelsEyebrow")}</p>
        <h2 className="mt-2 text-[clamp(2rem,4vw,4.5rem)] leading-tight"><Name>{CONTACT.name}</Name></h2>
        <p className="mt-3 flex items-center gap-3 text-ink/80">
          <Image src={LOGOS.bt} alt="" width={44} height={44} className="size-11 object-contain" />
          {CONTACT.role[lang]} · {CONTACT.organization}
        </p>
        <div className="mt-6 flex flex-wrap gap-3" role="group" aria-label={t("socialLabel")}>
          {[["Instagram", CONTACT.instagram], ["Facebook", CONTACT.facebook]].map(([name, url]) => (
            <a key={name} href={url} className="phone-full inline-flex min-h-11 items-center gap-2 rounded-input border border-line-strong px-4 text-sm font-medium transition-colors hover:bg-ink hover:text-snow">
              {name} <ArrowUpRight aria-hidden className="size-4" />
            </a>
          ))}
        </div>
      </div>
      <ul className="min-w-0 divide-y divide-line-strong rounded-card border border-line-strong bg-snow">
        {channels.map(({ key, label, href, icon: Icon }) => (
          <li key={key}>
            <a href={href} className="group flex min-h-20 items-center gap-3 rounded-card p-4 transition-colors hover:bg-paper-warm/60 active:bg-paper-warm lg:gap-5 lg:px-6">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-ink lg:size-11">
                <Icon aria-hidden className="size-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm text-ink/75">{t(`channels.${key}`)}</span>
                <span className="block wrap-anywhere text-base font-semibold tabular-nums sm:text-lg lg:text-2xl">{label}</span>
              </span>
              <ArrowUpRight aria-hidden className="ml-auto size-5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
