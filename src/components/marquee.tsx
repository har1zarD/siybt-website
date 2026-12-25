import { cn } from "@/lib/utils";
import { MotionProvider } from "./motion-provider";

export function Marquee({
  items,
  speed = "normal",
  className,
  separator,
}: {
  items: string[];
  speed?: "slow" | "normal" | "fast";
  className?: string;
  separator?: React.ReactNode;
}) {
  const speedCls = speed === "slow" ? "animate-marquee-slow" : speed === "fast" ? "animate-marquee-fast" : "animate-marquee";
  const sep = separator ?? (
    <span aria-hidden className="inline-flex h-2 w-2 rotate-45 bg-[var(--color-accent)]" />
  );
  const row = (duplicate: boolean) => (
    <div aria-hidden={duplicate} className={cn("flex shrink-0 items-center gap-8 pr-8", duplicate && "motion-reduce:hidden")}>
      {items.map((it, i) => (
        <span key={i} className="flex items-center gap-8">
          <span>{it}</span>
          <span aria-hidden className="inline-flex items-center justify-center text-[var(--color-accent)]">{sep}</span>
        </span>
      ))}
    </div>
  );
  return (
    <div className={cn("relative w-full overflow-hidden motion-reduce:overflow-x-auto", className)}>
      <MotionProvider className={cn("flex w-max", speedCls)}>
        {row(false)}{row(true)}
      </MotionProvider>
    </div>
  );
}
