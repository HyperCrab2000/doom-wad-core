# doom-wad-core — testing reference

**Last updated:** 2026-06-17

`@hypercrab2000/doom-wad-core` — WAD parse, PLAYPAL rasterization, GZSTATE export. Cross-repo guide: [../../docs/TESTING.md](../../docs/TESTING.md).

## Commands

```bash
npm install
npm test              # vitest run (all tests)
npm run test:watch    # vitest watch mode
npm run build         # tsc → dist/
```

## Vitest configuration

[`vitest.config.ts`](../vitest.config.ts):

| Setting | Value |
|---------|-------|
| `pool` | `forks` |
| `maxWorkers` | `cpus - 1` |
| `fileParallelism` | `true` |
| `environment` | `node` |

Smaller test surface than doom-wad-lab; fork pool is sufficient.

## Test layout

```text
test/
  fixtures/           # GZDoom gzstate bytes (E1M1, MAP01, …)
  *.test.ts           # Integration parity vs fixtures
src/
  **/*.test.ts        # Unit tests co-located with modules
```

## What is tested

| Area | Tests |
|------|-------|
| WAD directory parse | `loadWadFromArrayBuffer`, lump hash |
| Map lump decode | vertices, linedefs, nodes, … |
| PLAYPAL raster | patches, flats, composed textures |
| GZSTATE export | `exportToGzstate` section layout |
| Full parity | `assertFullParity` vs GZDoom fixtures |
| WAD merge | `mergeWads`, `loadWadStackFromArrayBuffers` |
| Round-trip encode | `encodeWadToArrayBuffer`, `verifyWadRoundTrip` |

## Fixture regeneration

When `gzdoom-project` exporter or Node adapter changes:

```bash
# From doom-wad-lab (has dump scripts)
cd ../doom-wad-lab
tools/gzrender-v2/dump-gzdoom-state.sh public/wads/DOOM.WAD E1M1
tools/gzrender-v2/dump-gzdoom-state.sh public/wads/DOOM2.WAD MAP01

# Copy into doom-wad-core/test/fixtures/ as needed
```

Full 68-map corpus lives in **doom-wad-lab** (`artifacts/gzrender-v2/corpus/`), exercised by `npm run test:corpus` there — not duplicated in this package’s default `npm test`.

## Sync from doom-wad-lab

Parser sources are periodically synced:

```bash
npm run sync    # copy from ../doom-wad-lab
npm test
npm run build
```

Run tests after every sync.

## CI expectation

Before publish or merging parser changes:

```bash
npm run build && npm test
cd ../doom-wad-lab && npm run test:corpus   # full 68-map gate
```

## Related

| Repo | Role |
|------|------|
| [doom-wad-lab](../doom-wad-lab) | Browser app, corpus runner, frame parity |
| [gzdoom-project](../gzdoom-project) | `-dumpgzstate` ground truth |
| [doom-gzengine-core](../doom-gzengine-core) | GZTICK engine (separate test suite) |
