import type { ReactNode } from "react";

/**
 * A proper name: the tournament, a club, a hall, a street. On the Turkish pages the browser
 * upper-cases text by Turkish rules (i becomes İ), which would turn "Winter" into "WİNTER".
 * Marking the name keeps its own spelling in every language.
 */
export function Name({ children }: { children: ReactNode }) {
  return <span lang="en" translate="no">{children}</span>;
}
