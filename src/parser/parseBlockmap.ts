import { ByteReader } from '../byte/ByteReader.js';
import type { BlockMap } from '../types/BlockMap.js';

/** Parse a raw BLOCKMAP lump into GZDoom/WAD Lab blockmap structures. */
export function parseBlockmapFromArrayBuffer(data: ArrayBuffer): BlockMap {
  const lumpDataReader = new ByteReader(data);
  const blockMap: BlockMap = {
    header: {
      x: lumpDataReader.readInt16(),
      y: lumpDataReader.readInt16(),
      columns: lumpDataReader.readInt16(),
      rows: lumpDataReader.readInt16(),
    },
    blocks: [],
  };

  const numBlocks = blockMap.header.columns * blockMap.header.rows;
  const blockIndexes: number[] = [];
  for (let i = 0; i < numBlocks; i++) {
    blockIndexes.push(lumpDataReader.readUint16());
  }

  for (let i = 0; i < blockIndexes.length; i++) {
    lumpDataReader.setIndex(blockIndexes[i]! * 2 + 2);
    const block: number[] = [];
    let lineIndex: number;
    while ((lineIndex = lumpDataReader.readUint16()) !== 0xffff) {
      block.push(lineIndex);
    }
    blockMap.blocks.push(block);
  }

  return blockMap;
}
