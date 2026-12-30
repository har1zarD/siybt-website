import { ArrowUpRight } from "lucide-react";
import { Photo } from "@/components/photo";
import type { Post } from "@/content/blog";
import { useLang } from "@/i18n/lang";
import { Link } from "@/i18n/navigation";

export function PostCard({ post, as: Heading = "h2", lead }: { post: Post; as?: "h2" | "h3"; lead?: boolean }) {
  const { slug, title, description } = post[useLang()];
  return (
    <article className={`group relative flex min-w-0 flex-col gap-4 ${lead ? "sm:col-span-full lg:grid lg:grid-cols-[7fr_5fr] lg:items-center lg:gap-x-[min(2.5vw,3rem)] lg:grid-rows-[1fr_auto_1fr] lg:gap-y-3 lg:*:col-start-2 lg:[&>:first-child]:col-start-1 lg:[&>:first-child]:row-span-3" : ""}`}>
      <div className="relative aspect-3/2 overflow-hidden rounded-input bg-ink">
        <Photo src={post.image} alt="" fill loading={lead ? "eager" : "lazy"} sizes={lead ? "(min-width: 120rem) 1000px, (min-width: 64rem) 53vw, 91vw" : "(min-width: 120rem) 555px, (min-width: 64rem) 29vw, (min-width: 40rem) 45vw, 91vw"}
          className="motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out-expo motion-safe:group-hover:scale-[1.025]" />
      </div>
      <Heading className={`${lead ? "text-[clamp(1.5rem,3vw,3.25rem)] lg:self-end" : "text-[clamp(1.375rem,1.9vw,2.125rem)]"} leading-tight text-balance transition-colors [overflow-wrap:normal] group-hover:text-primary`}>
        <Link href={{ pathname: "/blog/[slug]", params: { slug } }} prefetch={false} className="after:absolute after:inset-0">{title}</Link>
      </Heading>
      <p className="leading-relaxed text-ink/80">{description}</p>
      <ArrowUpRight aria-hidden className="mt-auto size-7 text-primary motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
    </article>
  );
}
