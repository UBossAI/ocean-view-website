import { ZIP_DATA } from './zip-data';

export type ZipState = 'MA' | 'NH';
export interface ZipMatch {
  town: string;
  state: ZipState;
}

/** ZIP -> place lookup built once from the static data (no external API). */
const LOOKUP: ReadonlyMap<string, ZipMatch> = new Map(
  (Object.keys(ZIP_DATA) as ZipState[]).flatMap((state) =>
    Object.entries(ZIP_DATA[state]).flatMap(([town, zips]) =>
      zips.split(' ').map((zip): [string, ZipMatch] => [zip, { town, state }]),
    ),
  ),
);

export const ZIP_TO_TOWN = LOOKUP;

/** "02151" or "02151-1234" -> { town: "Revere", state: "MA" }; free text or unknown ZIPs -> undefined. */
export function resolveZip(input: string): ZipMatch | undefined {
  const m = /^(\d{5})(?:-\d{4})?$/.exec(input.trim());
  return m ? LOOKUP.get(m[1]) : undefined;
}

/** "Revere, MA" */
export function formatZip(input: string): string | undefined {
  const r = resolveZip(input);
  return r ? `${r.town}, ${r.state}` : undefined;
}
