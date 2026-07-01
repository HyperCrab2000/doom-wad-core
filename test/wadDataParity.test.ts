import fs from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  assertLumpCatalogParity,
  assertLumpFileParity,
  encodeWadToArrayBuffer,
  loadWadFromArrayBuffer,
  runLumpFileParity,
} from '../src/index.js';

const FIXTURE = path.join(process.cwd(), 'test/fixtures/DOOM.WAD');

describe('wadDataParity', () => {
  it('parsed lump payloads match WAD file slices', () => {
    if (!fs.existsSync(FIXTURE)) return;
    const buf = fs.readFileSync(FIXTURE);
    const arrayBuffer = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
    const wad = loadWadFromArrayBuffer(arrayBuffer);
    assertLumpFileParity(arrayBuffer, wad);
    expect(runLumpFileParity(arrayBuffer, wad).identical).toBe(true);
  });

  it('encode round-trip preserves lump payload bytes', () => {
    if (!fs.existsSync(FIXTURE)) return;
    const buf = fs.readFileSync(FIXTURE);
    const arrayBuffer = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
    const original = loadWadFromArrayBuffer(arrayBuffer);
    const encoded = encodeWadToArrayBuffer(original);
    const roundTripped = loadWadFromArrayBuffer(encoded);
    assertLumpCatalogParity(original, roundTripped);
    assertLumpFileParity(encoded, roundTripped);
  });
});
