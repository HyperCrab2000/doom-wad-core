import fs from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  assertFullParity,
  encodeWadToArrayBuffer,
  exportToGzstate,
  loadWadFromArrayBuffer,
  readGzstateFile,
  verifyWadRoundTrip,
} from '../src/index.js';

const FIXTURES = [
  { wad: path.join(process.cwd(), 'test/fixtures/DOOM.WAD'), map: 'E1M1', gz: path.join(process.cwd(), 'test/fixtures/E1M1.gzstate') },
  { wad: path.join(process.cwd(), 'test/fixtures/DOOM2.WAD'), map: 'MAP01', gz: path.join(process.cwd(), 'test/fixtures/MAP01.gzstate') },
] as const;

describe('encodeWadToArrayBuffer integration', () => {
  it('round-trips IWAD lump catalog', () => {
    const fixture = FIXTURES[0].wad;
    if (!fs.existsSync(fixture)) return;
    const raw = fs.readFileSync(fixture);
    const original = loadWadFromArrayBuffer(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
    const encoded = encodeWadToArrayBuffer(original);
    const roundTripped = loadWadFromArrayBuffer(encoded);
    expect(verifyWadRoundTrip(original, roundTripped)).toBe(true);
  });
});

describe('full parity fixtures', () => {
  for (const fx of FIXTURES) {
    it(`${fx.map} matches GZDoom gzstate fixture`, () => {
      if (!fs.existsSync(fx.wad) || !fs.existsSync(fx.gz)) return;
      const raw = fs.readFileSync(fx.wad);
      const wad = loadWadFromArrayBuffer(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
      const nodeDoc = exportToGzstate(wad, fx.map);
      const gzdoomDoc = readGzstateFile(new Uint8Array(fs.readFileSync(fx.gz)));
      assertFullParity(nodeDoc, gzdoomDoc);
    });
  }
});
