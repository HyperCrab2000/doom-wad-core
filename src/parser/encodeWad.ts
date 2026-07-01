import { crc32 } from '../gzstate/crc32.js';
import type { Wad } from '../types/Wad.js';

const WAD_LUMP_ENTRY_SIZE = 16;

/** Rebuild a valid IWAD/PWAD byte stream from parsed lump directory order. */
export function encodeWadToArrayBuffer(wad: Wad): ArrayBuffer {
  const lumps = wad.lumpInfo;
  const numLumps = lumps.length;
  const headerSize = 12;
  const directorySize = numLumps * WAD_LUMP_ENTRY_SIZE;

  let dataOffset = headerSize;
  const lumpOffsets: number[] = [];
  const lumpSizes: number[] = [];

  for (const lump of lumps) {
    lumpOffsets.push(dataOffset);
    const size = lump.data.byteLength;
    lumpSizes.push(size);
    dataOffset += size;
  }

  const totalSize = dataOffset + directorySize;
  const out = new Uint8Array(totalSize);
  const view = new DataView(out.buffer);

  const magic = wad.indentification.padEnd(4, ' ').slice(0, 4);
  for (let i = 0; i < 4; i++) out[i] = magic.charCodeAt(i)!;
  view.setUint32(4, numLumps, true);
  view.setUint32(8, dataOffset, true);

  for (let i = 0; i < numLumps; i++) {
    const lump = lumps[i]!;
    out.set(new Uint8Array(lump.data), lumpOffsets[i]!);
  }

  let dirOffset = dataOffset;
  for (let i = 0; i < numLumps; i++) {
    view.setUint32(dirOffset, lumpOffsets[i]!, true);
    dirOffset += 4;
    view.setUint32(dirOffset, lumpSizes[i]!, true);
    dirOffset += 4;
    const name = String(lumps[i]!.name).toUpperCase();
    for (let j = 0; j < 8; j++) {
      out[dirOffset + j] = j < name.length ? name.charCodeAt(j)! : 0;
    }
    dirOffset += 8;
  }

  return out.buffer;
}

/** Round-trip check: encode then parse should preserve lump names, sizes, and payload CRCs. */
export function verifyWadRoundTrip(original: Wad, roundTripped: Wad): boolean {
  if (original.lumpInfo.length !== roundTripped.lumpInfo.length) return false;
  for (let i = 0; i < original.lumpInfo.length; i++) {
    const a = original.lumpInfo[i]!;
    const b = roundTripped.lumpInfo[i]!;
    if (String(a.name) !== String(b.name)) return false;
    if (a.data.byteLength !== b.data.byteLength) return false;
    const crcA = crc32(new Uint8Array(a.data));
    const crcB = crc32(new Uint8Array(b.data));
    if (crcA !== crcB) return false;
  }
  return true;
}
