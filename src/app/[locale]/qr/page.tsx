import { langOf } from "@/i18n/lang";
import { pageMetadata } from "@/lib/seo";
import { setRequestLocale } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";
import { EVENT } from "@/lib/facts";
import { siteOrigin } from "@/lib/site-url";
import { PrintSheet } from "./print-sheet";
import { sizeOf } from "./paper";

const labels = {
  en: {
    title: "QR poster",
    lead: "Print a poster for the hall. Fans can scan the code to see which games are on, the schedule and the results.",
    size: "Paper size",
    print: "Print",
    download: "Download",
    note: "This code uses the current site address. Check that fans can open it before printing.",
    error: "The poster couldn’t be saved. Try again or print it as a PDF.",
  },
  bs: {
    title: "QR plakat",
    lead: "Odštampajte plakat za dvoranu. Skeniranjem koda navijači mogu vidjeti koje se utakmice igraju, raspored i rezultate.",
    size: "Format papira",
    print: "Štampaj",
    download: "Preuzmi",
    note: "Kod koristi trenutnu adresu stranice. Prije štampanja provjerite mogu li je navijači otvoriti.",
    error: "Plakat nije sačuvan. Pokušajte ponovo ili ga odštampajte kao PDF.",
  },
  tr: {
    title: "QR afişi",
    lead: "Salon için bir afiş yazdırın. Taraftarlar kodu okutarak oynanan maçları, programı ve sonuçları görebilir.",
    size: "Kâğıt boyutu",
    print: "Yazdır",
    download: "İndir",
    note: "Kod, sitenin şu anki adresini kullanır. Yazdırmadan önce taraftarların açabildiğini kontrol edin.",
    error: "Afiş kaydedilemedi. Tekrar deneyin veya PDF olarak yazdırın.",
  },
};

export type Labels = typeof labels.en;
type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ size?: string }> };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  // The organiser prints the poster from here. No page links to it and search engines skip it.
  return { ...(await pageMetadata("/qr", (await params).locale)), robots: { index: false, follow: false } };
}

export default async function QRPage({ params, searchParams }: Props) {
  const locale = langOf((await params).locale);
  setRequestLocale(locale);
  const size = sizeOf((await searchParams).size);
  return (
    <PrintSheet
      key={size}
      initialSize={size}
      labels={labels[locale]}
      locale={locale}
      origin={await siteOrigin()}
      path={getPathname({ locale, href: "/live" })}
      date={EVENT.date[locale]}
    />
  );
}
