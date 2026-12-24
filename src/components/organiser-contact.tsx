import { useTranslations } from "next-intl";
import { useLang } from "@/i18n/lang";
import Image from "next/image";
import { CONTACT, LOGOS } from "@/lib/facts";
import { Name } from "@/components/name";

export function OrganiserContact({ showLogo = false }: { showLogo?: boolean }) {
  const t = useTranslations("contact");
  const locale = useLang();
  const channels = [
    ["whatsapp", CONTACT.whatsapp, CONTACT.whatsappUrl],
    ["phone", CONTACT.phone, CONTACT.phoneUrl],
    ["email", CONTACT.email.replace("@", "@\u200b"), `mailto:${CONTACT.email}`],
  ];
  return (
    <div className="min-w-0 md:col-span-5">
      <div className="text-eyebrow-soft text-accent/70">{t("channelsEyebrow")}</div>
      <h2 className="mt-2 text-big text-ink"><Name>{CONTACT.name}</Name></h2>
      <div className="mt-3 flex items-center gap-3 text-ink/65">
        {showLogo && <Image src={LOGOS.bt} alt="" width={52} height={52} />}
        {CONTACT.role[locale]} · {CONTACT.organization}
      </div>
      <ul className="mt-10 divide-y divide-[var(--color-line-strong)] border-y border-[var(--color-line-strong)]">
        {channels.map(([k, label, href]) => (
          <li key={k} className="py-5">
            <div className="text-eyebrow text-ink/55">{t(`channels.${k}`)}</div>
            <a href={href} className="mt-2 inline-block max-w-full wrap-anywhere font-display text-[clamp(22px,7.5vw,30px)] leading-[1.2] md:max-lg:text-2xl tracking-tight hover:text-accent transition-colors">{label}</a>
          </li>
        ))}
      </ul>
      <div className="mt-10">
        <div className="text-eyebrow text-ink/55">{t("socialLabel")}</div>
        <div className="mt-3 flex flex-wrap gap-2">
          {[["Instagram", CONTACT.instagram], ["Facebook", CONTACT.facebook]].map(([name, url]) => (
            <a key={name} href={url} className="rounded-input border border-ink px-3 py-1.5 text-[11px] uppercase tracking-[0.2em] hover:bg-ink hover:text-snow transition-colors">{name}</a>
          ))}
        </div>
      </div>
    </div>
  );
}
