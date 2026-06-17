import { describe, expect, it } from 'vitest';

import { discoverMapNames } from '../src/catalog/discoverMapNames.js';
import type { Wad } from '../types/Wad.js';

describe('discoverMapNames', () => {
  it('finds stock map names from maps record', () => {
    const wad = {
      maps: { E1M1: {}, E1M2: {}, MAP01: {} },
      lumpInfo: [],
    } as unknown as Wad;
    expect(discoverMapNames(wad)).toEqual(['E1M1', 'E1M2', 'MAP01']);
  });
});
