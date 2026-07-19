# SPEC.md — mapgenerator-wfc

A single consolidated specification of every rule, invariant, and design decision this
project currently embodies, ordered topologically (foundations first). Each item states
the rule, cites **where** it lives (`file:symbol`), and notes **why** it matters / what
breaks if violated. Items are marked **[HARD]** (invariant — do not violate) or
**[SOFT]** (default — change only with a measured reason and, where noted, user sign-off).

> Grounding note: this document is derived directly from the source read on 2026-07-19.
> Where the prose docs (`docs/architecture.md`, `CLAUDE.md`) disagree with the code, the
> code is treated as authoritative and the discrepancy is flagged inline (see
> "Known doc drift" call-outs). See the final section for the anti-repetition placeholder.

---

## 1. Purpose & global constraints

**What it is.** A browser-only Wave Function Collapse (WFC) playground: constrained tile
collapse over a grid, biased by a procedurally generated heightmap, rendered to a canvas.
Teaching-friendly sandbox; determinism and readable source are the core values.
(`docs/architecture.md` §Project intent; `CLAUDE.md` header.)

- **[HARD] Browser-only, no build step, no runtime dependencies.** Pure ESM loaded via
  `<script type="module">`. The demo runs by opening `src/index.html` directly — no dev
  server, no bundler, no transpile. The only dependency is `mocha` (devDependency, tests
  only). Adding a bundler/transpile/runtime dep requires explicit user sign-off.
  Where: `package.json` (only `mocha` in `devDependencies`, `"test": "mocha"`);
  `src/index.html` (module script tags). Why: the project's identity and its GitHub Pages
  deploy both assume the source tree runs as-is.
- **[HARD] Separation of concerns.** UI, DOM, canvas, and event wiring live only in
  `src/main.js`. Pure logic (RNG, tile expansion, adjacency, height model, propagation,
  heightmap) lives in `src/*.mjs` modules with **no DOM access**. Where: `src/main.js`
  vs `src/*.mjs`. Why: modules must be import-testable under Mocha (Node, no DOM) and the
  determinism tests depend on that purity.
- **[HARD] `src/legacy/` is archived reference only.** Never import from it, never "sync"
  changes into it. New logic ships as ESM in `src/*.mjs`. Where: `src/legacy/`.
- **[SOFT] Fast iteration over architecture.** Smallest visible change + a deterministic
  test. Defer abstraction until two concrete duplication points exist. Prefer plain loops
  and explicit data shapes over clever abstractions. (`CLAUDE.md` Ideals.)

---

## 2. Determinism (the RNG foundation)

- **[HARD] All stochasticity flows through `Random.Next()`; never `Math.random()` in
  `src/`** (UI rendering aside). Where: `src/random.mjs` — `class Random` wraps a
  MurmurHash3-seeded state and `Next()` returns a float in `[0, 1)`. Why: same seed must
  always yield the same map. `random.spec.mjs`, `determinism.integration.spec.js`, and
  `snapshot.spec.js` enforce this; don't "fix" them unless the algorithmic change is
  deliberate and documented.
- **The complete list of RNG draws in core logic** (order matters for reproducibility):
  1. Heightmap base-noise fill, one `Next()` per base-grid cell (`heightmap.mjs`).
  2. Heightmap per-map exaggeration exponent, one `Next()` (`heightmap.mjs`).
  3. Per-`Pick` temperature jitter, one `Next()` (`wavemap.mjs` `Pick`).
  4. Per-`Pick` inverse-CDF tile selection, one `Next()` (`wavemap.mjs` `WeightedRandom`).
  Where: `docs/architecture.md` §Determinism. Why: reordering or adding draws shifts every
  seed's output.
- **[HARD] Seed construction.** `new Random(seed)` seeds MurmurHash3 with the seed string,
  then primes four 32-bit state words (`a,b,c,d`). Where: `src/random.mjs` constructor.
  Changing the RNG algorithm is a "stop and ask" item (invalidates every fixture).
- **Determinism is drawing-order-independent** — only state draws matter, not render order.
  (`docs/architecture.md` §Determinism.)

---

## 3. Tile data model

