/**
 * ESM module version of tiles data.
 * Exports `Tiles` and `Colors` for import by ES modules.
 * This is a straightforward port of `tiles.js` into a module export.
 */

// ...land and chip tile definitions (ported from tiles.js)
const LandTiles = [
    {
        image: [
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' ']],
        probability: 10
    },
    {
        image: [
            [' ', ' ', ' ', ' ', ' '],
            [' ', '@', '@', '@', ' '],
            [' ', '@', '@', '@', ' '],
            [' ', '@', '@', '@', ' '],
            [' ', ' ', ' ', ' ', ' ']],
        probability: 0.05
    },
    {
        image: [
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' '],
            ['#', '#', '#', ' ', ' '],
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' ']],
    },
    {
        image: [
            [' ', ' ', '#', ' ', ' '],
            [' ', ' ', '#', ' ', ' '],
            ['#', '#', '#', ' ', ' '],
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' ']],
        probability: 1.5
    },
    {
        image: [
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' '],
            ['#', '#', '#', '#', '#'],
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' ']],
        probability: 1.5
    },
    {
        image: [
            [' ', ' ', '#', ' ', ' '],
            [' ', ' ', '#', ' ', ' '],
            ['#', '#', '#', '#', '#'],
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' ']],
        probability: 1
    },
    {
        image: [
            [' ', ' ', '#', ' ', ' '],
            [' ', ' ', '#', ' ', ' '],
            ['#', '#', '#', '#', '#'],
            [' ', ' ', '#', ' ', ' '],
            [' ', ' ', '#', ' ', ' ']],
        probability: 1
    },
    {
        image: [
            [' ', ' ', '#', ' ', ' '],
            [' ', ' ', '#', ' ', ' '],
            [' ', ' ', '#', ' ', ' '],
            ['@', '@', '@', '@', '@'],
            ['@', '@', '@', '@', '@']],
            constraint: { height: 0.85 }
    },
    {
        image: [
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' '],
            ['@', '@', '@', '@', '@'],
            ['@', '@', '@', '@', '@']],
            constraint: { height: 0.85 }
    },
    {
        image: [
            ['@', '@', ' ', ' ', ' '],
            ['@', '@', ' ', ' ', ' '],
            ['@', '@', '@', ' ', ' '],
            ['@', '@', '@', '@', '@'],
            ['@', '@', '@', '@', '@']],
            constraint: { height: 0.85 }
    },
    {
        image: [
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' '],
            ['@', ' ', ' ', ' ', ' '],
            ['@', '@', ' ', ' ', ' ']],
            constraint: { height: 0.85 }
    },
    {
        image: [
            ['@', '@', '@', '@', '@'],
            ['@', '@', '@', '@', '@'],
            ['@', '@', '@', '@', '@'],
            ['@', '@', '@', '@', '@'],
            ['@', '@', '@', '@', '@']],
            constraint: { height: 0.85 }
    },
    {
        image: [
            ['~', '~', '~', '~', '~'],
            ['~', '~', '~', '~', '~'],
            ['~', '~', '~', '~', '~'],
            ['~', '~', '~', '~', '~'],
            ['~', '~', '~', '~', '~']],
            probability: 1,
            constraint: { height: 0.1 }
    },
    {
        image: [
            [' ', ' ', ' ', ' ', ' '],
            ['~', ' ', '~', ' ', '~'],
            ['~', '~', '~', '~', '~'],
            ['~', '~', '~', '~', '~'],
            ['~', '~', '~', '~', '~']],
            constraint: { height: 0.1 }
    },
    {
        image: [
            [' ', ' ', ' ', ' ', ' '],
            ['~', '~', '~', ' ', ' '],
            ['~', '~', '~', '~', ' '],
            ['~', '~', '~', '~', ' '],
            ['~', '~', '~', '~', ' ']],
            constraint: { height: 0.1 }
    },
    {
        image: [
            ['~', '~', '~', '~', ' '],
            ['~', '~', '~', '~', '~'],
            ['~', '~', '~', '~', '~'],
            ['~', '~', '~', '~', '~'],
            ['~', '~', '~', '~', '~']],
            constraint: { height: 0.1 }
    },
    {
        image: [
            [' ', '~', '~', '~', ' '],
            ['~', '~', '~', '~', '~'],
            ['~', '~', '~', '~', '~'],
            ['~', '~', '~', '~', '~'],
            ['~', '~', '~', '~', '~']],
        probability: 0.2,
            constraint: { height: 0.1 }
    },
];

