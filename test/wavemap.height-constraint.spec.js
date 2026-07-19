const assert = require('assert');

// Verifies the single-peak height bias: each tile has a peak (most-probable)
// height; weight is 1 at the peak and decays with distance, never to 0.
// Adjacency stays a hard rule; height is a preference.

describe('wavemap height constraint (cjs)', function () {
  it('init biases tile probability toward the cell’s peak height', async function () {
    const { Random } = await import('../src/random.mjs');
    const { GenerateTiles, GenerateChancesFromTiles } = await import('../src/generation.mjs');
    const { WaveMap } = await import('../src/wavemap.mjs');

    // Three tiles with distinct peaks. Uniform self-edges so adjacency never
    // excludes anything — what we measure here is the height bias only.
    const seed = [
      { image: rep('w'), probability: 1, constraint: { height: 0.1 } },
      { image: rep('b'), probability: 1, constraint: { height: 0.4 } },
      { image: rep('l'), probability: 1, constraint: { height: 0.8 } },
    ];
    const tiles = GenerateTiles(seed);
    const chances = GenerateChancesFromTiles(tiles);

    const heightmap = [[0.05], [0.40], [0.85]]; // [x][y] on a 3x1 strip
    const cols = 3, rows = 1;
    const [waterId, beachId, landId] = idsFor(tiles);

    const rng = new Random('height-bias-init');
    const wm = new WaveMap(rows, cols, tiles, chances, heightmap, rng);

    const low = wm.GetChances(0, 0);   // h=0.05 -> nearest water
    assert.ok(low.get(waterId) > low.get(beachId), `low: water should beat beach`);
    assert.ok(low.get(beachId) > low.get(landId), `low: beach should beat land`);
    assert.ok(low.get(landId) > 0, `low: land keeps nonzero probability`);

    const mid = wm.GetChances(1, 0);   // h=0.40 -> beach peak exactly
    assert.ok(mid.get(beachId) > mid.get(waterId), `mid: beach should beat water`);
    assert.ok(mid.get(beachId) > mid.get(landId), `mid: beach should beat land`);

    const high = wm.GetChances(2, 0);  // h=0.85 -> nearest land
    assert.ok(high.get(landId) > high.get(beachId), `high: land should beat beach`);
    assert.ok(high.get(waterId) > 0, `high: water keeps nonzero probability`);
  });

  it('propagation keeps the height bias on neighbours after Fix', async function () {
    const { Random } = await import('../src/random.mjs');
    const { GenerateTiles, GenerateChancesFromTiles } = await import('../src/generation.mjs');
    const { WaveMap } = await import('../src/wavemap.mjs');

    // Distinct interiors so dedupe keeps three tiles; identical ring edges so
    // every tile is adjacency-compatible with every other on every side.
    const seed = [
      { image: ringWith('w'), probability: 1, constraint: { height: 0.1 } },
      { image: ringWith('b'), probability: 1, constraint: { height: 0.4 } },
      { image: ringWith('l'), probability: 1, constraint: { height: 0.8 } },
    ];
    const tiles = GenerateTiles(seed);
    const chances = GenerateChancesFromTiles(tiles);

    const heightmap = [[0.10], [0.40], [0.80]];
    const cols = 3, rows = 1;
    const [waterId, beachId, landId] = idsFor(tiles);

    const rng = new Random('height-bias-prop');
    const wm = new WaveMap(rows, cols, tiles, chances, heightmap, rng);
    wm.Fix(1, 0, beachId);

    const water = wm.GetChances(0, 0); // h=0.10
    assert.ok(water.get(waterId) > water.get(beachId), `water cell: water should outweigh beach`);
    assert.ok(water.get(beachId) > 0, `water cell: beach remains present`);
    assert.ok(water.get(landId) > 0, `water cell: land remains present`);

    const land = wm.GetChances(2, 0); // h=0.80
    assert.ok(land.get(landId) > land.get(beachId), `land cell: land should outweigh beach`);
    assert.ok(land.get(waterId) > 0, `land cell: water remains present`);
  });

  it('GenerateTiles preserves constraint (incl. peak height) on rotation/flip clones', async function () {
    const { GenerateTiles } = await import('../src/generation.mjs');

    const seed = [
      { image: [
          ['a','a','a','a','a'],
          ['a','a','a','a','a'],
          ['a','a','a','a','a'],
          ['a','a','a','a','a'],
          ['b','a','a','a','a']],
        probability: 1,
        constraint: { height: 0.35, forbid: 'mark' } },
    ];
    const tiles = GenerateTiles(seed);

    assert.ok(tiles.size > 1, 'asymmetric seed should produce multiple variants');
    for (const [, t] of tiles) {
      assert.strictEqual(t.constraint?.height, 0.35, 'peak height preserved on clone');
      assert.strictEqual(t.constraint?.forbid, 'mark', 'forbid preserved on clone');
    }
  });
});

function rep(ch) {
  const row = [ch, ch, ch, ch, ch];
  return [row.slice(), row.slice(), row.slice(), row.slice(), row.slice()];
}

function ringWith(ch) {
  return [
    ['x','x','x','x','x'],
    ['x', ch,  ch,  ch, 'x'],
    ['x', ch,  ch,  ch, 'x'],
    ['x', ch,  ch,  ch, 'x'],
    ['x','x','x','x','x'],
  ];
}

function idsFor(tilesMap) {
  const ids = [];
  for (const [id] of tilesMap) ids.push(id);
  return ids;
}
