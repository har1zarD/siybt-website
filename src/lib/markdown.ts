import { Marked } from "marked";
import type { Lang } from "@/i18n/lang";
import { pathFor } from "@/lib/seo";

const escape = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** Our own posts from src/content only: the result goes into the page as it is. */
function renderer(lang: Lang) {
  const marked = new Marked({
    renderer: {
      link({ href, tokens }) {
        const text = this.parser.parseInline(tokens);
        return href.startsWith("/")
          ? `<a href="${escape(pathFor(href, lang))}">${text}</a>`
          : `<a href="${escape(href)}" rel="noopener">${text}</a>`;
      },
      table(token) {
        // Two columns are a list of numbers, not a table.
        if (token.header.length === 2) {
          return `<dl class="post-numbers">${token.rows.map(([name, value]) => {
            const [, before, number, after] = value.text.match(/^(.*?)(\d+)(.*)$/) ?? ["", value.text, "", ""];
            const rest = (before + after).replace(/^[\s,:]+|\s+$/g, "");
            return `<div><dt>${this.parser.parseInline(name.tokens)}</dt><dd>${number ? `<b>${number}</b> ` : ""}${escape(rest)}</dd></div>`;
          }).join("")}</dl>`;
        }
        const cells = (row: typeof token.header, tag: "th" | "td") => row.map((cell, i) => {
          const text = this.parser.parseInline(cell.tokens);
          return tag === "th" ? `<th scope="col">${text}</th>` : i ? `<td>${text}</td>` : `<th scope="row">${text}</th>`;
        }).join("");
        return `<div class="post-table" tabindex="0"><table><thead><tr>${cells(token.header, "th")}</tr></thead><tbody>${
          token.rows.map((row) => `<tr>${cells(row, "td")}</tr>`).join("")}</tbody></table></div>`;
      },
    },
  });
  return (text: string) => marked.parse(text, { async: false });
}

const slug = (title: string) => title.toLowerCase().replace(/đ/g, "d").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** The opening paragraphs, then one part per "## " heading. */
export function postParts(body: string, lang: Lang) {
  const html = renderer(lang);
  const [intro, ...parts] = body.trim().split(/^## /m);
  return {
    intro: html(intro),
    sections: parts.map((part) => {
      const end = part.indexOf("\n");
      const title = part.slice(0, end).trim();
      return { id: slug(title), title, html: html(part.slice(end)) };
    }),
  };
}
