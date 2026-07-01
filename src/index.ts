/** @hypercrab2000/doom-wad-core — vanilla Doom WAD parsing and GZDoom-parity asset export. */

export { ByteReader } from './byte/ByteReader.js';
export { loadWadFromArrayBuffer } from './parser/loadWad.js';
export { mergeWads, loadWadStackFromArrayBuffers } from './parser/mergeWads.js';
export { encodeWadToArrayBuffer, verifyWadRoundTrip } from './parser/encodeWad.js';
export { parseBlockmapFromArrayBuffer } from './parser/parseBlockmap.js';
export {
  parseClassicThingFlags,
  parseExtendedThingFlags,
  type ParsedThingFlags,
} from './parser/thingFlags.js';

export type { Wad } from './types/Wad.js';
export type { WadMap } from './types/WadMap.js';
export type { Lump, LumpName } from './types/Lump.js';
export type { Texture } from './types/Texture.js';
export type { Patch } from './types/Patch.js';
export type { Sector } from './types/Sector.js';
export type { LineDef } from './types/LineDef.js';
export type { SideDef } from './types/SideDef.js';
export type { Thing } from './types/Thing.js';
export type { Vertex } from './types/Vertex.js';
export type { Node } from './types/Node.js';
export type { Segment } from './types/Segment.js';
export type { SSector } from './types/SSector.js';
export type { BlockMap } from './types/BlockMap.js';
export type { ColourPalette } from './types/ColourPalette.js';

export {
  animatedFlatMap,
  animatedTextureMap,
  flatSize,
  skyFlats,
  skyTextures,
} from './constants/wadInfo.js';

export { categorizeWadLumpName, type WadLumpCategory } from './catalog/categorizeLump.js';
export { collectCategoryNames, collectMarkerRangeNames } from './catalog/collectLumpNames.js';
export { discoverMapNames, STOCK_IWAD_MAP_COUNTS } from './catalog/discoverMapNames.js';

export {
  lumpCategoryToCode,
  encodeClassicThingFlags,
  encodeClassicLineFlags,
  nodeChildToGzstate,
} from './formats/encodeDoomFormats.js';

export { rasterizePatch, type RasterImage } from './raster/rasterizePatch.js';
export { rasterizeFlat } from './raster/rasterizeFlat.js';
export { rasterizeTexture } from './raster/rasterizeTexture.js';

export { exportToGzstate } from './export/exportToGzstate.js';
export { buildLumpCatalog } from './export/buildLumpCatalog.js';
export {
  buildFlatRasterDigests,
  buildPatchRasterDigests,
  buildSpriteRasterDigests,
  buildTextureRasterDigests,
  RASTER_KIND,
} from './export/buildRasterDigests.js';

export { runFullParity, assertFullParity } from './parity/runFullParity.js';
export type { FullParityResult, ParitySectionResult } from './parity/runFullParity.js';
export {
  assertLumpCatalogParity,
  assertLumpFileParity,
  assertMapDataParity,
  formatMapDataParity,
  readWadLumpDirectory,
  runLumpCatalogParity,
  runLumpFileParity,
  runMapDataParity,
} from './parity/wadDataParity.js';
export type {
  LumpCatalogParityMismatch,
  LumpCatalogParityResult,
  LumpFileParityMismatch,
  LumpFileParityResult,
  MapDataParityResult,
  MapFieldParityMismatch,
  WadLumpDirectoryEntry,
} from './parity/wadDataParity.js';

export { GZSTATE_MAGIC, GZSTATE_VERSION, GZSTATE_SECTION, GZSTATE_NO_SIDE } from './gzstate/constants';
export { readGzstate, readGzstateFile } from './gzstate/gzstateReader.js';
export { writeGzstate, internString } from './gzstate/gzstateWriter.js';
export { diffGzstate, formatGzstateDiff } from './gzstate/diff.js';
export type { GzstateDocument, GzstateRasterDigest } from './gzstate/types.js';
