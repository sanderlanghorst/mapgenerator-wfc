const assert = require('assert');

// End-to-end goal test for the height system on the REAL tileset.
//
// A full collapse over a smooth height ramp must produce terrain ordered by
// height. Each terrain has a peak height (TerrainHeights); a cell should read
// as the terrain whose peak is nearest its height. We use a purely HORIZONTAL
// ramp (height depends only on x), and away from the peak-midpoint boundaries
// the collapsed tile's dominant terrain must match the nearest-peak terrain.
// The expectations are derived from TerrainHeights, so this stays correct as
// terrains are added. The collapse must also fully resolve (no locking).

describe('height terrain (real tileset, e2e)', function () {
  const TOL = 0.06; // exclude cells this close to a peak-midpoint boundary

  function dominantChar(tile) {
    const counts = new Map();
    for (const col of tile.image) for (const c of col) counts.set(c, (counts.get(c) || 0) + 1);
    let best = null, bestN = -1;
    for (const [c, n] of counts) if (n > bestN) { bestN = n; best = c; }
    return best;
  }

  // Build nearest-peak expectation helpers from the real terrain peaks.
  function expectationsFrom(terrainHeights) {
    const peaks = Object.entries(terrainHeights).sort((a, b) => a[1] - b[1]); // [char, height]
    const boundaries = [];
    for (let i = 0; i + 1 < peaks.length; i++) boundaries.push((peaks[i][1] + peaks[i + 1][1]) / 2);
    const expectedChar = (h) => peaks.reduce((best, p) =>
      Math.abs(p[1] - h) < Math.abs(best[1] - h) ? p : best, peaks[0])[0];
    const inTransitionZone = (h) => boundaries.some(b => Math.abs(h - b) <= TOL);
    return { expectedChar, inTransitionZone };
  }

  async function fullCollapse(seed, cols, rows, heightFn) {
    const { Random } = await import('../src/random.mjs');
    const { GenerateTiles, GenerateChancesFromTiles } = await import('../src/generation.mjs');
    const { WaveMap } = await import('../src/wavemap.mjs');
    const { Tiles, TerrainHeights } = await import('../src/tiles.mjs');

    const rng = new Random(seed);
    const tiles = GenerateTiles(Tiles);
    const chances = GenerateChancesFromTiles(tiles);
    const heightmap = Array.from({ length: cols }, (_, x) =>
      Array.from({ length: rows }, (_, y) => heightFn(x, y, cols, rows)));
    const wm = new WaveMap(rows, cols, tiles, chances, heightmap, rng);
    // Greedy picking so height drives the terrain (the generator's intended
    // low-temperature regime for coherent height-ordered output).
    wm.temperature = 0.1;

    let safety = 0;
    while (true) {
      const c = wm.GetMostCertain();
      if (!c) break;
      if (safety++ > cols * rows * 20) throw new Error('collapse did not terminate');
      wm.Pick(c.x, c.y);
    }
    return { wm, tiles, heightmap, TerrainHeights };
  }

  it('a horizontal height ramp collapses into height-ordered terrain', async function () {
    const cols = 15, rows = 6;
    const heightFn = (x) => x / (cols - 1); // pure horizontal ramp, constant per column
    const { wm, tiles, heightmap, TerrainHeights } = await fullCollapse('height-ramp-h', cols, rows, heightFn);
    const { expectedChar, inTransitionZone } = expectationsFrom(TerrainHeights);

    let resolved = 0, checked = 0, mismatches = [];
    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < rows; y++) {
        const m = wm.GetChances(x, y);
        assert.strictEqual(m.size, 1, `cell (${x},${y}) did not resolve (size ${m.size}) — collapse locked`);
        resolved++;
        const h = heightmap[x][y];
        if (inTransitionZone(h)) continue; // shorelines allowed near band edges
        checked++;
        const tile = tiles.get(m.keys().next().value);
        const got = dominantChar(tile);
        const want = expectedChar(h);
        if (got !== want) mismatches.push({ x, y, h: Number(h.toFixed(3)), got, want });
      }
    }
    assert.strictEqual(resolved, cols * rows, 'every cell must resolve');
    // Soft bias -> coastlines drift a column or two; we require the bulk of
    // non-boundary cells to match their height band, not pixel-perfection.
    const wrongFraction = mismatches.length / checked;
    assert.ok(wrongFraction <= 0.2,
      `${mismatches.length}/${checked} (${(wrongFraction * 100).toFixed(0)}%) non-boundary cells do not follow height (allowed <=20%):\n` +
      mismatches.slice(0, 20).map(m => `  (${m.x},${m.y}) h=${m.h} got '${m.got}' want '${m.want}'`).join('\n'));
  });
});