- **[HARD] Tiles are 5×5 character grids.** Changing tile dimensions is a versioned
  breaking change. Where: every tile literal in `src/tiles.mjs`; the dedupe key and edge
  extraction assume 5×5. `tiles.expansion.spec.js` asserts `image.length === 5` and each
  row length 5. Why: the serialized dedupe key and edge extraction both hard-assume the
  shape.
- **Tile shape.** `{ id, image[x][y], probability, constraint? }`. `id` is assigned after
  expansion. `constraint` may carry `{ height?, forbid? }`. Where:
  `docs/architecture.md` §Data structures; `src/tiles.mjs`; `src/generation.mjs`.
  - **Historical note / doc drift:** `docs/architecture.md` lists `minHeight`/`maxHeight`
    on the tile. The **current** height model uses a single `constraint.height` *peak*
    instead (see §6). No active code reads `minHeight`/`maxHeight`.
- **[HARD] `image` is column-major: `image[x][y]`** — index `x` = column (horizontal),
  `y` = row (vertical). A collapsed cell's tile is drawn by iterating `image[ix][iy]`.
  Where: `docs/architecture.md` §Data structures; `src/main.js` `DrawTile`;
  `src/generation.mjs` `getEdge`. Why: getting this backwards mis-orients every edge and
  every rotation. This is the single most error-prone shape in the codebase.
- **`fromRows(rows)` authoring helper.** Tile art is written as human-readable row-major
  text (`'LLLLL'` top-to-bottom) then transposed into the engine's column-major
  `image[x][y]`. Where: `src/tiles.mjs` `fromRows`. Why: keeps art readable and prevents
  row/column confusion when authoring new tiles.
- **Colors** map a single char → CSS color string, defined alongside each tile set. The
  active export is `HeightColors` (`_`,`~`,`.`,`#`,`-`,`*`, `default`). Where:
  `src/tiles.mjs` `HeightColors`, `LandColors`, `ChipColors`; `Colors = HeightColors`.
- **`WaveMap.wave[x][y]` is a `Map<tileId, probability>`.** A collapsed cell holds a single
  entry with value `1`. Where: `docs/architecture.md` §Data structures; `src/wavemap.mjs`.

---

## 4. Tile expansion (`GenerateTiles`)

Where: `src/generation.mjs` `GenerateTiles`. Covered by `tiles.expansion.spec.js`.

- **Rotation + flip → up to 8 variants per seed tile.** For each seed tile: emit the
  original plus 3 successive 90° rotations, then a horizontal flip of each of those 4 → up
  to 8 orientations. `Rotate` and `Flip` are local helpers operating on `image[x][y]`.
- **[HARD] Dedupe key: `t.image.map(row => row.join('')).join('|')`.** Variants already
  seen (by this serialized key) are dropped. Where: `GenerateTiles`. Why: the dedupe key
  assumes the 5×5 shape and defines the final tile count; changing it shifts ids and every
  seed's output. Listed as a "stop and ask" item.
- **Sequential `id` assigned last, by insertion order**, after dedupe. The function returns
  a `Map<id, tile>`. `tiles.expansion.spec.js` asserts `id === map key` and uniqueness of
  serialized keys.
- **Clones preserve `constraint` and `probability`** (defaulting `probability` to 1 when
  absent). Where: `Rotate`/`Flip` return objects copying `constraint` and probability.
  `wavemap.height-constraint.spec.js` ("preserves constraint … on rotation/flip clones")
  asserts `height` and `forbid` survive expansion.

---

## 5. Adjacency & chances (`GenerateChancesFromTiles`)

Where: `src/generation.mjs` `GenerateChancesFromTiles`. Covered by `chances.spec.js`.

- **[HARD] Global probability normalization across the expanded tile set.** All base
  probabilities are summed and each tile's `probability` is divided by that sum so they
  total 1 *before* any adjacency weights are computed. Where: the `sum`/reassign loop at
  the top of `GenerateChancesFromTiles`. Why: **adding/removing/reordering tiles in
  `tiles.mjs` shifts every existing seed's output.** Call this out in PRs and regenerate
  the snapshot intentionally. `chances.spec.js` asserts the total is ~1.
- **Chances shape:** `Map<tileId, { top, right, bottom, left }>`, each direction a
  `Map<otherTileId, weight>`. Where: `docs/architecture.md` §Data structures.
