"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { CONTACT } from "@/lib/facts";

type Kind = "family" | "press" | "newsletter";

export function EnquiryForm({ kind, children, className }: {
  kind: Kind;
  children: ReactNode;
  className: string;
}) {
  const contact = useTranslations("contact.form");
  const news = useTranslations("newsletter");
  const [status, setStatus] = useState<"idle" | "pending" | "sent" | "error">("idle");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (status === "pending") return;
    const entries = new FormData(form);
    const message = Array.from(entries, ([key, value]) => `${key}: ${value}`).join("\n");
    const subject = { family: "Family package enquiry", press: "Press accreditation", newsletter: "Newsletter signup request" }[kind];
    setStatus("pending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: entries.get("fullName") || "Newsletter",
          email: entries.get("email"),
          subject, message,
        }),
      });
      if (!response.ok) throw new Error();
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={submit} className={className} aria-busy={status === "pending"}>
      {children}
      {status === "sent" && <p className="col-span-full text-sm" role="status">{kind === "newsletter" ? news("success") : contact("success")}</p>}
      {status === "error" && <p className="col-span-full text-sm" role="alert">{contact("error")} <a className="underline" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>}
    </form>
  );
}

export function Newsletter() {
  const t = useTranslations("newsletter");
  return (
    <EnquiryForm kind="newsletter" className="mx-auto mt-8 grid max-w-sm md:mx-0 grid-cols-[1fr_auto] gap-y-2">
      <label htmlFor="news-email" className="col-span-full text-eyebrow text-snow/65">{t("title")}</label>
      <input id="news-email" type="email" name="email" autoComplete="email" required placeholder="E-mail" className="min-w-0 border-b border-white/30 py-2 text-left text-sm" />
      <button aria-label={t("submit")} className="grid size-10 place-items-center rounded-input bg-accent text-ink"><ArrowRight size={18} /></button>
    </EnquiryForm>
  );
}
