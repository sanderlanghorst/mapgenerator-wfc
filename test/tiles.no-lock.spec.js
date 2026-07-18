const assert = require('assert');

// The corner-model HeightTiles must be adjacency-complete: a full collapse over
// a real 2D heightmap always resolves every cell. The old seam-only set locked
// (left cells unresolved) on ~half of random seeds because the coastline could
// turn into a configuration with no valid tile. This is the regression guard.

describe('HeightTiles 2D collapse never locks (cjs)', function () {
  it('resolves every cell across many heightmap seeds', async function () {
    this.timeout(10000);
    const { Random } = await import('../src/random.mjs');
    const { GenerateTiles, GenerateChancesFromTiles } = await import('../src/generation.mjs');
    const { generateHeightmap } = await import('../src/heightmap.mjs');
    const { WaveMap } = await import('../src/wavemap.mjs');
    const { Tiles } = await import('../src/tiles.mjs');

    const cols = 10, rows = 8;
    const tiles = GenerateTiles(Tiles);
    const chances = GenerateChancesFromTiles(tiles);

    const failures = [];
    for (let s = 0; s < 8; s++) {
      const rng = new Random('no-lock-' + s);
      const heightmap = generateHeightmap(cols, rows, rng);
      const wm = new WaveMap(rows, cols, tiles, chances, heightmap, rng);
      let safety = 0;
      try {
        while (true) {
          const c = wm.GetMostCertain();
          if (!c) break;
          if (safety++ > cols * rows * 20) throw new Error('did not terminate');
          wm.Pick(c.x, c.y);
        }
      } catch (e) {
        failures.push(`seed ${s}: threw "${e.message}"`);
        continue;
      }
      let unresolved = 0;
      for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++) if (wm.GetChances(x, y).size !== 1) unresolved++;
      if (unresolved > 0) failures.push(`seed ${s}: ${unresolved} unresolved cells`);
    }
    assert.strictEqual(failures.length, 0,
      `collapse locked on ${failures.length}/8 seeds:\n` + failures.slice(0, 10).map(f => '  ' + f).join('\n'));
  });
});
