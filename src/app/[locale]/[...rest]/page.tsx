import { notFound } from "next/navigation";

// Drawn on every request: a wrong address must not leave a stored page behind.
export const dynamic = "force-dynamic";

/** Any address no page answers to: src/app/[locale]/not-found.tsx, with the site's header and footer. */
export default function UnknownPage() {
  notFound();
}
