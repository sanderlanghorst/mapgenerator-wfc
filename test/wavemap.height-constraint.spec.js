const assert = require('assert');

// Verifies the soft-bias height filter: tiles in their preferred band get
// weight 1, tiles outside ramp linearly down to a floor (HEIGHT_FLOOR=0.1)
// over HEIGHT_FALLOFF=0.15. Adjacency is still a hard rule; height is a
// preference, never a hard exclusion.

describe('wavemap height constraint (cjs)', function () {
  it('init biases tile probability toward the cell’s height band', async function () {
    const { Random } = await import('../src/random.mjs');
    const { GenerateTiles, GenerateChancesFromTiles } = await import('../src/generation.mjs');
    const { WaveMap } = await import('../src/wavemap.mjs');

    // Three tiles with distinct bands. Uniform self-edges so adjacency never
    // excludes anything — what we measure here is the height-weight bias only.
    const seed = [
      { image: rep('w'), probability: 1, constraint: { minHeight: 0,   maxHeight: 0.2 } },
      { image: rep('b'), probability: 1, constraint: { minHeight: 0.2, maxHeight: 0.6 } },
      { image: rep('l'), probability: 1, constraint: { minHeight: 0.6, maxHeight: 1.0 } },
    ];
    const tiles = GenerateTiles(seed);
    const chances = GenerateChancesFromTiles(tiles);

    // Hand-crafted heightmap: low cell, mid cell, high cell on a 3x1 strip.
    const heightmap = [[0.05], [0.40], [0.85]];
    const cols = 3, rows = 1;
    const [waterId, beachId, landId] = idsFor(tiles);

    const rng = new Random('height-bias-init');
    const wm = new WaveMap(rows, cols, tiles, chances, heightmap, rng);

    // Low cell: water dominates, then beach (close), then land (far → floor).
    const low = wm.GetChances(0, 0);
    assert.ok(low.get(waterId) > low.get(beachId),
      `low cell: water (${low.get(waterId)}) should beat beach (${low.get(beachId)})`);
    assert.ok(low.get(beachId) >= low.get(landId),
      `low cell: beach (${low.get(beachId)}) should beat or tie land (${low.get(landId)})`);
    assert.ok(low.get(landId) > 0,
      `low cell: land must keep nonzero probability (got ${low.get(landId)})`);

    // Mid cell (h=0.40, in beach band [0.2, 0.6]): beach dominates.
    const mid = wm.GetChances(1, 0);
    assert.ok(mid.get(beachId) > mid.get(waterId),
      `mid cell: beach should beat water`);
    assert.ok(mid.get(beachId) > mid.get(landId),
      `mid cell: beach should beat land`);

    // High cell: land dominates.
    const high = wm.GetChances(2, 0);
    assert.ok(high.get(landId) > high.get(beachId),
      `high cell: land should beat beach`);
    assert.ok(high.get(waterId) > 0,
      `high cell: water must keep nonzero probability (got ${high.get(waterId)})`);
  });

  it('propagation keeps height bias on neighbors after Fix', async function () {
    const { Random } = await import('../src/random.mjs');
    const { GenerateTiles, GenerateChancesFromTiles } = await import('../src/generation.mjs');
    const { WaveMap } = await import('../src/wavemap.mjs');

    // Distinct interiors so dedupe keeps three tiles, identical ring edges so
    // every tile is adjacency-compatible with every other on every side.
    const seed = [
      { image: ringWith('w'), probability: 1, constraint: { minHeight: 0,   maxHeight: 0.2 } },
      { image: ringWith('b'), probability: 1, constraint: { minHeight: 0.2, maxHeight: 0.6 } },
      { image: ringWith('l'), probability: 1, constraint: { minHeight: 0.6, maxHeight: 1.0 } },
    ];
    const tiles = GenerateTiles(seed);
    const chances = GenerateChancesFromTiles(tiles);

    const heightmap = [[0.10], [0.40], [0.80]];
    const cols = 3, rows = 1;
    const [waterId, beachId, landId] = idsFor(tiles);

    const rng = new Random('height-bias-prop');
    const wm = new WaveMap(rows, cols, tiles, chances, heightmap, rng);

    wm.Fix(1, 0, beachId);

    const water = wm.GetChances(0, 0);
    const land = wm.GetChances(2, 0);

    // Water cell at h=0.10: water (in band) > beach (out of band) > land (far out).
    assert.ok(water.get(waterId) > water.get(beachId),
      `water cell: water (${water.get(waterId)}) should outweigh beach (${water.get(beachId)})`);
    assert.ok(water.get(beachId) > 0,
      `water cell: beach must remain present after propagation (soft bias)`);
    assert.ok(water.get(landId) > 0,
      `water cell: land must remain present after propagation`);

    // Land cell at h=0.80: land > beach > water.
    assert.ok(land.get(landId) > land.get(beachId),
      `land cell: land should outweigh beach`);
    assert.ok(land.get(waterId) > 0,
      `land cell: water must remain present after propagation`);
  });

  it('GenerateTiles preserves constraint (incl. height band) on rotation/flip clones', async function () {
    const { GenerateTiles } = await import('../src/generation.mjs');

    const seed = [
      { image: [
          ['a','a','a','a','a'],
          ['a','a','a','a','a'],
          ['a','a','a','a','a'],
          ['a','a','a','a','a'],
          ['b','a','a','a','a']],
        probability: 1,
        constraint: { minHeight: 0.3, maxHeight: 0.7, forbid: 'mark' } },
    ];
    const tiles = GenerateTiles(seed);

    assert.ok(tiles.size > 1, 'asymmetric seed should produce multiple variants');
    for (const [, t] of tiles) {
      assert.strictEqual(t.constraint?.minHeight, 0.3, 'minHeight preserved on clone');
      assert.strictEqual(t.constraint?.maxHeight, 0.7, 'maxHeight preserved on clone');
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
