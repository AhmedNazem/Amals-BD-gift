export type FontPair = Readonly<{
  id: string;
  name: string;
  nameAr: string;
  display: string;
  body: string | null;
  arabicDisplay: string;
  arabicText: string;
}>;
export declare const fontPairs: readonly FontPair[];
export declare const fontPairIds: string[];
export declare const defaultFontPair: string;
export declare function fontPair(id: string | null | undefined): FontPair;
export declare function fontVariables(id: string | null | undefined): Record<'--display' | '--arabic' | '--body', string>;
