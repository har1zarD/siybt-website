import { WallPhoto } from "@/components/photo-wall";

type Frame = { width: number; height: number };
const ratio = ({ width, height }: Frame) => width / height;

function sizes(wide: number, phone: number) {
  return `auto, (min-width: 120rem) ${Math.ceil(1188 * wide)}px, (min-width: 64rem) ${Math.ceil(61 * wide)}vw, (min-width: 40rem) ${Math.ceil(91 * wide)}vw, ${Math.ceil(91 * phone)}vw`;
}

export function PhotoGrid({ photos, start = 0 }: { photos: Frame[]; start?: number }) {
  const rows = [];
  for (let i = 0; i < photos.length;) {
    const left = photos.length - i;
    const triple = left === 3 || (left >= 5 && rows.length % 2 === 0);
    const row = photos.slice(i, i + (triple ? 3 : 2));
    const spread = triple && rows.length % 4 === 0 && row.every((photo) => Math.abs(ratio(photo) - 1.5) < 0.01);
    const lead = rows.length % 8 === 0 ? 0 : 2;
    const total = row.reduce((sum, photo) => sum + ratio(photo), 0);

    rows.push(
      <div key={i} className={spread ? "photo-spread" : "flex flex-wrap items-start gap-(--gutter)"}>
        {row.map((photo, j) => {
          const full = triple && j === lead;
          const wide = spread ? (full ? 2 / 3 : 1 / 3) : ratio(photo) / total;
          const phone = !triple ? wide : full ? 1 : ratio(photo) / (total - ratio(row[lead]));
          return (
            <WallPhoto key={j} index={start + i + j} sizes={sizes(spread && photos.length === 3 ? phone : wide, phone)}
              className={spread ? (full ? "photo-lead" : "") : full ? "basis-full sm:basis-0" : "basis-0"}
              style={spread ? undefined : { flexGrow: ratio(photo) }} />
          );
        })}
      </div>
    );
    i += row.length;
  }
  return <div className="grid min-w-0 grid-cols-1 gap-(--gutter) self-start [--gutter:clamp(0.375rem,0.75vw,0.875rem)]">{rows}</div>;
}
