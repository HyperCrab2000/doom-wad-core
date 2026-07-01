import { crc32 } from '../gzstate/crc32.js';
import type { Wad } from '../types/Wad.js';
import type { WadMap } from '../types/WadMap.js';

const WAD_LUMP_ENTRY_SIZE = 16;

export interface WadLumpDirectoryEntry {
  name: string;
  filepos: number;
  size: number;
}

export interface LumpFileParityMismatch {
  index: number;
  name: string;
  expectedCrc: number;
  actualCrc: number;
  expectedSize: number;
  actualSize: number;
}

export interface LumpFileParityResult {
  identical: boolean;
  mismatches: LumpFileParityMismatch[];
}

export interface LumpCatalogParityMismatch {
  index: number;
  name: string;
  reason: 'name' | 'size' | 'bytes';
}

export interface LumpCatalogParityResult {
  identical: boolean;
  mismatches: LumpCatalogParityMismatch[];
}

export interface MapFieldParityMismatch {
  field: string;
  message: string;
}

export interface MapDataParityResult {
  identical: boolean;
  mismatches: MapFieldParityMismatch[];
}

/** Read the WAD directory from raw file bytes (independent of the parser). */
export function readWadLumpDirectory(arrayBuffer: ArrayBuffer): WadLumpDirectoryEntry[] {
  const view = new DataView(arrayBuffer);
  if (arrayBuffer.byteLength < 12) {
    throw new Error('WAD file too small for header');
  }
  const numLumps = view.getUint32(4, true);
  const directoryOffset = view.getUint32(8, true);
  const entries: WadLumpDirectoryEntry[] = [];
  let offset = directoryOffset;

  for (let i = 0; i < numLumps; i++) {
    if (offset + WAD_LUMP_ENTRY_SIZE > arrayBuffer.byteLength) {
      throw new Error(`WAD directory entry ${i} extends past file end`);
    }
    const filepos = view.getUint32(offset, true);
    offset += 4;
    const size = view.getUint32(offset, true);
    offset += 4;
    const nameBytes = new Uint8Array(arrayBuffer, offset, 8);
    offset += 8;
    let name = '';
    for (let j = 0; j < 8; j++) {
      const code = nameBytes[j]!;
      if (code === 0) break;
      name += String.fromCharCode(code);
    }
    entries.push({ name: name.toUpperCase(), filepos, size });
  }

  return entries;
}

/** Tier 1 — every parsed lump payload must match its WAD file slice byte-for-byte. */
export function runLumpFileParity(arrayBuffer: ArrayBuffer, wad: Wad): LumpFileParityResult {
  const directory = readWadLumpDirectory(arrayBuffer);
  const mismatches: LumpFileParityMismatch[] = [];

  if (directory.length !== wad.lumpInfo.length) {
    mismatches.push({
      index: -1,
      name: '(directory)',
      expectedCrc: directory.length,
      actualCrc: wad.lumpInfo.length,
      expectedSize: directory.length,
      actualSize: wad.lumpInfo.length,
    });
    return { identical: false, mismatches };
  }

  for (let i = 0; i < directory.length; i++) {
    const entry = directory[i]!;
    const lump = wad.lumpInfo[i]!;
    const lumpName = String(lump.name).toUpperCase();

    if (entry.name !== lumpName) {
      mismatches.push({
        index: i,
        name: `${entry.name}≠${lumpName}`,
        expectedCrc: 0,
        actualCrc: 0,
        expectedSize: entry.size,
        actualSize: lump.data.byteLength,
      });
      continue;
    }

    if (entry.size !== lump.data.byteLength) {
      mismatches.push({
        index: i,
        name: lumpName,
        expectedCrc: 0,
        actualCrc: 0,
        expectedSize: entry.size,
        actualSize: lump.data.byteLength,
      });
      continue;
    }

    const fileBytes = new Uint8Array(arrayBuffer, entry.filepos, entry.size);
    const lumpBytes = new Uint8Array(lump.data);
    const expectedCrc = crc32(fileBytes);
    const actualCrc = crc32(lumpBytes);

    if (expectedCrc !== actualCrc) {
      mismatches.push({
        index: i,
        name: lumpName,
        expectedCrc,
        actualCrc,
        expectedSize: entry.size,
        actualSize: lump.data.byteLength,
      });
    }
  }

  return { identical: mismatches.length === 0, mismatches };
}