- **Edge-string matching rule.** For an ordered pair (tile A, dir) × (tile B): if
  `getEdge(A, dir) === getEdge(B, Opposites[dir])`, record `chance(A, dir, B) =
  B.probability` (the normalized probability of the neighbour). Non-matching edges record
  no entry. Where: the double loop + `getEdge`. `chances.spec.js` verifies a matching pair
  gets exactly the other tile's probability and non-matching pairs get no entry.
- **Edge extraction (column-major!).** `left = image[0].join('')` (x=0 column);
  `right = image[last].join('')` (x=last column); `top = image.map(col => col[0]).join('')`
  (y=0 row); `bottom = image.map(col => col[last]).join('')` (y=last row). Where:
  `getEdge` in `generation.mjs`. Why: mis-reading these swaps horizontal/vertical adjacency
  — the "vertical banding" class of bug. `wavemap.core-propagation.spec.js` characterizes
  correct orientation on both axes with hand-built tiles.
  - Note: `Directions = ['top','right','bottom','left']` and
    `Opposites = {top:bottom, right:left, bottom:top, left:right}`. Where: `src/constants.mjs`.
- **[HARD] `forbid` is a hard adjacency constraint.** If tile A and tile B carry the *same*
  `constraint.forbid` string, their chance is 0 in every direction (they may never be
  adjacent, even when edges match). Where: `forbidPair` guard in `GenerateChancesFromTiles`.
  Why: lets a tile exclude same-kind neighbours (e.g. the `corner` tile in `ChipTiles`).
  Covered by `chances.spec.js` and end-to-end by `forbid.integration.spec.js` (after
  fixing a marked tile, no 4-neighbour retains any positive probability for a same-key
  tile).

---

## 6. Height model (single-peak soft bias)

Where: `src/wavemap.mjs` `heightWeight`; `src/tiles.mjs` `TerrainHeights`, `tileHeight`.
Covered by `wavemap.heightWeight.spec.js`, `wavemap.height-constraint.spec.js`,
`wavemap.height-terrain.spec.js`, and the "all-heights" cases in
`wavemap.core-propagation.spec.js`.

- **Per-terrain peak heights.** `TerrainHeights = { '_':0, '~':0.1, '.':0.4, '#':0.6,
  '-':0.9, '*':1.2 }`. A cell whose height equals a tile's peak gives that tile full
  weight. Where: `src/tiles.mjs` `TerrainHeights` (exported).
- **Pixel-area-weighted tile height.** A tile's peak is the average of its terrains' peak
  heights over all 25 pixels, e.g. 5 water + 20 beach → `(5*0.1 + 20*0.4)/25 = 0.34`.
  Where: `src/tiles.mjs` `tileHeight`; stamped onto each boundary tile's
  `constraint.height` in `boundaryTiles`. Why: mixed/transition tiles land *between* the
  two solid peaks, so coastlines read as gradients.
- **[HARD-ish behavioural] `heightWeight(tile, height)` — single-peak, strictly monotonic,
  never zero.** For a tile with peak `p` and cell height `h`, with `dist = |h − p|`:

  ```
  weight = HEIGHT_FLOOR + (1 − HEIGHT_FLOOR) / (1 + (dist / HEIGHT_FALLOFF)^2)
  ```

  - `HEIGHT_FLOOR = 0.05` — the asymptote weight approaches but never reaches (so a tile
    is never fully excluded by height).
  - `HEIGHT_FALLOFF = 0.05` — the distance at which weight has dropped halfway to the floor.
  - Both exported from `src/wavemap.mjs`.
  - Properties (asserted by `wavemap.heightWeight.spec.js`): exactly `1` at the peak;
    strictly decreasing (no flat region) with distance; symmetric around the peak; always
    `> HEIGHT_FLOOR` and `<= 1`; a tile with **no** `constraint.height` is height-neutral
    (weight `1` everywhere).

  Why it matters: **adjacency is the only hard rule; height is a preference.** Because the
  weight never hits 0, the height filter can never lock a collapse by itself. The
  monotonic (no-plateau) shape guarantees the tile whose peak is *closer* to the cell
  height is always preferred — the fix for the earlier height-banding bug.
