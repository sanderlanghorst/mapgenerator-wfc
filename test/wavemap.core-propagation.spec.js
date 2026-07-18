const assert = require('assert');

// ---------------------------------------------------------------------------
// Core propagation characterization suite.
//
// Purpose: determine whether the *engine core* (edge extraction, chance
// generation, propagation) is correct, independently of the real HeightTiles
// design. We build tiles BY HAND (bypassing GenerateTiles' rotate/flip
// expansion) so every adjacency is known and the collapse is predictable.
//
// The engine stores images column-major: image[x][y], x = horizontal (col),
// y = vertical (row). getEdge() reads:
//   left   = image[0]                  -> the x=0 column   (left edge)
//   right  = image[last]               -> the x=last col   (right edge)
//   top    = image.map(c => c[0])      -> the y=0 row      (top edge)
//   bottom = image.map(c => c[last])   -> the y=last row   (bottom edge)
//
// edgeTile() below builds a 5x5 tile from four 3-char edge codes (the middle
// of each side). Corners are a shared neutral char so the four edges are
// independent — naming an edge fully controls one side's adjacency.
// ---------------------------------------------------------------------------

function edgeTile(top3, right3, bottom3, left3, fill = '.', corner = '+') {
  const img = [];
  for (let x = 0; x < 5; x++) { img[x] = []; for (let y = 0; y < 5; y++) img[x][y] = fill; }
  for (const x of [0, 4]) for (const y of [0, 4]) img[x][y] = corner;
  for (let i = 0; i < 3; i++) {
    img[i + 1][0] = top3[i];     // top row    (y=0, x=1..3)
    img[i + 1][4] = bottom3[i];  // bottom row (y=4, x=1..3)
    img[0][i + 1] = left3[i];    // left col   (x=0, y=1..3)
    img[4][i + 1] = right3[i];   // right col  (x=4, y=1..3)
  }
  return img;
}

// Build a tiles Map directly from defs, skipping GenerateTiles expansion.
function tilesMap(defs) {
  const m = new Map();
  defs.forEach((d, i) => m.set(i, {
    image: d.image,
    constraint: d.constraint,
    probability: d.probability ?? 1,
    id: i,
  }));
  return m;
}

function argmax(waveMap) {
  let bestId = -1, bestP = -Infinity;
  for (const [tid, p] of waveMap) if (p > bestP) { bestP = p; bestId = tid; }
  return bestId;
}

async function core() {
  const { GenerateChancesFromTiles } = await import('../src/generation.mjs');
  const { WaveMap } = await import('../src/wavemap.mjs');
  const { Random } = await import('../src/random.mjs');
  return { GenerateChancesFromTiles, WaveMap, Random };
}

