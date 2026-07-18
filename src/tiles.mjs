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

// A 5x5 tile from its four corner terrains. Each pixel takes the terrain of
// its quadrant (the middle row/column leans to top/left). Because an edge is
// then determined solely by the two corners on that side, edge-equality
// reduces to corner-agreement: two tiles fit iff their shared corners match.
function cornerTile(tl, tr, bl, br) {
    const rows = [];
    for (let y = 0; y < 5; y++) {
        let row = '';
        for (let x = 0; x < 5; x++) {
            const left = x <= 2, top = y <= 2;
            row += top ? (left ? tl : tr) : (left ? bl : br);
        }
        rows.push(row);
    }
    return fromRows(rows);
}

// Every corner combination of two adjacent bands (lo, hi): solids, straight
// seams, and corners all fall out of the 16 cases. This makes the boundary
// adjacency-complete — any way the coastline turns has a valid tile, so no 2D
// configuration can lock. Solids carry their pure band; mixed tiles straddle
// the boundary height so the soft bias prefers them where the bands meet.
function boundaryTiles(lo, hi, bandLo, bandHi, straddle) {
    const out = [];
    for (let m = 0; m < 16; m++) {
        const c = [0, 1, 2, 3].map(i => ((m >> i) & 1) ? hi : lo);
        const distinct = new Set(c);
        const constraint = distinct.size === 1 ? (c[0] === lo ? bandLo : bandHi) : straddle;
        out.push({ image: cornerTile(c[0], c[1], c[2], c[3]), probability: 1, constraint });
    }
    return out;
}

// Height-banded tileset: water (low) -> beach (mid) -> land (high), built from
// the corner model above so both boundaries are complete (seams + corners).
// GenerateTiles further rotates/flips the art; dedupe collapses duplicates.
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
