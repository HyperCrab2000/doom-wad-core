import type { Wad } from '../types/Wad.js';

import { loadWadFromArrayBuffer } from './loadWad.js';

/**
 * Merge PWAD/PK3-derived WADs onto an IWAD the way GZDoom `-file` appends archives:
 * lump directory grows in order; named lump lookups use last definition wins.
 */
export function mergeWads(iwad: Wad, ...patches: Wad[]): Wad {
  if (patches.length === 0) return iwad;

  let merged: Wad = iwad;

  for (const patch of patches) {
    merged = {
      ...merged,
      lumpInfo: [...merged.lumpInfo, ...patch.lumpInfo],
      lumpHash: { ...merged.lumpHash, ...patch.lumpHash },
      textures: { ...merged.textures, ...patch.textures },
      sprites: { ...merged.sprites, ...patch.sprites },
      flats: { ...merged.flats, ...patch.flats },
      maps: { ...merged.maps, ...patch.maps },
      animatedFlats: { ...merged.animatedFlats, ...patch.animatedFlats },
      animatedTextures: { ...merged.animatedTextures, ...patch.animatedTextures },
    };

    if (patch.playpal?.length) merged.playpal = patch.playpal;
    if (patch.colormap) merged.colormap = patch.colormap;
    if (patch.enddoom) merged.enddoom = patch.enddoom;
    if (patch.pnames?.length) merged.pnames = patch.pnames;
    if (patch.genmidi) merged.genmidi = patch.genmidi;
    if (patch.dmxgus) merged.dmxgus = patch.dmxgus;
    if (patch.demo1) merged.demo1 = patch.demo1;
    if (patch.demo2) merged.demo2 = patch.demo2;
    if (patch.demo3) merged.demo3 = patch.demo3;
  }

  return merged;
}

/** Load IWAD + patch WADs in GZDoom `-file` order (first buffer must be IWAD). */
export function loadWadStackFromArrayBuffers(buffers: ArrayBuffer[]): Wad {
  if (buffers.length === 0) {
    throw new Error('loadWadStackFromArrayBuffers: empty stack');
  }
  let wad = loadWadFromArrayBuffer(buffers[0]!);
  for (let i = 1; i < buffers.length; i++) {
    wad = mergeWads(wad, loadWadFromArrayBuffer(buffers[i]!));
  }
  return wad;
}