describe('core propagation — controlled tileset (cjs)', function () {

  // -------------------------------------------------------------------------
  // Sanity: getEdge orientation via the chance table. A tile whose only
  // distinguishing feature is a specific edge should only be adjacency-linked
  // through the correct side. We verify by asking the chance table directly.
  // -------------------------------------------------------------------------
  it('adjacency links the correct opposing edges (edge orientation is sane)', async function () {
    const { GenerateChancesFromTiles } = await core();

    // Two tiles that match ONLY on the horizontal seam 'aaa' (A.right == B.left).
    // Everything else is unique so no other adjacency is possible.
    const A = edgeTile('TA0', 'aaa', 'BA0', 'LA0', 'a');
    const B = edgeTile('TB0', 'RB0', 'BB0', 'aaa', 'b');
    const tiles = tilesMap([{ image: A }, { image: B }]);
    const chances = GenerateChancesFromTiles(tiles);

    // A can host B on its right; B can host A on its left. Nothing else.
    assert.ok(chances.get(0).right.has(1), 'B should be allowed to the right of A');
    assert.ok(chances.get(1).left.has(0), 'A should be allowed to the left of B');
    assert.ok(!chances.get(0).left.has(1), 'B must NOT be allowed to the left of A');
    assert.ok(!chances.get(0).top.has(1), 'B must NOT be allowed above A');
    assert.ok(!chances.get(0).bottom.has(1), 'B must NOT be allowed below A');
  });

  // -------------------------------------------------------------------------
  // HORIZONTAL forced chain A|B|C. Vertical edges identical ('ttt') so the
  // vertical axis is unconstrained; the chain lives purely on left/right.
  // Fix the left cell; the two cells to the right MUST collapse uniquely.
  // -------------------------------------------------------------------------
  it('propagates a forced chain horizontally (Fix left -> unique B, C to the right)', async function () {
    const { GenerateChancesFromTiles, WaveMap, Random } = await core();

    const A = edgeTile('ttt', '111', 'ttt', 'SSS', 'A');
    const B = edgeTile('ttt', '222', 'ttt', '111', 'B');
    const C = edgeTile('ttt', 'EEE', 'ttt', '222', 'C');
    const tiles = tilesMap([{ image: A }, { image: B }, { image: C }]); // ids 0,1,2
    const chances = GenerateChancesFromTiles(tiles);

    const cols = 3, rows = 1;
    const heightmap = [[0.5], [0.5], [0.5]]; // [x][y]; no height constraints so weight=1
    const wm = new WaveMap(rows, cols, tiles, chances, heightmap, new Random('h-chain'));

    wm.Fix(0, 0, 0); // Fix left cell to A

    const mid = wm.GetChances(1, 0);
    const right = wm.GetChances(2, 0);
    assert.strictEqual(mid.size, 1, `mid cell should be forced to a single tile, got ${mid.size}`);
    assert.strictEqual(argmax(mid), 1, 'mid cell must be B (only tile that fits right of A)');
    assert.strictEqual(right.size, 1, `right cell should be forced to a single tile, got ${right.size}`);
    assert.strictEqual(argmax(right), 2, 'right cell must be C (only tile that fits right of B)');
  });

  // -------------------------------------------------------------------------
  // VERTICAL forced chain A/B/C — the mirror image of the horizontal test.
  // Horizontal edges identical ('lll'); chain lives on top/bottom. If the
  // engine treats the vertical axis differently from the horizontal one
  // (the "vertical banding" symptom), this test diverges from the one above.
  // -------------------------------------------------------------------------
  it('propagates a forced chain vertically (Fix top -> unique B, C below)', async function () {
    const { GenerateChancesFromTiles, WaveMap, Random } = await core();

    const A = edgeTile('SSS', 'lll', '111', 'lll', 'A');
    const B = edgeTile('111', 'lll', '222', 'lll', 'B');
    const C = edgeTile('222', 'lll', 'EEE', 'lll', 'C');
    const tiles = tilesMap([{ image: A }, { image: B }, { image: C }]); // ids 0,1,2
    const chances = GenerateChancesFromTiles(tiles);

    const cols = 1, rows = 3;
    const heightmap = [[0.5, 0.5, 0.5]]; // [x][y]
    const wm = new WaveMap(rows, cols, tiles, chances, heightmap, new Random('v-chain'));

    wm.Fix(0, 0, 0); // Fix top cell to A

    const mid = wm.GetChances(0, 1);
    const bottom = wm.GetChances(0, 2);
    assert.strictEqual(mid.size, 1, `mid cell should be forced to a single tile, got ${mid.size}`);
    assert.strictEqual(argmax(mid), 1, 'mid cell must be B (only tile that fits below A)');
    assert.strictEqual(bottom.size, 1, `bottom cell should be forced to a single tile, got ${bottom.size}`);
    assert.strictEqual(argmax(bottom), 2, 'bottom cell must be C (only tile that fits below B)');
  });

  // -------------------------------------------------------------------------
  // FULLY FORCED 2D collapse with a predicted output grid.
  // Four tiles P00 P10 / P01 P11 with UNIQUE seams so exactly one 2x2
  // arrangement is adjacency-valid. Fix the top-left corner; the entire grid
  // must reconstruct. This exercises both axes simultaneously.
  //
  //   Predicted grid (ids):   P00(0) P10(1)
  //                           P01(2) P11(3)
  //
  //   Seams:  P00.right == P10.left  = 'aaa'
  //           P00.bottom== P01.top   = 'bbb'
  //           P01.right == P11.left  = 'ccc'
  //           P10.bottom== P11.top   = 'ddd'
  //   All other edges are unique boundary codes that match nothing.
  // -------------------------------------------------------------------------
  it('reconstructs a fully-forced 2x2 grid from one corner (predicted output)', async function () {
    const { GenerateChancesFromTiles, WaveMap, Random } = await core();

    const P00 = edgeTile('T00', 'aaa', 'bbb', 'L00', '0');
    const P10 = edgeTile('T10', 'R10', 'ddd', 'aaa', '1');
    const P01 = edgeTile('bbb', 'ccc', 'B01', 'L01', '2');
    const P11 = edgeTile('ddd', 'R11', 'B11', 'ccc', '3');
    const tiles = tilesMap([{ image: P00 }, { image: P10 }, { image: P01 }, { image: P11 }]);
    const chances = GenerateChancesFromTiles(tiles);

    const cols = 2, rows = 2;
    const heightmap = [[0.5, 0.5], [0.5, 0.5]];
    const wm = new WaveMap(rows, cols, tiles, chances, heightmap, new Random('grid2x2'));

    wm.Fix(0, 0, 0); // Fix top-left to P00

    const expected = [
      [0, 2], // x=0: y0=P00, y1=P01
      [1, 3], // x=1: y0=P10, y1=P11
    ];
    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < rows; y++) {
        const m = wm.GetChances(x, y);
        assert.strictEqual(m.size, 1,
          `cell (${x},${y}) should be uniquely determined, got ${m.size} options: ${JSON.stringify(Array.from(m))}`);
        assert.strictEqual(argmax(m), expected[x][y],
          `cell (${x},${y}) should be tile ${expected[x][y]}, got ${argmax(m)}`);
      }
    }
  });

  // -------------------------------------------------------------------------
  // ALL-HEIGHTS positive control. Every tile has identical NEUTRAL edges, so
  // adjacency NEVER excludes anything — the only thing steering the outcome is
  // the height weight. We assert that at every height across the full range,
  // the init argmax is the tile whose band contains that height. If this
  // passes, the height core works and any real-tileset banding is an adjacency
  // (tileset design) problem, not a height problem.
  // -------------------------------------------------------------------------
  it('all height bands are reachable when adjacency is unconstrained (init argmax)', async function () {
    const { GenerateChancesFromTiles, WaveMap, Random } = await core();

    // Uniform edges 'nnn' on all four sides -> every tile fits every neighbour.
    const bands = [
      { lo: 0.0, hi: 0.2, ch: 'w' },
      { lo: 0.2, hi: 0.4, ch: 'x' },
      { lo: 0.4, hi: 0.6, ch: 'y' },
      { lo: 0.6, hi: 0.8, ch: 'z' },
      { lo: 0.8, hi: 1.0, ch: 'm' },
    ];
    const defs = bands.map(b => ({
      image: edgeTile('nnn', 'nnn', 'nnn', 'nnn', b.ch),
      constraint: { minHeight: b.lo, maxHeight: b.hi },
    }));
    const tiles = tilesMap(defs);
    const chances = GenerateChancesFromTiles(tiles);

    // A single-cell map per sampled height keeps the check purely about the
    // height weight at that cell.
    for (const h of [0.05, 0.25, 0.45, 0.65, 0.85, 0.15, 0.35, 0.55, 0.75, 0.95]) {
      const wm = new WaveMap(1, 1, tiles, chances, [[h]], new Random('all-heights'));
      const winner = argmax(wm.GetChances(0, 0));
      const band = bands[winner];
      assert.ok(h >= band.lo && h <= band.hi,
        `height ${h}: expected the winning tile's band to contain it, ` +
        `got tile ${winner} band [${band.lo},${band.hi}] ('${band.ch}')`);
    }
  });

  // -------------------------------------------------------------------------
  // ALL-HEIGHTS across a 2D map, full collapse via argmax picking (no RNG),
  // adjacency unconstrained. Every collapsed cell's band must contain its
  // height — proving height drives output on BOTH axes when adjacency allows.
  // We drive the collapse deterministically by fixing each cell to its init
  // argmax, in reading order, and re-checking after all propagation.
  // -------------------------------------------------------------------------
  it('2D collapse follows the heightmap on both axes when adjacency is free', async function () {
    const { GenerateChancesFromTiles, WaveMap, Random } = await core();

    const bands = [
      { lo: 0.0, hi: 0.34, ch: 'w' },
      { lo: 0.33, hi: 0.67, ch: 'y' },
      { lo: 0.66, hi: 1.0, ch: 'm' },
    ];
    const defs = bands.map(b => ({
      image: edgeTile('nnn', 'nnn', 'nnn', 'nnn', b.ch),
      constraint: { minHeight: b.lo, maxHeight: b.hi },
    }));
    const tiles = tilesMap(defs);
    const chances = GenerateChancesFromTiles(tiles);

    // Heightmap[x][y] varying on BOTH axes so a vertical-only or horizontal-only
    // bug would surface as cells stuck in the wrong band.
    const cols = 3, rows = 3;
    const heightmap = [
      [0.05, 0.50, 0.95], // x=0 column: low, mid, high
      [0.50, 0.95, 0.05], // x=1
      [0.95, 0.05, 0.50], // x=2
    ];
    const wm = new WaveMap(rows, cols, tiles, chances, heightmap, new Random('grid-heights'));

    // Record the init argmax we expect per cell (band containing its height).
    function bandOf(h) { return bands.findIndex(b => h >= b.lo && h <= b.hi); }

    // Collapse deterministically: fix every cell to its init argmax.
    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < rows; y++) {
        const want = argmax(wm.GetChances(x, y));
        wm.Fix(x, y, want);
      }
    }

    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < rows; y++) {
        const got = argmax(wm.GetChances(x, y));
        const h = heightmap[x][y];
        const b = bands[got];
        assert.ok(h >= b.lo && h <= b.hi,
          `cell (${x},${y}) h=${h}: collapsed to band [${b.lo},${b.hi}] which excludes h`);
      }
    }
  });
});
