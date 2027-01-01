import type { Lang } from "@/i18n/lang";
import { categories } from "./posts/categories";
import { checklist } from "./posts/checklist";
import { choose } from "./posts/choose";
import { courts } from "./posts/courts";
import { format } from "./posts/format";
import { parents } from "./posts/parents";
import { tournaments } from "./posts/tournaments";
import { travel } from "./posts/travel";

/** `body` is Markdown. Links to our own pages use the route ("/schedule") or a post id ("/blog/format"). */
export type Article = { slug: string; title: string; description: string; body: string };
export type Post = Record<Lang, Article> & {
  id: string; published: string; updated?: string; image: string; width: number; height: number;
};

export const POSTS: readonly Post[] = [tournaments, choose, checklist, categories, format, courts, travel, parents];

export const findPost = (slug: string, lang: Lang) => POSTS.find((post) => post[lang].slug === slug);
export const readingMinutes = (body: string) => Math.max(2, Math.round(body.trim().split(/\s+/).length / 200));
/** The next posts in the list, starting over at its end. */
export const relatedTo = (post: Post, count = 3) =>
  Array.from({ length: count }, (_, i) => POSTS[(POSTS.indexOf(post) + i + 1) % POSTS.length]);