const LandColors = {
    ' ': '#1ea54c', // Grass / green
    '#': '#968a81', // Path / brown
    '@': '#1f1f1f', // Wall / black
    '~': '#1799ea', // water / blue
    'X': '#764463', // Red tile
    'default': '#ccc' // Default color for undefined tiles
};

const ChipTiles = [
    {
        image: [
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' ']],
        probability: 10
    },
    {
        image: [
            [' ', ' ', '#', ' ', ' '],
            [' ', '#', ' ', ' ', ' '],
            ['#', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' ']],
            probability: 0.5
    },
    {
        image: [
            [' ', ' ', '#', ' ', ' '],
            [' ', '#', ' ', ' ', ' '],
            ['#', ' ', ' ', ' ', '#'],
            [' ', ' ', ' ', '#', ' '],
            [' ', ' ', '#', ' ', ' ']],
    },
    {
        image: [
            [' ', ' ', '#', ' ', ' '],
            [' ', ' ', '#', ' ', ' '],
            ['#', '#', '#', '#', '#'],
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' ']],
    },
    {
        image: [
            [' ', ' ', '#', ' ', ' '],
            [' ', ' ', '#', ' ', ' '],
            ['#', '#', '#', '#', '#'],
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' ']],
    },
    {
        image: [
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', 'X', ' ', ' '],
            ['#', 'X', 'X', 'X', ' '],
            [' ', ' ', 'X', ' ', ' '],
            [' ', ' ', ' ', ' ', ' ']],
    },
    {
        image: [
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', 'X', ' ', ' '],
            ['X', 'X', 'X', 'X', '#'],
            [' ', ' ', 'X', ' ', ' '],
            [' ', ' ', ' ', ' ', ' ']],
    },
    {
        image: [
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' '],
            ['X', 'X', 'X', 'X', 'X'],
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' ']],
    },
    {
        image: [
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', 'X', ' ', ' '],
            ['X', 'X', 'X', 'X', ' '],
            [' ', ' ', 'X', ' ', ' '],
            [' ', ' ', ' ', ' ', ' ']],
    },
    {
        image: [
            [' ', ' ', '#', ' ', ' '],
            [' ', ' ', '#', ' ', ' '],
            ['X', 'X', 'X', 'X', 'X'],
            [' ', ' ', '#', ' ', ' '],
            [' ', ' ', '#', ' ', ' ']],
    },
    {
        image: [
            ['@', '@', ' ', ' ', ' '],
            ['@', '@', ' ', ' ', ' '],
            ['@', '@', 'X', '#', '#'],
            ['@', '@', ' ', ' ', ' '],
            ['@', '@', ' ', ' ', ' ']],
            probability: 2,
    },
    {
        name: 'corner',
        image: [
            ['@', '@', ' ', ' ', ' '],
            ['@', '@', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' ']],
            constraint: {
                forbid: 'corner',
            },
            probability: 1,
    },
    {
            image: [
            ['@', '@', '@', '@', '@'],
            ['@', '@', '@', '@', '@'],
            ['@', '@', '@', '@', '@'],
            ['@', '@', '@', '@', '@'],
            ['@', '@', '@', '@', '@']],
    },
];

const ChipColors = {
    ' ': '#1ea54c',
    '#': '#968a81',
    '@': '#1f1f1f',
    '~': '#1799ea',
    'X': '#764463',
    'default': '#ccc'
};

