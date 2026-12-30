import { Marked } from "marked";
import type { Lang } from "@/i18n/lang";
import { pathFor } from "@/lib/seo";

const escape = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** Our own posts from src/content only: the result goes into the page as it is. */
export function postHtml(body: string, lang: Lang) {
  const marked = new Marked({
    renderer: {
      link({ href, tokens }) {
        const text = this.parser.parseInline(tokens);
        return href.startsWith("/")
          ? `<a href="${escape(pathFor(href, lang))}">${text}</a>`
          : `<a href="${escape(href)}" rel="noopener">${text}</a>`;
      },
      table(token) {
        const cells = (row: typeof token.header, tag: "th" | "td") => row.map((cell, i) => {
          const text = this.parser.parseInline(cell.tokens);
          return tag === "th" ? `<th scope="col">${text}</th>` : i ? `<td>${text}</td>` : `<th scope="row">${text}</th>`;
        }).join("");
        return `<div class="post-table" tabindex="0"><table><thead><tr>${cells(token.header, "th")}</tr></thead><tbody>${
          token.rows.map((row) => `<tr>${cells(row, "td")}</tr>`).join("")}</tbody></table></div>`;
      },
    },
  });
  return marked.parse(body, { async: false });
}