- **Where the weight is applied:** at `WaveMap` construction (init weighting, §7) and again
  in every `UpdateProbabilities` pass during propagation, multiplying each candidate's
  adjacency-derived chance by `heightWeight(tile, cellHeight)`. Where: `src/wavemap.mjs`
  constructor and `UpdateProbabilities`.

---

## 7. Wave collapse (`WaveMap`)

Where: `src/wavemap.mjs`. Covered by `wavemap.spec.mjs`, `wavemap.propagation.spec.js`,
`wavemap.pick.spec.js`, `wavemap.temperature.spec.js`, `wavemap.core-propagation.spec.js`.

- **Constructor / init weighting.** `new WaveMap(rows, cols, tiles, chances, heightmap,
  random)` builds `wave[x][y]` as a `Map` over all tile ids, each seeded with
  `heightWeight(tile, heightmap[x][y])`, then per-cell `Normalize`d. So every cell starts
  height-biased but with all adjacency-possible tiles present. `wavemap.spec.mjs` asserts
  every cell sums to ~1 (or ~0). Note constructor signature order is `(rows, cols, …)`.
- **`temperature` default `0.4`.** Instance field set in the constructor. Lower → greedier
  (favours the highest-weight, i.e. most height-appropriate, tile); higher → more random.
  Where: `src/wavemap.mjs` constructor (`this.temperature = 0.4`). `wavemap.temperature.spec.js`
  asserts the default is exactly `0.4`.
  - **Doc drift:** the `wavemap.temperature.spec.js` header comment and `wavemap.pick.spec.js`
    comment both say "defaults to 1"; the code and the passing assertion say `0.4`. Trust `0.4`.
- **`GetMostCertain()` — collapse heuristic.** Linear scan; returns the first cell with the
  smallest option count seen so far among cells with `size > 1` (collapsed cells with a
  single `1`-entry are skipped); returns `null` if none remain. Where: `GetMostCertain`.
  This is a lowest-entropy-by-count heuristic, not Shannon entropy, and has no randomized
  tie-break (both listed as open improvements in `docs/architecture.md`).
- **`Pick(x, y)` + `WeightedRandom` (softmax temperature).**
  1. Take the cell's candidate map.
  2. Effective temperature for this pick = `this.temperature * (0.9 + this.random.Next()*0.2)`.
  3. `WeightedRandom` filters out 0-probability candidates (throws if none remain), applies
     `p_adj = p^(1/T)`, renormalizes, and samples by inverse-CDF using one `random.Next()`.
  4. Collapse the cell to the chosen tile (`Map([[chosen, 1]])`) and
     `PropagateProbabilities`.
  Where: `Pick`, `WeightedRandom`. `wavemap.pick.spec.js` asserts the cell reduces to a
  single `1`-entry and neighbours change + stay normalized; `wavemap.temperature.spec.js`
  asserts a near-zero temperature collapses to the init argmax (the height-appropriate
  tile).

  > **Per-pick temperature jitter — exact current value:** in `Pick` the multiplier is
  > `(0.9 + this.random.Next() * 0.2)`, i.e. a jitter range of **[0.9, 1.1)** applied
  > multiplicatively to the base `temperature` (default 0.4 → effective ≈ [0.36, 0.44)).
  > **Doc drift:** `docs/architecture.md` §Weighted selection and `CLAUDE.md` soft rules
  > still describe the *old* additive jitter `0.8 + random.Next()*0.4` → `[0.8, 1.2]`. The
  > code no longer does that. Trust the code: `[0.9, 1.1)` multiplicative on `temperature`.
- **`Fix(x, y, tileId)`.** Bounds-checked; throws if `tileId` not in `chances`. Sets the
  cell to `Map([[tileId, 1]])` and propagates. Where: `Fix`. Used by tests and by
  `main.js`'s seeded center.
- **`PropagateProbabilities(x, y)` — bounded DFS, max depth 20.** Iterative stack seeded at
  `[x, y, 20]`; pops, skips when depth `<= 0`, and for each in-bounds 4-neighbour calls
  `UpdateProbabilities`; if that neighbour's map changed, pushes it with `depth − 1`. Where:
  `PropagateProbabilities` (`const max = 20`). **[SOFT]** Depth 20 is fixed; don't change
  without a measured reason (listed as "stop and ask" / open improvement).
