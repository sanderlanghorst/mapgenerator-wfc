const assert = require('assert');

// Surgical reproduction of the propagation cascade lock. The mechanism:
//
//   When a cell is picked to a solid tile, propagation rebuilds neighbour
//   wave maps using ONLY tiles whose edges match the picked tile (hard
//   adjacency rule). If the heightmap-correct tile for the neighbour has
//   non-matching edges, it's removed entirely from the neighbour's wave map
//   — so even though the height bias would prefer it, it can never be
//   selected. The cell ends up with whatever low-weight neighbour-compatible
//   tiles remain, regardless of heightmap.
//
// Setup: 1-column, 3-row strip — heightmap demands land at top, beach in the
// middle, water at the bottom. Pick the middle to solid beach. Assert the
// top cell loses solid land from its wave map and the bottom loses solid
// water — the lock has happened.

describe('wavemap propagation cascade lock (cjs, regression target)', function () {
  let solidId; // ids of the three solid tiles in HeightTiles
  let bands;   // band per tile id, for sanity assertions

  async function setup() {
    const { Random } = await import('../src/random.mjs');
    const { GenerateTiles, GenerateChancesFromTiles } = await import('../src/generation.mjs');
    const { WaveMap } = await import('../src/wavemap.mjs');
    const { Tiles } = await import('../src/tiles.mjs');

    const tiles = GenerateTiles(Tiles);
    const chances = GenerateChancesFromTiles(tiles);

    // Find the three solid tiles by their image (uniform character grid).
    solidId = { water: -1, beach: -1, land: -1 };
    bands = new Map();
    for (const [id, t] of tiles) {
      const ch = t.image[0][0];
      const allSame = t.image.every(col => col.every(c => c === ch));
      bands.set(id, {
        lo: t.constraint?.minHeight ?? 0,
        hi: t.constraint?.maxHeight ?? 1,
        ch,
      });
      if (!allSame) continue;
      if (ch === '~' && solidId.water === -1) solidId.water = id;
      else if (ch === '.' && solidId.beach === -1) solidId.beach = id;
      else if (ch === '#' && solidId.land === -1) solidId.land = id;
    }
    assert.notStrictEqual(solidId.water, -1, 'expected a solid water tile in HeightTiles');
    assert.notStrictEqual(solidId.beach, -1, 'expected a solid beach tile');
    assert.notStrictEqual(solidId.land, -1, 'expected a solid land tile');

    // 1-column strip, 3 rows: top = land-band, mid = beach-band, bottom = water-band.
    const cols = 1, rows = 3;
    const heightmap = [[0.90, 0.40, 0.05]]; // [x][y]
    const rng = new Random('cascade-lock-strip');
    const wm = new WaveMap(rows, cols, tiles, chances, heightmap, rng);
    return { wm, tiles, heightmap };
  }

  it('init bias picks the heightmap-correct argmax in every cell', async function () {
    const { wm } = await setup();

    const top = wm.GetChances(0, 0); // h=0.90 → land
    const mid = wm.GetChances(0, 1); // h=0.40 → beach
    const bot = wm.GetChances(0, 2); // h=0.05 → water

    assert.strictEqual(argmax(top), solidId.land,
      `top cell (h=0.90) argmax should be solid land (id ${solidId.land})`);
    assert.strictEqual(argmax(mid), solidId.beach,
      `mid cell (h=0.40) argmax should be solid beach (id ${solidId.beach})`);
    assert.strictEqual(argmax(bot), solidId.water,
      `bottom cell (h=0.05) argmax should be solid water (id ${solidId.water})`);
  });

  it('after Fix(mid, beach), neighbours lose their heightmap-correct solid via hard adjacency', async function () {
    const { wm } = await setup();

    // Pre-condition: both neighbours currently have their heightmap-correct
    // solid as a positive entry in the wave map.
    assert.ok(wm.GetChances(0, 0).get(solidId.land) > 0,
      'pre-Fix: top cell should have solid land in its wave map');
    assert.ok(wm.GetChances(0, 2).get(solidId.water) > 0,
      'pre-Fix: bottom cell should have solid water in its wave map');

    // Force the middle cell to solid beach (mimicking a typical Pick result).
    wm.Fix(0, 1, solidId.beach);

    // Solid land's bottom edge is '#####'. Beach's top edge is '.....'. They
    // don't match → adjacency removes solid land from the top cell entirely.
    const top = wm.GetChances(0, 0);
    assert.ok(!top.has(solidId.land) || top.get(solidId.land) === 0,
      `top cell (h=0.90, "wants land") must NOT have solid land after Fix — ` +
      `adjacency excludes it. Got prob ${top.get(solidId.land)}`);

    // Symmetric: solid water's top edge is '~~~~~', beach's bottom is '.....'
    // — also excluded.
    const bot = wm.GetChances(0, 2);
    assert.ok(!bot.has(solidId.water) || bot.get(solidId.water) === 0,
      `bottom cell (h=0.05, "wants water") must NOT have solid water after Fix — ` +
      `adjacency excludes it. Got prob ${bot.get(solidId.water)}`);
  });

  it('after Fix(mid, beach), the top cell argmax is wrong vs. heightmap', async function () {
    const { wm, heightmap } = await setup();
    wm.Fix(0, 1, solidId.beach);

    const topId = argmax(wm.GetChances(0, 0));
    const botId = argmax(wm.GetChances(0, 2));
    const topBand = bands.get(topId);
    const botBand = bands.get(botId);

    // Heightmap[0][0] = 0.90 → demands the land band [0.6, 1.0]. Currently
    // the cascade picks something else (whichever beach-compatible tile has
    // the highest weight at h=0.90 — a beach-land shore variant or a solid
    // beach), so its band excludes 0.9.
    const topH = heightmap[0][0];
    assert.ok(!(topH >= topBand.lo && topH <= topBand.hi),
      `BUG CAPTURED: top cell h=${topH} ended up with tile id ${topId} ` +
      `(band [${topBand.lo},${topBand.hi}], char '${topBand.ch}') — its band excludes the cell's height.`);

    const botH = heightmap[0][2];
    assert.ok(!(botH >= botBand.lo && botH <= botBand.hi),
      `BUG CAPTURED: bottom cell h=${botH} ended up with tile id ${botId} ` +
      `(band [${botBand.lo},${botBand.hi}], char '${botBand.ch}') — its band excludes the cell's height.`);
  });
});

function argmax(waveMap) {
  let bestId = -1, bestP = -Infinity;
  for (const [tid, p] of waveMap) if (p > bestP) { bestP = p; bestId = tid; }
  return bestId;
}
