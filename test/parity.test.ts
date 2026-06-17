import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { loadWadFromArrayBuffer } from '../src/parser/loadWad.js';
import { readGzstate } from '../src/gzstate/gzstateReader.js';
import { exportToGzstate } from '../src/export/exportToGzstate.js';
import { buildLumpCatalog } from '../src/export/buildLumpCatalog.js';
import { assertFullParity, runFullParity } from '../src/parity/runFullParity.js';
import { encodeClassicLineFlags, encodeClassicThingFlags } from '../src/formats/encodeDoomFormats.js';

const FIXTURES = [
  {
    wadPath: path.join(process.cwd(), 'test/fixtures/DOOM.WAD'),
    mapName: 'E1M1',
    gzstatePath: path.join(process.cwd(), 'test/fixtures/E1M1.gzstate'),
  },
  {
    wadPath: path.join(process.cwd(), 'test/fixtures/DOOM2.WAD'),
    mapName: 'MAP01',
    gzstatePath: path.join(process.cwd(), 'test/fixtures/MAP01.gzstate'),
  },
] as const;

function loadWad(wadPath: string) {
  if (!fs.existsSync(wadPath)) return null;
  const raw = fs.readFileSync(wadPath);
  return loadWadFromArrayBuffer(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
}

function loadGzstateFixture(fixturePath: string) {
  if (!fs.existsSync(fixturePath)) return null;
  const raw = fs.readFileSync(fixturePath);
  return readGzstate(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
}

describe('encodeDoomFormats', () => {
  it('packs classic line and thing flags', () => {
    expect(encodeClassicLineFlags({
      impassible: true,
      blockMonsters: false,
      twoSided: true,
      upperUnpegged: false,
      lowerUnpegged: false,
      secret: false,
      blockSound: false,
      notOnMap: false,
      alreadyOnMap: false,
    })).toBe(0x05);

    expect(encodeClassicThingFlags({
      appearsOnEasy: true,
      appearsOnMedium: true,
      appearsOnHard: true,
      isDeaf: false,
      hideInSingleplayer: false,
      hideInDeathmatch: false,
      hideInCoop: false,
      difficulty: 0 as never,
    })).toBe(0x07);
  });
});

describe('exportToGzstate', () => {
  it('exports non-empty DOOM.WAD catalog and raster sections', () => {
    const wad = loadWad(FIXTURES[0].wadPath);
    if (!wad) return;

    const doc = exportToGzstate(wad, 'E1M1');
    expect(doc.lumpCatalog.length).toBeGreaterThan(1800);
    expect(doc.textureDefs.length).toBeGreaterThan(100);
    expect(doc.patchRasters.length).toBe(doc.pnames.length);
    expect(doc.vertices.length).toBe(470);
  });
});

describe('WAD Lab vs GZDoom full parity', () => {
  for (const fixture of FIXTURES) {
    it(`${fixture.mapName} GZSTATE matches GZDoom dump on every section`, () => {
      const wad = loadWad(fixture.wadPath);
      const gzdoomDoc = loadGzstateFixture(fixture.gzstatePath);
      if (!wad || !gzdoomDoc) return;

      assertFullParity(exportToGzstate(wad, fixture.mapName), gzdoomDoc);
    });
  }
});