- **`UpdateProbabilities(x, y)` — per-cell recompute.** Where: `UpdateProbabilities`.
  1. Skip already-collapsed cells (single `1`-entry) → returns `false`.
  2. Gather present 4-neighbours with the *opposite* direction each looks from.
  3. For each neighbour direction, aggregate candidate tiles allowed by that neighbour's
     `chances`, averaging each candidate's chance across the neighbour's possibilities
     (`totalChance / number`), then sum those per-direction averages across directions.
  4. **Keep only candidates present in ALL present neighbour directions** (logical AND:
     `tileChance.number >= mappedNeighbors.length`) and with positive chance.
  5. Multiply each surviving candidate by `heightWeight(tile, cellHeight)`; `Normalize`.
  6. Return whether the map changed (drives further propagation).
  Why the AND matters: it's the compatibility intersection that makes propagation
  constrain, not just reweight.
- **No backtracking / no restart.** Contradictions can transiently empty a cell's map and
  currently leak through; there is no restart. Where: `docs/architecture.md` §Propagation
  ("No backtracking"), listed as an open improvement. `tiles.no-lock.spec.js` is the guard
  that the *active* tileset doesn't lock in practice.
- **`DumpWaveInit(wm)` — debug-only console dump** of the tile catalog, heightmap, and
  per-cell argmax right after construction. No effect on state. Where: `DumpWaveInit`
  (exported, called from `main.js` only when debug is on — note: the current `main.js`
  `debug` object does not include a `dumpInit` key, so the call site is effectively dormant;
  see §9 doc drift).

---

## 8. Tileset design

Where: `src/tiles.mjs`.

- **Active tileset selection via a single trailing assignment.** `const Tiles =
  HeightTiles;` and `const Colors = HeightColors;` select what is exported/rendered. The
  file also retains `LandTiles`/`LandColors` and `ChipTiles`/`ChipColors`. **[SOFT]** Keep
  the inactive sets in the file; switch by reassigning, don't delete.
  - **Doc drift:** `CLAUDE.md` and `docs/architecture.md` say the active set is `ChipTiles`
    (`const Tiles = ChipTiles`). The **current code exports `HeightTiles`.** Trust the code.
- **`HeightTiles` — boundary-shape model.** Built by stamping `BOUNDARY_SHAPES` onto five
  ordered terrain pairs: `_|~`, `~|.`, `.|#`, `#|-`, `-|*` (low → high). Where:
  `HeightTiles = [...boundaryTiles(...)×5]`.
- **`BOUNDARY_SHAPES`** — readable 5×5 text blocks describing the transition between a lower
  terrain `L` and a higher terrain `H`, with roles `lo`, `hi`, `edge` (1px H accent along
  the top), `innercorner`, `corner`. Per-shape `probability` defaults: `edge` 1,
  `innercorner` 0.8, `corner` 0.9, solids 1. `GenerateTiles` rotates/flips each into its
  other orientations. Where: `BOUNDARY_SHAPES`, `boundaryTiles`. Why the corner/edge model
  exists: it closes every tile edge so collapse never dead-ends (see completeness/no-lock
  tests).
- **Adjacency completeness / no dead edges.** Every tile must have ≥1 compatible neighbour
  on every side. Where enforced: `tiles.completeness.spec.js` (no dead edges after
  expansion) and `tiles.no-lock.spec.js` (a full 2D collapse resolves every cell across 8
  seeds). Why: a dead edge is a latent lock; the corner model exists specifically to close
  seams the old seam-only set left open.

---

## 9. Debug tooling & UI seams (`main.js`)

Where: `src/main.js`, `src/index.html`, `src/heightmap.mjs` (diagonal),
`docs/superpowers/specs/2026-05-09-debug-readability-design.md`.

- **[SOFT] Debug is off by default in committed source.** `main.js` holds a `debug`
  settings object (replacing the old single `DEBUG` flag) with `master` as the global gate
  plus per-feature sub-toggles. Committed default: all `false`. Don't commit any of them
  `true`. Where: `const debug = { master, ids, probs, grid, heights, adjacency, hover,
  diagonalHeightmap }` at top of `main.js`.
  - **Doc drift:** the debug-readability spec/plan describe a `dumpInit` sub-toggle; the
    current `debug` object has **no `dumpInit`** (it has `diagonalHeightmap` instead). So
    `DumpWaveInit` is exported but not currently wired to a live toggle.
