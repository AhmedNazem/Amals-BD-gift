export type Dimensions = { width: number; height: number; depth: number | null; unit: 'cm' | 'in' };
export declare function parseDimensions(text: string | null | undefined): Dimensions | null;
export declare function formatDimensions(size: Dimensions): string;
export declare function toCentimetres(size: Dimensions): { width: number; height: number };