// Author a 5x5 tile as visual rows (row-major, top-to-bottom, left-to-right)
// and transpose to the engine's column-major image[x][y] storage. Keeps tile
// art readable and prevents the row/column confusion that mis-orients edges.
function fromRows(rows) {
    const g = rows.map(r => r.split(''));
    const img = [];
    for (let x = 0; x < 5; x++) { img[x] = []; for (let y = 0; y < 5; y++) img[x][y] = g[y][x]; }
    return img;
}

// Shapes on a boundary between a lower terrain 'L' and a higher terrain 'H',
// authored as readable 5x5 text blocks. The higher terrain appears only as a
// thin 1px accent on the lower block, so transitions read as fine coastlines.
// Only one representative per shape is written; GenerateTiles rotates and flips
// each into its other orientations. Each tile's peak height is derived from its
// pixel mix (see tileHeight), so mixed tiles land between the two solid peaks.
const BOUNDARY_SHAPES = [
    { role: 'lo', rows: ['LLLLL',
                         'LLLLL',
                         'LLLLL',
                         'LLLLL',
                         'LLLLL'] },
    { role: 'hi', rows: ['HHHHH',
                         'HHHHH',
                         'HHHHH',
                         'HHHHH',
                         'HHHHH'] },
    { role: 'edge', rows: ['HHHHH',   // 1px line of higher band along the top
                           'LLLLL',
                           'LLLLL',
                           'LLLLL',
                           'LLLLL'], probability: 1 },
    { role: 'innercorner', rows: ['HHHHH',   // 1px higher band wrapping the top-left
                             'HHHHL',
                             'HHLLL',
                             'HHLLL',
                             'HLLLL'], probability: 0.8 },
    { role: 'corner', rows: ['HLLLL',   // 1px higher band wrapping the top-left
                             'LLLLL',
                             'LLLLL',
                             'LLLLL',
                             'LLLLL'], probability: 0.9 },
];

// Peak (most-probable) height per terrain char. A cell whose height equals a
// tile's peak gives that tile full weight; see heightWeight in wavemap.mjs.
const TerrainHeights = { '_': 0, '~': 0.1, '.': 0.4, '#': 0.6, '-': 0.9, '*': 1.2 };

// A tile's peak height is the pixel-area-weighted average of its terrains'
// peak heights, e.g. 5 water + 20 beach -> (5*0.1 + 20*0.4)/25 = 0.34.
function tileHeight(image, heights) {
    let sum = 0, count = 0;
    for (const col of image) for (const ch of col) { sum += heights[ch] ?? 0; count++; }
    return count ? sum / count : 0;
}

// Stamp the boundary shapes onto a concrete terrain pair ('L' -> lo, 'H' -> hi)
// and give each tile a single peak height computed from its pixel mix.
function boundaryTiles(lo, hi, heights) {
    return BOUNDARY_SHAPES.map(shape => {
        const rows = shape.rows.map(r => r.split('').map(c => (c === 'H' ? hi : lo)).join(''));
        const image = fromRows(rows);
        return { image, probability: shape.probability ?? 1, constraint: { height: tileHeight(image, heights) } };
    });
}

// Height-ranked terrains: water (low) -> beach (mid) -> land (high). Two
// boundaries (water|beach, beach|land); mixed tiles get intermediate peaks.
const HeightTiles = [
    ...boundaryTiles('_', '~', TerrainHeights),
    ...boundaryTiles('~', '.', TerrainHeights),
    ...boundaryTiles('.', '#', TerrainHeights),
    ...boundaryTiles('#', '-', TerrainHeights),
    ...boundaryTiles('-', '*', TerrainHeights),
];

const HeightColors = {
    '_': '#2613a3',
    '~': '#1799ea',
    '.': '#e6d28a',
    '#': '#4a8a3a',
    '-': '#aaa',
    '*': '#d9f6ff',
    'default': '#ccc'
};

const Colors = HeightColors;
const Tiles = HeightTiles;

export { Tiles, Colors, TerrainHeights };
