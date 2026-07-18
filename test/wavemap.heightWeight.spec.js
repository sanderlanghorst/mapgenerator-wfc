const assert = require('assert');

// Direct unit tests for the soft-bias trapezoid: full weight inside
// [minHeight, maxHeight], linear ramp to HEIGHT_FLOOR over HEIGHT_FALLOFF
// distance outside, clamped at floor.

describe('heightWeight (cjs)', function () {
  it('returns 1 anywhere inside the band', async function () {
    const { heightWeight } = await import('../src/wavemap.mjs');
    const tile = { constraint: { minHeight: 0.2, maxHeight: 0.6 } };
    for (const h of [0.2, 0.3, 0.4, 0.5, 0.6]) {
      assert.strictEqual(heightWeight(tile, h), 1, `expected 1 at h=${h}`);
    }
  });

  it('returns HEIGHT_FLOOR once distance reaches HEIGHT_FALLOFF', async function () {
    const { heightWeight, HEIGHT_FLOOR, HEIGHT_FALLOFF } = await import('../src/wavemap.mjs');
    const tile = { constraint: { minHeight: 0.2, maxHeight: 0.6 } };
    // Below band, exactly at falloff edge
    assert.strictEqual(heightWeight(tile, 0.2 - HEIGHT_FALLOFF), HEIGHT_FLOOR);
    // Below band, well past falloff
    assert.strictEqual(heightWeight(tile, 0), HEIGHT_FLOOR);
    // Above band, exactly at falloff edge
    assert.strictEqual(heightWeight(tile, 0.6 + HEIGHT_FALLOFF), HEIGHT_FLOOR);
    // Above band, well past falloff
    assert.strictEqual(heightWeight(tile, 1), HEIGHT_FLOOR);
  });

  it('ramps linearly from 1 to HEIGHT_FLOOR across the falloff zone', async function () {
    const { heightWeight, HEIGHT_FLOOR, HEIGHT_FALLOFF } = await import('../src/wavemap.mjs');
    const tile = { constraint: { minHeight: 0.2, maxHeight: 0.6 } };
    // Halfway through the falloff below the band: weight should be midpoint
    // between 1 and floor.
    const halfwayBelow = 0.2 - HEIGHT_FALLOFF / 2;
    const expectedMid = 0.55;
    assert.ok(Math.abs(heightWeight(tile, halfwayBelow) - expectedMid) < 1e-9,
      `expected ~${expectedMid} at h=${halfwayBelow}, got ${heightWeight(tile, halfwayBelow)}`);
    // Halfway through the falloff above the band: same midpoint
    const halfwayAbove = 0.6 + HEIGHT_FALLOFF / 2;
    assert.ok(Math.abs(heightWeight(tile, halfwayAbove) - expectedMid) < 1e-9,
      `expected ~${expectedMid} at h=${halfwayAbove}, got ${heightWeight(tile, halfwayAbove)}`);
  });

  it('is monotone decreasing as you move away from the band on either side', async function () {
    const { heightWeight } = await import('../src/wavemap.mjs');
    const tile = { constraint: { minHeight: 0.2, maxHeight: 0.6 } };
    // below band
    let prev = heightWeight(tile, 0.2);
    for (let h = 0.19; h >= 0; h -= 0.01) {
      const w = heightWeight(tile, h);
      assert.ok(w <= prev + 1e-12, `not monotone below band at h=${h}: ${w} > prev ${prev}`);
      prev = w;
    }
    // above band
    prev = heightWeight(tile, 0.6);
    for (let h = 0.61; h <= 1; h += 0.01) {
      const w = heightWeight(tile, h);
      assert.ok(w <= prev + 1e-12, `not monotone above band at h=${h}: ${w} > prev ${prev}`);
      prev = w;
    }
  });

  it('treats a zero-width band as a single peak', async function () {
    const { heightWeight, HEIGHT_FLOOR, HEIGHT_FALLOFF } = await import('../src/wavemap.mjs');
    const tile = { constraint: { minHeight: 0.5, maxHeight: 0.5 } };
    assert.strictEqual(heightWeight(tile, 0.5), 1, 'peak at exact boundary');
    // distance HEIGHT_FALLOFF either side hits the floor
    assert.strictEqual(heightWeight(tile, 0.5 - HEIGHT_FALLOFF), HEIGHT_FLOOR);
    assert.strictEqual(heightWeight(tile, 0.5 + HEIGHT_FALLOFF), HEIGHT_FLOOR);
    // halfway up the ramp
    const w = heightWeight(tile, 0.5 - HEIGHT_FALLOFF / 2);
    const expectedMid = 1 - 0.5 * (1 - HEIGHT_FLOOR);
    assert.ok(Math.abs(w - expectedMid) < 1e-9, `expected ~${expectedMid}, got ${w}`);
  });

  it('defaults missing constraint to the full [0, 1] band → weight 1 everywhere', async function () {
    const { heightWeight } = await import('../src/wavemap.mjs');
    const noConstraint = {};
    const emptyConstraint = { constraint: {} };
    for (const h of [0, 0.25, 0.5, 0.75, 1]) {
      assert.strictEqual(heightWeight(noConstraint, h), 1, `noConstraint at h=${h}`);
      assert.strictEqual(heightWeight(emptyConstraint, h), 1, `emptyConstraint at h=${h}`);
    }
  });

  it('uses default 0 for missing minHeight and 1 for missing maxHeight', async function () {
    const { heightWeight } = await import('../src/wavemap.mjs');
    const onlyMax = { constraint: { maxHeight: 0.3 } };
    // [0, 0.3]: full weight in band, ramp above
    assert.strictEqual(heightWeight(onlyMax, 0), 1);
    assert.strictEqual(heightWeight(onlyMax, 0.3), 1);
    assert.ok(heightWeight(onlyMax, 0.5) < 1);

    const onlyMin = { constraint: { minHeight: 0.7 } };
    // [0.7, 1]: full weight in band, ramp below
    assert.strictEqual(heightWeight(onlyMin, 0.7), 1);
    assert.strictEqual(heightWeight(onlyMin, 1), 1);
    assert.ok(heightWeight(onlyMin, 0.5) < 1);
  });
});