export function assertLumpFileParity(arrayBuffer: ArrayBuffer, wad: Wad): void {
  const result = runLumpFileParity(arrayBuffer, wad);
  if (result.identical) return;
  const sample = result.mismatches
    .slice(0, 8)
    .map((m) =>
      m.index < 0
        ? `directory length ${m.expectedSize} vs ${m.actualSize}`
        : `${m.name}@${m.index} crc ${m.expectedCrc.toString(16)} vs ${m.actualCrc.toString(16)} size ${m.expectedSize} vs ${m.actualSize}`,
    )
    .join('\n');
  throw new Error(`WAD lump file parity failed (${result.mismatches.length} mismatches):\n${sample}`);
}

/** Compare two parsed WADs lump-by-lump (directory order, full byte identity). */
export function runLumpCatalogParity(left: Wad, right: Wad): LumpCatalogParityResult {
  const mismatches: LumpCatalogParityMismatch[] = [];
  const max = Math.max(left.lumpInfo.length, right.lumpInfo.length);

  for (let i = 0; i < max; i++) {
    const a = left.lumpInfo[i];
    const b = right.lumpInfo[i];
    if (!a || !b) {
      mismatches.push({ index: i, name: a ? String(a.name) : b ? String(b.name) : '?', reason: 'name' });
      continue;
    }
    const nameA = String(a.name);
    const nameB = String(b.name);
    if (nameA !== nameB) {
      mismatches.push({ index: i, name: `${nameA}≠${nameB}`, reason: 'name' });
      continue;
    }
    if (a.data.byteLength !== b.data.byteLength) {
      mismatches.push({ index: i, name: nameA, reason: 'size' });
      continue;
    }
    const crcA = crc32(new Uint8Array(a.data));
    const crcB = crc32(new Uint8Array(b.data));
    if (crcA !== crcB) {
      mismatches.push({ index: i, name: nameA, reason: 'bytes' });
    }
  }

  return { identical: mismatches.length === 0, mismatches };
}

export function assertLumpCatalogParity(left: Wad, right: Wad): void {
  const result = runLumpCatalogParity(left, right);
  if (result.identical) return;
  const sample = result.mismatches
    .slice(0, 8)
    .map((m) => `${m.name}@${m.index}: ${m.reason}`)
    .join('\n');
  throw new Error(`WAD lump catalog parity failed (${result.mismatches.length} mismatches):\n${sample}`);
}

function deepEqual(left: unknown, right: unknown): boolean {
  if (Object.is(left, right)) return true;
  if (left === undefined || right === undefined) return left === right;
  if (typeof left !== typeof right) return false;

  if (Array.isArray(left) && Array.isArray(right)) {
    if (left.length !== right.length) return false;
    return left.every((value, index) => deepEqual(value, right[index]));
  }

  if (left instanceof Uint8Array && right instanceof Uint8Array) {
    return bytesEqual(left, right);
  }
  if (left instanceof ArrayBuffer && right instanceof ArrayBuffer) {
    return bytesEqual(left, right);
  }

  if (left && right && typeof left === 'object' && typeof right === 'object') {
    const leftKeys = Object.keys(left as Record<string, unknown>).sort();
    const rightKeys = Object.keys(right as Record<string, unknown>).sort();
    if (leftKeys.length !== rightKeys.length) return false;
    return leftKeys.every(
      (key, index) => key === rightKeys[index] && deepEqual(
        (left as Record<string, unknown>)[key],
        (right as Record<string, unknown>)[key],
      ),
    );
  }

  return false;
}

function bytesEqual(a: ArrayBuffer | Uint8Array | undefined, b: ArrayBuffer | Uint8Array | undefined): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  const ua = a instanceof Uint8Array ? a : new Uint8Array(a);
  const ub = b instanceof Uint8Array ? b : new Uint8Array(b);
  if (ua.byteLength !== ub.byteLength) return false;
  return crc32(ua) === crc32(ub);
}

function normalizeSectorForParity(sector: Record<string, unknown>): Record<string, unknown> {
  return {
    floorheight: sector.floorheight,
    ceilingheight: sector.ceilingheight,
    floorpic: sector.floorpic,
    ceilingpic: sector.ceilingpic,
    lightlevel: sector.lightlevel,
    type: Number(sector.type) & 0xffff,
    tag: sector.tag,
  };
}

