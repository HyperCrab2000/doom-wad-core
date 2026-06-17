import fs from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { crc32 } from '../src/gzstate/crc32.js';
import { loadWadFromArrayBuffer } from '../src/parser/loadWad.js';
import { encodeWadToArrayBuffer, verifyWadRoundTrip } from '../src/parser/encodeWad.js';

const FIXTURE = path.join(process.cwd(), 'test/fixtures/DOOM.WAD');

function lumpCatalogCrcs(wad: ReturnType<typeof loadWadFromArrayBuffer>): string[] {
  return wad.lumpInfo.map((lump) => {
    const name = String(lump.name);
    const hash = crc32(new Uint8Array(lump.data));
    return `${name}:${lump.data.byteLength}:${hash}`;
  });
}

describe('encodeWadToArrayBuffer', () => {
  it('round-trips DOOM.WAD lump directory and catalog CRCs', () => {
    if (!fs.existsSync(FIXTURE)) return;
    const buf = fs.readFileSync(FIXTURE);
    const originalBytes = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
    const original = loadWadFromArrayBuffer(originalBytes);
    const encoded = encodeWadToArrayBuffer(original);
    const roundTripped = loadWadFromArrayBuffer(encoded);
    expect(verifyWadRoundTrip(original, roundTripped)).toBe(true);
    expect(lumpCatalogCrcs(roundTripped)).toEqual(lumpCatalogCrcs(original));
  });
});
