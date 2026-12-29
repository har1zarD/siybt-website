import { useId } from "react";
import { cn } from "@/lib/utils";

const triangle = "M49 41 L49 79 L81 60 Z";

/** A raised, glossy play button drawn in the site's yellow and blue. */
export function PlayOrb({ className }: { className?: string }) {
  const id = useId();
  const url = (name: string) => `url(#${id}${name})`;
  return (
    <svg aria-hidden viewBox="0 0 120 120" className={cn("overflow-visible drop-shadow-[0_10px_12px_rgb(0_0_0/0.45)]", className)}>
      <defs>
        <linearGradient id={`${id}rim`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffbe6" /><stop offset="0.45" stopColor="#ffd736" /><stop offset="1" stopColor="#a86f00" />
        </linearGradient>
        <linearGradient id={`${id}groove`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b57a00" /><stop offset="1" stopColor="#fff2ab" />
        </linearGradient>
        <radialGradient id={`${id}face`} cx="0.5" cy="0.22" r="0.85">
          <stop offset="0" stopColor="#fff3b0" /><stop offset="0.45" stopColor="#ffde59" /><stop offset="1" stopColor="#e9a90c" />
        </radialGradient>
        <linearGradient id={`${id}gloss`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.85" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}front`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f7bea" /><stop offset="0.55" stopColor="#004aad" /><stop offset="1" stopColor="#00337a" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="64" r="56" fill="#7d5200" />
      <circle cx="60" cy="60" r="56" fill={url("rim")} />
      <circle cx="60" cy="60" r="48" fill={url("groove")} />
      <circle cx="60" cy="60" r="45.5" fill={url("face")} />
      <ellipse cx="60" cy="34" rx="33" ry="16" fill={url("gloss")} />
      <g strokeLinejoin="round" strokeWidth="9">
        <path d={triangle} transform="translate(0 7)" fill="#8a5c00" stroke="#8a5c00" opacity="0.35" />
        <path d={triangle} transform="translate(0 4)" fill="#001d4a" stroke="#001d4a" />
        <path d={triangle} fill={url("front")} stroke={url("front")} />
        <path d="M48 40 L48 60" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
      </g>
    </svg>
  );
}
