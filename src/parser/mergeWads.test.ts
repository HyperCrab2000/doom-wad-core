import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { loadWadFromArrayBuffer } from './loadWad.js';
import { loadWadStackFromArrayBuffers } from './mergeWads.js';
import { mergeWads } from './mergeWads.js';

const DOOM_WAD = path.resolve(__dirname, '../../../doom-wad-lab/public/wads/DOOM.WAD');

function loadFile(p: string) {
  const raw = fs.readFileSync(p);
  return loadWadFromArrayBuffer(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
}

describe('mergeWads', () => {
  it('returns IWAD unchanged when no patches', () => {
    if (!fs.existsSync(DOOM_WAD)) return;
    const iwad = loadFile(DOOM_WAD);
    const merged = mergeWads(iwad);
    expect(merged.lumpInfo.length).toBe(iwad.lumpInfo.length);
    expect(Object.keys(merged.maps).sort()).toEqual(Object.keys(iwad.maps).sort());
  });

  it('stack loader matches manual merge', () => {
    if (!fs.existsSync(DOOM_WAD)) return;
    const raw = fs.readFileSync(DOOM_WAD);
    const buf = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength);
    const a = loadWadFromArrayBuffer(buf);
    const b = loadWadStackFromArrayBuffers([buf]);
    expect(b.lumpInfo.length).toBe(a.lumpInfo.length);
    expect(b.maps.E1M1?.VERTEXES.length).toBe(a.maps.E1M1?.VERTEXES.length);
  });

  it('later patch overrides map definitions by name', () => {
    if (!fs.existsSync(DOOM_WAD)) return;
    const iwad = loadFile(DOOM_WAD);
    const patch = loadFile(DOOM_WAD);
    const merged = mergeWads(iwad, patch);
    expect(merged.lumpInfo.length).toBe(iwad.lumpInfo.length * 2);
    expect(merged.maps.E1M1?.VERTEXES.length).toBe(iwad.maps.E1M1?.VERTEXES.length);
  });
});
