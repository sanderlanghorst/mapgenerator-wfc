// Reproduces what the demo runs (mapCols=20, mapRows=14) and prints the
// heightmap + collapsed tile grid side by side. For inspecting why the visual
// shows banding when the heightmap doesn't.
import { Random } from '../src/random.mjs';
import { GenerateTiles, GenerateChancesFromTiles } from '../src/generation.mjs';
import { generateHeightmap } from '../src/heightmap.mjs';
import { WaveMap } from '../src/wavemap.mjs';
import { Tiles } from '../src/tiles.mjs';

const seed = process.argv[2] ?? '';
const cols = 20, rows = 14;
const rng = new Random(seed);
const tiles = GenerateTiles(Tiles);
const chances = GenerateChancesFromTiles(tiles);
const heightmap = generateHeightmap(cols, rows, rng);
const wm = new WaveMap(rows, cols, tiles, chances, heightmap, rng);

// Mimic main.js: fix center first
const cx = Math.floor(cols / 2), cy = Math.floor(rows / 2);
wm.Pick(cx, cy);
let safety = 0;
while (true) {
    const m = wm.GetMostCertain();
    if (!m || safety++ > cols * rows * 10) break;
    wm.Pick(m.x, m.y);
}

function tileChar(id) {
    if (id === undefined) return '?';
    const t = tiles.get(id);
    // Use top-left character of image as a single-char view (image is column-major: image[0][0])
    return t.image[0][0];
}
function bandTag(id) {
    if (id === undefined) return '?';
    const t = tiles.get(id);
    const lo = t.constraint?.minHeight ?? 0;
    const hi = t.constraint?.maxHeight ?? 1;
    return `${lo}-${hi}`;
}

console.log(`seed=${JSON.stringify(seed)} cols=${cols} rows=${rows}`);
console.log('\nheightmap (3-decimal):');
let header = '     '; for (let x = 0; x < cols; x++) header += `  c${String(x).padStart(2, '0')}`; console.log(header);
for (let y = 0; y < rows; y++) {
    let s = `r${String(y).padStart(2, '0')}: `;
    for (let x = 0; x < cols; x++) s += '  ' + heightmap[x][y].toFixed(3);
    console.log(s);
}

console.log('\ncollapsed grid (top-left char of each tile):');
for (let y = 0; y < rows; y++) {
    let s = `r${String(y).padStart(2, '0')}: `;
    for (let x = 0; x < cols; x++) {
        const m = wm.GetChances(x, y);
        const id = (m.size === 1) ? m.keys().next().value : undefined;
        s += ` ${tileChar(id)} `;
    }
    console.log(s);
}

console.log('\ncollapsed grid (tile id):');
for (let y = 0; y < rows; y++) {
    let s = `r${String(y).padStart(2, '0')}: `;
    for (let x = 0; x < cols; x++) {
        const m = wm.GetChances(x, y);
        const id = (m.size === 1) ? m.keys().next().value : -1;
        s += String(id).padStart(3, ' ');
    }
    console.log(s);
}

console.log('\nbands per cell:');
for (let y = 0; y < rows; y++) {
    let s = `r${String(y).padStart(2, '0')}: `;
    for (let x = 0; x < cols; x++) {
        const m = wm.GetChances(x, y);
        const id = (m.size === 1) ? m.keys().next().value : undefined;
        s += ` ${bandTag(id).padEnd(7)}`;
    }
    console.log(s);
}