- **Per-feature toggles, wired from the page** (no source edits needed): `ids` (x,y + tile
  id), `probs` (top-candidate %), `grid` (cell border), `heights` (sidecar grayscale
  heightmap canvas), `adjacency` (lazy-rendered adjacency reference canvas, rendered once
  then cached via `adjacencyRendered`), `hover` (side info panel on mousemove),
  `diagonalHeightmap` (regenerates using the deterministic diagonal ramp). Where:
  `bindToggle`, `RenderAdjacencyCanvas`, `DrawHeightCanvas`, `RenderInfoPanel`,
  `DrawDebugOverlay`. Master gates all of them and shows/hides `#debugDiv`.
- **Render pipeline.** `Draw` renders the top ≤3 candidates per cell (sorted by
  probability, drawn with per-candidate opacity) then a single `DrawDebugOverlay` pass per
  cell (no 3× overdraw). `DrawTile` is pure (pixels only). Where: `Draw`, `DrawTile`,
  `DrawDebugOverlay`.
- **Temperature UI.** A numeric input (`#temperature`, default 0.4, min 0.05) feeds
  `context.temperature`; on change it validates `> 0` (else falls back to 1) and resets.
  `Set()` copies `context.temperature` onto the new `WaveMap`. Where: temperature input
  handler + `Set` in `main.js`; `#temperature` in `index.html`.
- **Deterministic diagonal heightmap** for eyeballing height response: `generateDiagonalHeightmap(w,h)`
  ramps `(x+y)/((w-1)+(h-1))` from 0 (top-left) to 1 (bottom-right), no RNG. Where:
  `src/heightmap.mjs` `generateDiagonalHeightmap`; asserted by `heightmap.spec.js`.
- **Collapse driving.** `main.js` fixes/picks the center cell first, then `Iterate` repeatedly
  calls `GetMostCertain` → `Pick`. `Reset` builds a fresh `Random` from the seed input and a
  fresh `WaveMap`. Where: `Reset`, `Set`, `Iterate`, `Loop`.
- **Known cleanup item:** `index.html` still loads `tiles.mjs` via a redundant
  `<script type="module" src="tiles.mjs">` even though `main.js` imports it. Listed in
  `docs/architecture.md` open improvements.

---

## 10. Heightmap generation (`generateHeightmap`)

Where: `src/heightmap.mjs`. Covered by `heightmap.spec.js`.

- **Layered value noise**, default 4 layers. A base grid of size `width·2^layers ×
  height·2^layers` is filled with one `random.Next()` per cell; each layer bilinearly
  interpolates (`lerp`) that noise at scale `2^layer` and accumulates. Where:
  `generateHeightmap`.
- **Normalize then exaggerate.** Values are rescaled into `[minDepth, maxDepth]` (defaults
  0..1) then raised to a single per-map exponent `exaggeration = random.Next()*4 + 0.5`
  (one seed-driven exponent applied uniformly). Where: `generateHeightmap` tail.
  `heightmap.spec.js` asserts correct dimensions, values in `[0,1]`, and determinism for a
  fixed seed. Note: peak heights in `TerrainHeights` range to 1.2, above the default
  heightmap max of 1 — the `*` (highest) terrain's peak is never exactly reached by the
  default heightmap, only approached.
- **`lerp`, `SmoothStep`** are exported helpers (`SmoothStep` is the classic
  `6t^5−15t^4+10t^3`; not currently used in the noise path).

---

## 11. Testing protocol & snapshot regen

Where: `test/`, `scripts/`, `package.json`, `docs/architecture.md` §Testing protocol.

- **Runner:** Mocha, no transform. `npm test` runs everything; single file via
  `npx mocha test/<file>.spec.js`; by name via `npx mocha --grep "<pattern>"`.
- **Two coexisting spec styles — match the file you edit.** ESM specs (`*.spec.mjs`) use
  direct `import` from `../src/*.mjs`. CJS specs (`*.spec.js`) use `require('assert')` +
  dynamic `await import('../src/*.mjs')`. Both are accepted.
