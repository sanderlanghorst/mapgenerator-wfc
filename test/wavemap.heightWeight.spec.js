const assert = require('assert');

// heightWeight is a soft bias on tile probability by height. Each tile has a
// single peak (most-probable) height, given as constraint.height:
//   * weight is 1 when the cell's height equals the peak
//   * it decays STRICTLY monotonically with distance from the peak — no flat
//     region — so a tile whose peak is closer to the cell height is always
//     preferred
//   * it never reaches 0 (stays above HEIGHT_FLOOR): adjacency is the only hard
//     rule
//   * a tile with no peak (no constraint.height) is height-neutral (weight 1).

describe('heightWeight (cjs)', function () {
  const peakTile = (height) => ({ constraint: { height } });

  it('returns 1 exactly at the peak height', async function () {
    const { heightWeight } = await import('../src/wavemap.mjs');
    assert.strictEqual(heightWeight(peakTile(0.4), 0.4), 1);
    assert.strictEqual(heightWeight(peakTile(0.1), 0.1), 1);
  });

  it('stays strictly above HEIGHT_FLOOR and at/below 1 everywhere (never 0)', async function () {
    const { heightWeight, HEIGHT_FLOOR } = await import('../src/wavemap.mjs');
    const tile = peakTile(0.4);
    for (const h of [0, 0.1, 0.39, 0.41, 0.8, 1]) {
      const w = heightWeight(tile, h);
      assert.ok(w > HEIGHT_FLOOR, `weight ${w} at h=${h} should stay above floor ${HEIGHT_FLOOR}`);
      assert.ok(w <= 1, `weight ${w} at h=${h} should be <= 1`);
    }
  });

  it('decays STRICTLY monotonically as height moves away from the peak', async function () {
    const { heightWeight } = await import('../src/wavemap.mjs');
    const tile = peakTile(0.4);
    let prev = 1;
    for (const h of [0.4, 0.35, 0.3, 0.2, 0.1, 0]) {
      const w = heightWeight(tile, h);
      assert.ok(w <= prev, `expected non-increasing below peak: ${w} > ${prev} at h=${h}`);
      if (h !== 0.4) assert.ok(w < 1, `should be < 1 away from peak at h=${h}`);
      prev = w;
    }
    prev = 1;
    for (const h of [0.4, 0.45, 0.5, 0.7, 1.0]) {
      const w = heightWeight(tile, h);
      assert.ok(w <= prev, `expected non-increasing above peak: ${w} > ${prev} at h=${h}`);
      prev = w;
    }
  });

  it('prefers the tile whose peak is closer to the cell height', async function () {
    const { heightWeight } = await import('../src/wavemap.mjs');
    // The reported bug: at a high cell, a water-edge tile (peak nearer the
    // height) must weigh more than solid water (peak farther away).
    const water = peakTile(0.1);
    const waterEdge = peakTile(0.16);
    const h = 0.5;
    assert.ok(heightWeight(waterEdge, h) > heightWeight(water, h),
      `closer peak (0.16) should beat farther peak (0.1) at h=${h}: ` +
      `${heightWeight(waterEdge, h)} vs ${heightWeight(water, h)}`);
  });

  it('is symmetric below and above the peak for equal distance', async function () {
    const { heightWeight } = await import('../src/wavemap.mjs');
    const tile = peakTile(0.4);
    for (const d of [0.05, 0.15, 0.3]) {
      assert.ok(Math.abs(heightWeight(tile, 0.4 - d) - heightWeight(tile, 0.4 + d)) < 1e-9,
        `expected symmetric weight at distance ${d}`);
    }
  });

  it('is height-neutral (weight 1 everywhere) when the tile has no peak', async function () {
    const { heightWeight } = await import('../src/wavemap.mjs');
    for (const tile of [{}, { constraint: {} }]) {
      for (const h of [0, 0.25, 0.5, 0.75, 1]) {
        assert.strictEqual(heightWeight(tile, h), 1, `expected neutral weight 1 at h=${h}`);
      }
    }
  });
});
