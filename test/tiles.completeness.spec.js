const assert = require('assert');

// A "proper" terrain tileset must be adjacency-complete: after expansion, every
// tile on every side must have at least one compatible neighbour. A side with
// zero compatible neighbours is a dead edge — a latent lock, because a cell
// forced to that tile can never resolve that side unless it lands on the map
// border. This test fails on an incomplete set (seams without corners) and
// passes once the corner model closes every edge.

describe('HeightTiles completeness (cjs)', function () {
  const Directions = ['top', 'right', 'bottom', 'left'];

  it('every tile has a compatible neighbour on every side (no dead edges)', async function () {
    const { GenerateTiles, GenerateChancesFromTiles } = await import('../src/generation.mjs');
    const { Tiles } = await import('../src/tiles.mjs');

    const tiles = GenerateTiles(Tiles);
    const chances = GenerateChancesFromTiles(tiles);

    const dead = [];
    for (const [id] of tiles) {
      for (const dir of Directions) {
        const options = chances.get(id)[dir];
        if (!options || options.size === 0) dead.push({ id, dir });
      }
    }
    assert.strictEqual(dead.length, 0,
      `${dead.length} dead edges (tile side with no compatible neighbour):\n` +
      dead.slice(0, 20).map(d => `  tile ${d.id} has no neighbour on '${d.dir}'`).join('\n'));
  });
});