- **[SOFT] Keep integration grids small (~6×6)** so each spec stays under ~1s on CI.
- **Determinism specs assert exact numeric output** — only update expectations on
  intentional, documented logic changes.
- **[HARD process] Snapshot regression.** `test/snapshot.spec.js` compares a full 6×6
  collapse for seed `integration-seed` against `test/fixtures/integration-snapshot.json`.
  Regenerate **only** on an intentional algorithmic change via
  `node ./scripts/generate_snapshot.mjs`, inspect the diff, and commit the fixture with
  message `TEST(SNAPSHOT): regen`. Why: this is the canary for accidental output drift
  (tile count, normalization, RNG order, propagation).
- **`scripts/inspect_run.mjs`** is a non-test diagnostic: reproduces a 20×14 run and prints
  the heightmap, collapsed chars, ids, and per-cell height bands side by side (for
  investigating banding). Not part of the suite.
- **Coverage map (what each spec pins):**
  - `random.spec.mjs` — RNG determinism for equal seeds.
  - `tiles.expansion.spec.js` — expansion, 5×5 shape, id===key, dedupe uniqueness.
  - `chances.spec.js` — global probability normalization (~1), chance = neighbour's
    probability on matching edges, no entry on non-matching, `forbid` self-exclusion.
  - `forbid.integration.spec.js` — `forbid` is a hard adjacency rule end-to-end.
  - `heightmap.spec.js` — heightmap dims/range/determinism; diagonal ramp monotonicity.
  - `wavemap.heightWeight.spec.js` — single-peak: `1` at peak, strictly monotonic,
    symmetric, floored `>0`, height-neutral without a peak.
  - `wavemap.height-constraint.spec.js` — init and post-`Fix` height bias ordering;
    constraint survives rotation/flip.
  - `wavemap.height-terrain.spec.js` — e2e: a horizontal height ramp collapses into
    height-ordered terrain (≤20% non-boundary mismatch) with full resolution, temp 0.1.
  - `wavemap.core-propagation.spec.js` — hand-built tiles: edge orientation sanity,
    forced horizontal/vertical chains, fully-forced 2×2 reconstruction, nearest-peak
    argmax on both axes (proves the engine core is axis-symmetric and correct).
  - `wavemap.pick.spec.js` — `Pick` collapses a cell to a single `1` and propagates.
  - `wavemap.propagation.spec.js` — `Fix` updates neighbours and keeps normalization.
  - `wavemap.temperature.spec.js` — default temperature `0.4`; near-zero temp → init argmax.
  - `wavemap.spec.mjs` — init normalization (every cell sums ~1 or ~0).
  - `tiles.completeness.spec.js` — no dead edges after expansion.
  - `tiles.no-lock.spec.js` — full 2D collapse resolves every cell across 8 seeds.
  - `determinism.integration.spec.js` — same seed → identical grid; different seed → differs.
  - `snapshot.spec.js` — golden-fixture regression.

---

## 12. Soft rules, defaults, ideals & when to stop

Where: `CLAUDE.md`.

