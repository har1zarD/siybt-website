export const paper = { A5: [148, 210], A4: [210, 297], A3: [297, 420], A2: [420, 594] } as const;
export type Size = keyof typeof paper;
export const sizeOf = (value?: string): Size => value && Object.hasOwn(paper, value) ? value as Size : "A4";
