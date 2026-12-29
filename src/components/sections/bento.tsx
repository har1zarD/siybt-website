import { Photo } from "@/components/photo";
import { useTranslations } from "next-intl";
import { ArrowUpRight, Building2, ChartColumn, /* Handshake, Heart, */ Hotel, Radio } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

function photoSizes(columns: number, height: number) {
  const grid = "(min(100vw, 120rem) - 2 * clamp(1rem, 4.5vw, 5rem))";
  return [
    `(min-width: 64rem) max((${grid} + 0.75rem) * ${columns} / 12 - 0.75rem, ${height * 1.5}rem)`,
    "(min-width: 40rem) max(45.5vw - 0.375rem, 19.125rem)",
    "max(91vw, 16.5rem)",
  ].join(", ");
}

const cells = [
  {
    key: "venues", href: "/venues", icon: Building2, image: "/photos/court-hills-wide.webp",
    layout: "lg:col-span-7 lg:row-span-2", sizes: photoSizes(7, 23.5),
  },
  {
    key: "stream", href: "/live", icon: Radio, image: "/photos/action-wide-hills.webp",
    layout: "lg:col-span-5", sizes: photoSizes(5, 11.5),
  },
  { key: "tv", href: "/results", icon: ChartColumn, layout: "lg:col-span-3" },
  { key: "hotel", href: "/stay", icon: Hotel, layout: "lg:col-span-2" },
  // Hidden for now:
  // {
  //   key: "family", href: "/family", icon: Heart, image: "/photos/stands-hills.webp",
  //   layout: "lg:col-span-5", sizes: photoSizes(5, 14),
  // },
  // {
  //   key: "sponsors", href: "/sponsors", icon: Handshake, image: "/photos/trophy-lift.webp",
  //   layout: "lg:col-span-7", sizes: photoSizes(7, 14),
  // },
] as const;

export function Bento() {
  const t = useTranslations("bento");
  return (
    <section className="container-edge mx-auto py-12 md:py-20">
      <p className="text-eyebrow-soft text-ochre">{t("eyebrow")}</p>
      <h2 className="mt-2 text-big text-balance">{t("title")}</h2>

      <div className="mt-6 grid grid-cols-2 gap-3 md:mt-9 lg:grid-cols-12">
        {cells.map((cell) => {
          const { key, icon: Icon, href, layout } = cell;
          const hasPhoto = "image" in cell;
          return (
            <Link
              key={key}
              href={href}
              className={cn(
                "group relative isolate flex min-w-0 flex-col justify-between gap-4 overflow-hidden rounded-card border p-4 transition-colors sm:p-5 xl:p-6",
                hasPhoto
                  ? "col-span-2 min-h-44 border-ink bg-ink text-snow sm:col-span-1"
                  : "min-h-40 border-line-strong bg-snow text-ink hover:border-ink/50",
                // (key === "family" || key === "sponsors") && "lg:min-h-56",
                layout
              )}
            >
              {hasPhoto && (
                <>
                  <Photo src={cell.image} alt="" fill sizes={cell.sizes} className="absolute -z-20" />
                  <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/55 to-ink/30" />
                </>
              )}
              <div className="flex items-center justify-between gap-2">
                <Icon aria-hidden className={cn("size-6", hasPhoto && "text-accent")} />
                <span className={cn(
                  "grid size-9 place-items-center rounded-full border transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-ink group-focus-visible:border-accent group-focus-visible:bg-accent group-focus-visible:text-ink group-active:bg-accent-glow",
                  hasPhoto ? "border-white/50 bg-ink/50" : "border-line-strong"
                )}>
                  <ArrowUpRight aria-hidden className="size-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
              <div>
                <h3 className="text-[clamp(1.25rem,2.1vw,2.25rem)] leading-tight">{t(`items.${key}.title`)}</h3>
                <p className={cn("mt-1.5 max-w-md text-sm leading-relaxed sm:text-base", hasPhoto ? "text-snow/95" : "text-ink/80")}>
                  {t(`items.${key}.body`)}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
