import type { Wad } from '../types/Wad.js';

const STOCK_MAP_RE = /^(E[1-4]M[0-9]|MAP[0-9]{2})$/;

/** Stock map names present in a parsed WAD (E#M# and MAP##). */
export function discoverMapNames(wad: Wad): string[] {
  const names = new Set<string>();
  for (const name of Object.keys(wad.maps)) {
    if (STOCK_MAP_RE.test(name)) names.add(name);
  }
  for (const lump of wad.lumpInfo) {
    const name = String(lump.name).toUpperCase();
    if (STOCK_MAP_RE.test(name)) names.add(name);
  }
  return [...names].sort((a, b) => {
    const aEp = a.startsWith('E');
    const bEp = b.startsWith('E');
    if (aEp !== bEp) return aEp ? -1 : 1;
    return a.localeCompare(b, undefined, { numeric: true });
  });
}

/** Expected stock IWAD map counts for corpus gates. */
export const STOCK_IWAD_MAP_COUNTS: Record<string, number> = {
  DOOM: 27, // shareware E1 only in some builds; registered has 27 (E1-E3) or 36 (E1-E4)
  DOOM2: 32,
};