function normalizeRecordArray(items: unknown[] | undefined, normalize: (item: Record<string, unknown>) => Record<string, unknown>): unknown[] | undefined {
  return items?.map((item) => normalize(item as Record<string, unknown>));
}

function pushCountMismatch(
  out: MapFieldParityMismatch[],
  field: string,
  left: unknown[] | undefined,
  right: unknown[] | undefined,
): void {
  const leftLen = left?.length ?? 0;
  const rightLen = right?.length ?? 0;
  if (leftLen !== rightLen) {
    out.push({ field, message: `count ${leftLen} vs ${rightLen}` });
  }
}

/** Tier 3 — direct WAD map parse vs a derived map (e.g. GZSTATE roundtrip). */
export function runMapDataParity(direct: WadMap, derived: WadMap): MapDataParityResult {
  const mismatches: MapFieldParityMismatch[] = [];

  const geometryFields = [
    'THINGS',
    'VERTEXES',
    'LINEDEFS',
    'SIDEDEFS',
    'SECTORS',
    'SEGS',
    'SSECTORS',
    'NODES',
  ] as const;

  for (const field of geometryFields) {
    const leftRaw = direct[field] as unknown[] | undefined;
    const rightRaw = derived[field] as unknown[] | undefined;
    const left = field === 'SECTORS' ? normalizeRecordArray(leftRaw, normalizeSectorForParity) : leftRaw;
    const right = field === 'SECTORS' ? normalizeRecordArray(rightRaw, normalizeSectorForParity) : rightRaw;
    pushCountMismatch(mismatches, field, left, right);
    if (!left || !right || left.length !== right.length) continue;
    for (let i = 0; i < left.length; i++) {
      if (!deepEqual(left[i], right[i])) {
        mismatches.push({ field: `${field}[${i}]`, message: 'field mismatch' });
        if (mismatches.length >= 32) return { identical: false, mismatches };
      }
    }
  }

  const directReject = direct.REJECT as ArrayBuffer | Uint8Array | undefined;
  const derivedReject = derived.REJECT as ArrayBuffer | Uint8Array | undefined;
  if (directReject && !derivedReject) {
    mismatches.push({ field: 'REJECT', message: 'missing on derived map' });
  } else if (directReject && derivedReject && !bytesEqual(directReject, derivedReject)) {
    mismatches.push({ field: 'REJECT', message: 'byte mismatch' });
  }

  const directBlockmapRaw = direct.BLOCKMAP_RAW as ArrayBuffer | Uint8Array | undefined;
  const derivedBlockmapRaw = derived.BLOCKMAP_RAW as ArrayBuffer | Uint8Array | undefined;
  if (directBlockmapRaw && !derivedBlockmapRaw) {
    mismatches.push({ field: 'BLOCKMAP_RAW', message: 'missing on derived map' });
  } else if (directBlockmapRaw && derivedBlockmapRaw && !bytesEqual(directBlockmapRaw, derivedBlockmapRaw)) {
    mismatches.push({ field: 'BLOCKMAP_RAW', message: 'byte mismatch' });
  }

  const directBlockmap = direct.BLOCKMAP;
  const derivedBlockmap = derived.BLOCKMAP;
  if (directBlockmap && !derivedBlockmap) {
    mismatches.push({ field: 'BLOCKMAP', message: 'missing on derived map' });
  } else if (directBlockmap && derivedBlockmap && !deepEqual(directBlockmap, derivedBlockmap)) {
    mismatches.push({ field: 'BLOCKMAP', message: 'structure mismatch' });
  }

  return { identical: mismatches.length === 0, mismatches };
}

export function assertMapDataParity(direct: WadMap, derived: WadMap, mapName = 'map'): void {
  const result = runMapDataParity(direct, derived);
  if (result.identical) return;
  const sample = result.mismatches
    .slice(0, 12)
    .map((m) => `${m.field}: ${m.message}`)
    .join('\n');
  throw new Error(`Map data parity failed for ${mapName} (${result.mismatches.length} mismatches):\n${sample}`);
}

export function formatMapDataParity(result: MapDataParityResult): string {
  if (result.identical) return 'Map data parity: identical';
  return result.mismatches.map((m) => `${m.field}: ${m.message}`).join('\n');
}
