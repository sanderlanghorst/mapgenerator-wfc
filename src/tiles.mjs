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
            constraint: { minHeight: 0.7, maxHeight: 1 }
    },
    {
        image: [
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' '],
            ['@', '@', '@', '@', '@'],
            ['@', '@', '@', '@', '@']],
            constraint: { minHeight: 0.7, maxHeight: 1 }
    },
    {
        image: [
            ['@', '@', ' ', ' ', ' '],
            ['@', '@', ' ', ' ', ' '],
            ['@', '@', '@', ' ', ' '],
            ['@', '@', '@', '@', '@'],
            ['@', '@', '@', '@', '@']],
            constraint: { minHeight: 0.7, maxHeight: 1 }
    },
    {
        image: [
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' '],
            [' ', ' ', ' ', ' ', ' '],
            ['@', ' ', ' ', ' ', ' '],
            ['@', '@', ' ', ' ', ' ']],
            constraint: { minHeight: 0.7, maxHeight: 1 }
    },
    {
        image: [
            ['@', '@', '@', '@', '@'],
            ['@', '@', '@', '@', '@'],
            ['@', '@', '@', '@', '@'],
            ['@', '@', '@', '@', '@'],
            ['@', '@', '@', '@', '@']],
            constraint: { minHeight: 0.7, maxHeight: 1 }
    },
    {
        image: [
            ['~', '~', '~', '~', '~'],
            ['~', '~', '~', '~', '~'],
            ['~', '~', '~', '~', '~'],
            ['~', '~', '~', '~', '~'],
            ['~', '~', '~', '~', '~']],
            probability: 1,
            constraint: { minHeight: 0, maxHeight: 0.2 }
    },
    {
        image: [
            [' ', ' ', ' ', ' ', ' '],
            ['~', ' ', '~', ' ', '~'],
            ['~', '~', '~', '~', '~'],
            ['~', '~', '~', '~', '~'],
            ['~', '~', '~', '~', '~']],
            constraint: { minHeight: 0, maxHeight: 0.2 }
    },
    {
        image: [
            [' ', ' ', ' ', ' ', ' '],
            ['~', '~', '~', ' ', ' '],
            ['~', '~', '~', '~', ' '],
            ['~', '~', '~', '~', ' '],
            ['~', '~', '~', '~', ' ']],
            constraint: { minHeight: 0, maxHeight: 0.2 }
    },
    {
        image: [
            ['~', '~', '~', '~', ' '],
            ['~', '~', '~', '~', '~'],
            ['~', '~', '~', '~', '~'],
            ['~', '~', '~', '~', '~'],
            ['~', '~', '~', '~', '~']],
            constraint: { minHeight: 0, maxHeight: 0.2 }
    },
    {
        image: [
            [' ', '~', '~', '~', ' '],
            ['~', '~', '~', '~', '~'],
            ['~', '~', '~', '~', '~'],
            ['~', '~', '~', '~', '~'],
            ['~', '~', '~', '~', '~']],
        probability: 0.2,
            constraint: { minHeight: 0, maxHeight: 0.2 }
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

// Shapes of the tiles that sit on a boundary between a lower band 'L' and a
// higher band 'H', authored as readable 5x5 text blocks. Only one
// representative per shape is written; GenerateTiles rotates and flips each
// into its missing orientations. Together the solid, seam, corner, notch and
// diagonal cover every corner configuration, so a boundary built from them is
// adjacency-complete (any way the coastline turns has a matching tile).
//   role: 'lo'  -> pure lower band     'hi' -> pure higher band
//         'mix' -> straddles the boundary height (preferred where bands meet)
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
    { role: 'mix', rows: ['LLLHH',   // seam: lower-left meets higher-right
                          'LLLHH',
                          'LLLHH',
                          'LLLHH',
                          'LLLHH'] },
    { role: 'mix', rows: ['LLLHH',   // corner: higher only in the top-right
                          'LLLHH',
                          'LLLHH',
                          'LLLLL',
                          'LLLLL'] },
    { role: 'mix', rows: ['HHHHH',   // notch: lower only in the bottom-left
                          'HHHHH',
                          'HHHHH',
                          'LLLHH',
                          'LLLHH'] },
    { role: 'mix', rows: ['HHHLL',   // diagonal: higher on the anti-diagonal
                          'HHHLL',
                          'HHHLL',
                          'LLLHH',
                          'LLLHH'] },
];

// Stamp the boundary shapes onto a concrete band pair: 'L' -> lo char, 'H' ->
// hi char, with the role deciding the height constraint.
function boundaryTiles(lo, hi, bandLo, bandHi, straddle) {
    return BOUNDARY_SHAPES.map(shape => {
        const rows = shape.rows.map(r => r.split('').map(c => (c === 'H' ? hi : lo)).join(''));
        const constraint = shape.role === 'lo' ? bandLo : shape.role === 'hi' ? bandHi : straddle;
        return { image: fromRows(rows), probability: 1, constraint };
    });
}

// Height-banded tileset: water (low) -> beach (mid) -> land (high). Two
// boundaries (water|beach, beach|land) built from the shapes above.
const WATER = { minHeight: 0,   maxHeight: 0.2 };
const BEACH = { minHeight: 0.2, maxHeight: 0.6 };
const LAND  = { minHeight: 0.6, maxHeight: 1   };
const HeightTiles = [
    ...boundaryTiles('~', '.', WATER, BEACH, { minHeight: 0.1, maxHeight: 0.3 }),
    ...boundaryTiles('.', '#', BEACH, LAND,  { minHeight: 0.5, maxHeight: 0.7 }),
];

const HeightColors = {
    '~': '#1799ea',
    '.': '#e6d28a',
    '#': '#4a8a3a',
    'default': '#ccc'
};

const Colors = HeightColors;
const Tiles = HeightTiles;

export { Tiles, Colors };
