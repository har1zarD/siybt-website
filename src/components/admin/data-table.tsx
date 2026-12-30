import { type ReactNode } from "react";

export type Column<T> = {
  key: keyof T | string;
  label: string;
  render?: (row: T) => ReactNode;
  className?: string;
};

export function DataTable<T extends { id: string }>({
  rows,
  columns,
  empty = "No data yet.",
}: {
  rows: T[];
  columns: Column<T>[];
  empty?: string;
}) {
  if (!rows.length) {
    return (
      <div className="rounded-[var(--radius-md)] border border-dashed border-[var(--color-line-strong)] bg-[var(--color-snow)] p-16 text-center text-sm text-[var(--color-ink)]/55">
        {empty}
      </div>
    );
  }
  return (
    <div className="lg:overflow-x-auto lg:rounded-2xl lg:border lg:bg-white">
      <table className="block w-full text-sm lg:table">
        <thead className="max-lg:sr-only">
          <tr className="border-b bg-paper-warm/50 text-left text-xs text-cold">
            {columns.map((c) => (
              <th key={String(c.key)} scope="col" className={`px-4 py-3.5 font-semibold ${c.className ?? ""}`}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="grid gap-4 lg:table-row-group">
          {rows.map((r) => (
            <tr key={r.id} className="grid min-w-0 rounded-2xl border bg-white p-4 align-top lg:table-row lg:rounded-none lg:border-x-0 lg:border-t-0 lg:p-0 lg:last:border-0 lg:hover:bg-paper/50">
              {columns.map((c) => (
                <td key={String(c.key)} className={`flex min-w-0 items-start gap-3 py-1.5 lg:table-cell lg:px-4 lg:py-4 ${c.className ?? ""}`}>
                  {c.label && <span aria-hidden className="w-20 shrink-0 text-xs leading-5 font-medium text-cold lg:hidden">{c.label}</span>}
                  <div className="min-w-0 max-lg:wrap-anywhere max-lg:[&>.line-clamp-3]:line-clamp-none max-lg:[&>.line-clamp-4]:line-clamp-none">
                    {c.render ? c.render(r) : (r as Record<string, unknown>)[c.key as string] as ReactNode}
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 sm:mb-6">
      <div>
        <h1 className="font-sans text-[1.75rem] font-bold tracking-tight normal-case sm:text-[2.125rem]">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm text-cold">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function ModeBadge({ mode }: { mode: "live" | "sample" }) {
  if (mode === "live") {
    return <span className="flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800"><span className="size-2 rounded-full bg-emerald-600" />Live data</span>;
  }
  return <span title="Set DATABASE_URL to connect the database" className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">Sample data</span>;
}

export function fmtDate(d: Date | string) {
  const dt = typeof d === "string" ? new Date(d) : d;
  return dt.toLocaleString("en-GB", { dateStyle: "short", timeStyle: "short" });
}
