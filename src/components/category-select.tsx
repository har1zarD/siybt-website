"use client";

import { useLang } from "@/i18n/lang";
import { CATEGORIES } from "@/lib/facts";
import { useWords } from "@/lib/words";
import { useCopy } from "./live/copy";
import { Select, type SelectOption } from "./select";

/** Age categories as tiles, boys and girls apart. `all` adds a first option for every category. */
export function CategorySelect({ categories = CATEGORIES, all, ...props }: {
  categories?: typeof CATEGORIES;
  all?: string;
  label: string;
  labelClassName: string;
  value: string;
  onChange: (value: string) => void;
  tone?: "light" | "dark";
  className?: string;
}) {
  const lang = useLang();
  const w = useWords();
  const t = useCopy();
  const options: SelectOption[] = categories.map((c) => ({
    value: c.code, label: c.name[lang], tile: c.code, group: c.gender === "M" ? w.boys : w.girls,
  }));
  if (all) options.unshift({ value: "all", label: all });
  return <Select {...props} closeLabel={t.close} options={options} />;
}
