/**
 * Phones with a 3x screen get photos at twice their size, not three times: the eye sees no
 * difference and the file is about half as big. The last entry of `sizes` is the phone one.
 */
export function phoneSizes(sizes?: string) {
  if (!sizes) return sizes;
  let depth = 0;
  let start = 0;
  for (let i = 0; i < sizes.length; i++) {
    if (sizes[i] === "(") depth++;
    else if (sizes[i] === ")") depth--;
    else if (sizes[i] === "," && !depth) start = i + 1;
  }
  return `(min-resolution: 2.5dppx) and (max-width: 39.99rem) calc((${sizes.slice(start).trim()}) * 0.67), ${sizes}`;
}
