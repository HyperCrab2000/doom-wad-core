import { Thing } from '../types/Thing.js';
import { Vertex } from '../types/Vertex.js';
import { SideDef } from '../types/SideDef.js';
import { LineDef } from '../types/LineDef.js';
import { Sector } from '../types/Sector.js';

export interface WadMap {
  THINGS: Array<Thing>;
  VERTEXES: Array<Vertex>;
  LINEDEFS: Array<LineDef>;
  SIDEDEFS: Array<SideDef>;
  SECTORS: Array<Sector>;
  [key: string]: any;
}
