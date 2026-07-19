const assert = require('assert');

// Pick samples a tile in proportion to its (height-weighted) probability,
// sharpened by WaveMap.temperature: lower -> greedier (favours the highest
// weight, i.e. the most height-appropriate tile), higher -> more random.
// temperature defaults to 1, which keeps the original [0.8, 1.2] jitter.

describe('wavemap pick temperature (cjs)', function () {
  async function singleCell(height) {
    const { Random } = await import('../src/random.mjs');
    const { GenerateTiles, GenerateChancesFromTiles } = await import('../src/generation.mjs');
    const { WaveMap } = await import('../src/wavemap.mjs');

    const rep = (ch) => Array.from({ length: 5 }, () => Array.from({ length: 5 }, () => ch));
    const seed = [
      { image: rep('w'), probability: 1, constraint: { height: 0.1 } },
      { image: rep('b'), probability: 1, constraint: { height: 0.4 } },
      { image: rep('l'), probability: 1, constraint: { height: 0.8 } },
    ];
    const tiles = GenerateTiles(seed);
    const chances = GenerateChancesFromTiles(tiles);
    const wm = new WaveMap(1, 1, tiles, chances, [[height]], new Random('temp-seed'));
    return { wm };
  }

  it('defaults temperature to 0.4', async function () {
    const { wm } = await singleCell(0.8);
    assert.strictEqual(wm.temperature, 0.4);
  });

  it('a low temperature picks the highest-weight (nearest-peak) tile', async function () {
    const { wm } = await singleCell(0.8); // cell height 0.8 -> land (peak 0.8) has the highest weight

    // Argmax of the init wave (before picking) — the height-appropriate tile.
    let expected = -1, best = -Infinity;
    for (const [id, p] of wm.GetChances(0, 0)) if (p > best) { best = p; expected = id; }

    wm.temperature = 0.01; // very greedy
    wm.Pick(0, 0);

    const chosen = wm.GetChances(0, 0);
    assert.strictEqual(chosen.size, 1, 'cell collapsed to one tile');
    assert.strictEqual(chosen.keys().next().value, expected,
      'a near-zero temperature should collapse to the highest-weight tile');
  });
});