- **[SOFT] Fixed constants** (change only with a measured reason; several are "stop and
  ask"): propagation depth **20**; per-pick temperature jitter (see §7); base temperature
  **0.4**; tile size **5×5**; dedupe key; RNG algorithm; `HEIGHT_FLOOR`/`HEIGHT_FALLOFF`
  both **0.05**.
- **[SOFT] Observable changes.** A new algorithmic rule should be isolated (helper or
  guarded branch) and shipped with a fixed-seed test asserting exact numeric output.
- **Quality checklist for core changes** (`docs/architecture.md`): probability maps sum ≈1
  wherever `size>0`; no `size>1` cell with all-zero probabilities; no `Math.random()` in
  `src/`; dedupe count stable; snapshot unchanged or regenerated intentionally.
- **When to stop and ask the user:** need for async/web-workers/build step; any change that
  alters collapse output for an existing seed (tests going red is the signal); introducing
  an external dependency; changing tile dimensions, propagation depth, temperature range,
  the dedupe key, or the RNG algorithm.
- **Migration status** (`.github/plan.md`): the ESM migration (Phases 1–4) is effectively
  complete — browser runs solely on the module graph, legacy JS archived under
  `src/legacy/`; Phase 5 (test-suite expansion) is ongoing. Agents are asked to append a
  dated bullet to the plan's Progress Log after multi-step migration-touching work.

---

## 13. Anti-repetition (area-based pattern penalty)

> **Status: PLANNED, not yet implemented.** Sections 1–12 describe shipped code;
> this section is a design contract for work about to begin. Items marked
> **[APPROVED]** are settled; items marked **[PROPOSED]** are defaults awaiting the
> user's confirmation and may change before implementation.

**Problem it solves.** Simple-tiled WFC on a small, highly symmetric set, collapsed
at low temperature (needed for height-following, §6–7), produces *periodic* output:
regular dot lattices from the `corner`/`innercorner` transition tiles, and parallel
"comb" stripes from `edge` tiles. Within a near-constant-height band every cell sees
almost the same candidate set with the same weights, so a greedy pick keeps resolving
it identically — a crystal, not a coastline. The cure is a neighbourhood-aware term
that discourages a motif from repeating across an area.

- **[APPROVED] Soft, never-zero penalty.** A repeated motif becomes *less likely*, never
  impossible — consistent with the project's "never really 0%" rule (§6). Adjacency
  (§5) remains the only hard constraint.
- **[APPROVED] Applies at `Pick` time only.** Just before `WeightedRandom` in `Pick`
  (§7), each candidate's weight is multiplied by a repetition penalty computed from the
  *already-collapsed* neighbours. `UpdateProbabilities`/`PropagateProbabilities` and the
  init weighting are untouched, so normalization and the AND-intersection stay intact.
- **[APPROVED] Deterministic.** The penalty is a pure function of already-collapsed cell
  state — no new `random.Next()` draw, no `Math.random()` (§2). The existing RNG draw
  sequence is unchanged; the penalty only reshapes the weights fed into the *existing*
  `WeightedRandom` draw. A snapshot regen is expected and intentional (§11), since this
  deliberately changes collapse output for every seed.
- **[APPROVED] Family key.** `GenerateTiles` (§4) tags every expanded tile with
  `family = <source shape index>` so a tile and all its rotations/mirrors share one
  family. Repetition is measured *per family*, so a mirrored/rotated dot counts as the
  same motif — this is what lets the penalty break the symmetric lattice rather than
  just exact-id repeats.
- **[PROPOSED] Solid-fill exemption.** The penalty applies only to *transition* tiles
  (image containing more than one terrain char). Pure single-terrain fills (open water,
  plains, mountain interior) are exempt, so large coherent regions are preserved instead
  of being dissolved into noise. Rationale: the artifact is repeated *decorative
  transitions*, not repeated fills.
- **[PROPOSED] Penalty function.** For the target cell, scan collapsed cells (single
  `1`-entry) within Chebyshev radius `n`. Count occurrences per family, optionally
  distance-weighted (nearer neighbours count more). For a candidate of family `f` with
  (weighted) count `c`:

  ```
  penalty = 1 / (1 + STRENGTH * c)        // 1 when absent; shrinks with repetition; never 0
  weight  = existingCandidateChance * penalty
  ```

  then `WeightedRandom` proceeds as today.
- **[PROPOSED] Tunable constants + debug UI.** `REPEAT_RADIUS` (default `n = 2`, a 5×5
  window), `REPEAT_STRENGTH` (default `~1`), and distance-weighting (default on) become
  named constants alongside `temperature`, exposed in the `main.js` debug UI (§9) for
  in-browser tuning.

**Test contract (planned).**
- **Breaks periodicity:** a uniform-height field collapsed with the penalty on must not
  produce a periodic tiling — no single transition family may exceed a threshold share
  within any n×n window, and the count of distinct transition families used must rise
  versus penalty-off (same seed).
- **Preserves height-following:** the existing `wavemap.height-terrain.spec.js` e2e must
  still pass — the penalty must not disturb height ordering.
- **Preserves determinism:** a fixed seed + fixed penalty settings yields identical
  output across runs; the snapshot (§11) is regenerated once, intentionally.
- **Respects the fill exemption:** a uniform-height *low* field still permits a large
  contiguous water body (solid fills are not penalized into fragmentation).
