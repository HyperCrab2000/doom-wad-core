import { Patch } from '../types/Patch.js';

export interface Texture {
  texName: string;
  texWidth: number;
  texHeight: number;
  patches: Array<Patch>;
}
