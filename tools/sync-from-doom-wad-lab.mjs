#!/usr/bin/env node
/**
 * One-way sync of WAD core sources from doom-wad-lab into this package.
 * Run from doom-wad-core root: node tools/sync-from-doom-wad-lab.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const LAB = path.join(ROOT, '..', 'doom-wad-lab');

const COPY_MAP = [
  ['src/wad/ByteReader/ByteReader.ts', 'src/byte/ByteReader.ts'],
  ['src/wad/ByteReader/ByteReader.test.ts', 'src/byte/ByteReader.test.ts'],
  ['src/wad/constants/WadInfo.ts', 'src/constants/wadInfo.ts'],
  ['src/wad/parser/loadWadFromArrayBuffer.ts', 'src/parser/loadWad.ts'],
  ['src/wad/parser/thingFlags.ts', 'src/parser/thingFlags.ts'],
  ['src/wad/parser/thingFlags.test.ts', 'src/parser/thingFlags.test.ts'],
  ['src/wad/catalog/categorizeLump.ts', 'src/catalog/categorizeLump.ts'],
  ['src/wad/parity/collectLumpNames.ts', 'src/catalog/collectLumpNames.ts'],
  ['src/wad/parity/encodeDoomFormats.ts', 'src/formats/encodeDoomFormats.ts'],
  ['src/wad/parity/raster/rasterizePatch.ts', 'src/raster/rasterizePatch.ts'],
  ['src/wad/parity/raster/rasterizeFlat.ts', 'src/raster/rasterizeFlat.ts'],
  ['src/wad/parity/raster/rasterizeTexture.ts', 'src/raster/rasterizeTexture.ts'],
  ['src/wad/parity/raster/raster.test.ts', 'test/raster.test.ts'],
  ['src/wad/parity/export/buildAssetSections.ts', 'src/export/buildAssetSections.ts'],
  ['src/wad/parity/export/buildLumpCatalog.ts', 'src/export/buildLumpCatalog.ts'],
  ['src/wad/parity/export/buildMapSections.ts', 'src/export/buildMapSections.ts'],
  ['src/wad/parity/export/buildRasterDigests.ts', 'src/export/buildRasterDigests.ts'],
  ['src/wad/parity/export/exportWadLabToGzstate.ts', 'src/export/exportToGzstate.ts'],
  ['src/wad/parity/compare/runFullParity.ts', 'src/parity/runFullParity.ts'],
  ['src/wad/parity/parity.test.ts', 'test/parity.test.ts'],
  ['gzstate/constants.ts', 'src/gzstate/constants.ts'],
  ['gzstate/types.ts', 'src/gzstate/types.ts'],
  ['gzstate/crc32.ts', 'src/gzstate/crc32.ts'],
  ['gzstate/binaryReader.ts', 'src/gzstate/binaryReader.ts'],
  ['gzstate/binaryWriter.ts', 'src/gzstate/binaryWriter.ts'],
  ['gzstate/gzstateReader.ts', 'src/gzstate/gzstateReader.ts'],
  ['gzstate/gzstateWriter.ts', 'src/gzstate/gzstateWriter.ts'],
  ['gzstate/diff.ts', 'src/gzstate/diff.ts'],
  ['gzstate/normalizeCompare.ts', 'src/gzstate/normalizeCompare.ts'],
  ['gzstate/gzstate.test.ts', 'test/gzstate.test.ts'],
];

const INTERFACE_FILES = [
  'Wad.ts', 'WadMap.ts', 'Lump.ts', 'Texture.ts', 'Patch.ts', 'BlockMap.ts',
  'Vertex.ts', 'Node.ts', 'Sector.ts', 'Segment.ts', 'SSector.ts', 'Thing.ts',
  'LineDef.ts', 'SideDef.ts', 'ColourPalette.ts',
];

function transformSource(content) {
  let out = content;
  out = out.replace(/from '@\/wad\/ByteReader\/ByteReader'/g, "from '../byte/ByteReader.js'");
  out = out.replace(/from '@\/wad\/constants\/WadInfo'/g, "from '../constants/wadInfo.js'");
  out = out.replace(/from '@\/wad\/parser\/thingFlags'/g, "from '../parser/thingFlags.js'");
  out = out.replace(/from '@\/wad\/parser\/loadWadFromArrayBuffer'/g, "from '../parser/loadWad.js'");
  out = out.replace(/from '@\/wad\/catalog\/categorizeLump'/g, "from '../catalog/categorizeLump.js'");
  out = out.replace(/from '@\/wad\/catalog\/categorizeLump\.ts'/g, "from '../catalog/categorizeLump.js'");
  out = out.replace(/from '@\/wad\/interfaces\/([^']+)'/g, "from '../types/$1.js'");
  out = out.replace(/from '\.\.\/\.\.\/\.\.\/\.\.\/gzstate\//g, "from '../gzstate/");
  out = out.replace(/from '\.\.\/\.\.\/\.\.\/gzstate\//g, "from '../gzstate/");
  out = out.replace(/from '\.\.\/collectLumpNames'/g, "from '../catalog/collectLumpNames.js'");
  out = out.replace(/from '\.\.\/encodeDoomFormats'/g, "from '../formats/encodeDoomFormats.js'");
  out = out.replace(/from '\.\.\/raster\//g, "from '../raster/");
  out = out.replace(/from '\.\/buildAssetSections'/g, "from './buildAssetSections.js'");
  out = out.replace(/from '\.\/buildLumpCatalog'/g, "from './buildLumpCatalog.js'");
  out = out.replace(/from '\.\/buildMapSections'/g, "from './buildMapSections.js'");
  out = out.replace(/from '\.\/buildRasterDigests'/g, "from './buildRasterDigests.js'");
  out = out.replace(/from '\.\/export\/exportWadLabToGzstate'/g, "from './exportToGzstate.js'");
  out = out.replace(/from '\.\/export\/buildAssetSections'/g, "from './buildAssetSections.js'");
  out = out.replace(/from '\.\/export\/buildLumpCatalog'/g, "from './buildLumpCatalog.js'");
  out = out.replace(/from '\.\/export\/buildMapSections'/g, "from './buildMapSections.js'");
  out = out.replace(/from '\.\/export\/buildRasterDigests'/g, "from './buildRasterDigests.js'");
  out = out.replace(/from '\.\/compare\/runFullParity'/g, "from '../parity/runFullParity.js'");
  out = out.replace(/from '\.\.\/\.\.\/\.\.\/gzstate\/gzstateReader'/g, "from '../gzstate/gzstateReader.js'");
  out = out.replace(/from '\.\.\/\.\.\/\.\.\/gzstate\/constants'/g, "from '../gzstate/constants.js'");
  out = out.replace(/from '\.\.\/\.\.\/\.\.\/gzstate\/types'/g, "from '../gzstate/types.js'");
  out = out.replace(/from '\.\.\/\.\.\/\.\.\/gzstate\/diff'/g, "from '../gzstate/diff.js'");
  out = out.replace(/from '\.\.\/\.\.\/\.\.\/gzstate\/gzstateWriter'/g, "from '../gzstate/gzstateWriter.js'");
  out = out.replace(/from '\.\.\/\.\.\/\.\.\/gzstate\/crc32'/g, "from '../gzstate/crc32.js'");
  out = out.replace(/from '\.\.\/\.\.\/\.\.\/gzstate\/normalizeCompare'/g, "from '../gzstate/normalizeCompare.js'");
  out = out.replace(/from '\.\.\/\.\.\/gzstate\//g, "from '../gzstate/");
  out = out.replace(/from '\.\.\/gzstate\//g, "from '../gzstate/");
  out = out.replace(/from '\.\/gzstate\//g, "from '../gzstate/");
  out = out.replace(/from '\.\.\/\.\.\/\.\.\/gzstate\/gzstateReader\.ts'/g, "from '../gzstate/gzstateReader.js'");
  out = out.replace(/from '\.\/export\/exportWadLabToGzstate\.ts'/g, "from './exportToGzstate.js'");
  out = out.replace(/from '\.\/export\/buildAssetSections\.ts'/g, "from './buildAssetSections.js'");
  out = out.replace(/from '\.\/export\/buildLumpCatalog\.ts'/g, "from './buildLumpCatalog.js'");
  out = out.replace(/from '\.\/export\/buildMapSections\.ts'/g, "from './buildMapSections.js'");
  out = out.replace(/from '\.\/compare\/runFullParity\.ts'/g, "from '../parity/runFullParity.js'");
  out = out.replace(/from '@\/wad\/parser\/loadWadFromArrayBuffer\.ts'/g, "from '../parser/loadWad.js'");
  out = out.replace(/export function exportWadLabToGzstate/g, 'export function exportToGzstate');
  out = out.replace(/exportWadLabToGzstate/g, 'exportToGzstate');
  out = out.replace(/WADLAB/g, 'DOOM-WAD-CORE');
  return out;
}

if (!fs.existsSync(LAB)) {
  console.error(`doom-wad-lab not found at ${LAB}`);
  process.exit(1);
}

for (const name of INTERFACE_FILES) {
  COPY_MAP.push([`src/wad/interfaces/${name}`, `src/types/${name}`]);
}

for (const [srcRel, destRel] of COPY_MAP) {
  const src = path.join(LAB, srcRel);
  const dest = path.join(ROOT, destRel);
  if (!fs.existsSync(src)) {
    console.warn(`skip missing: ${srcRel}`);
    continue;
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const raw = fs.readFileSync(src, 'utf8');
  fs.writeFileSync(dest, transformSource(raw));
  console.log(`synced ${destRel}`);
}

// Copy test fixtures if present
const fixtures = [
  ['public/wads/DOOM.WAD', 'test/fixtures/DOOM.WAD'],
  ['public/wads/DOOM2.WAD', 'test/fixtures/DOOM2.WAD'],
  ['artifacts/gzrender-v2/gzdoom/E1M1.gzstate', 'test/fixtures/E1M1.gzstate'],
  ['artifacts/gzrender-v2/gzdoom/MAP01.gzstate', 'test/fixtures/MAP01.gzstate'],
];
for (const [srcRel, destRel] of fixtures) {
  const src = path.join(LAB, srcRel);
  const dest = path.join(ROOT, destRel);
  if (fs.existsSync(src)) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
    console.log(`fixture ${destRel}`);
  }
}

console.log('sync complete');
