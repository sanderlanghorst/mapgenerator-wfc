import { Directions, Opposites } from './constants.mjs';

// Soft height bias on tile probability. A tile has a single peak (most-probable)
// height: weight is 1 when the cell's height equals the peak and eases STRICTLY
// monotonically toward (but never down to) HEIGHT_FLOOR as the cell height moves
// away — no flat region and never 0, so a tile whose peak is closer to the cell
// height is always preferred. Tiles with no peak (e.g. non-height tilesets) are
// height-neutral (weight 1 everywhere). HEIGHT_FALLOFF is the distance at which
// the weight has dropped halfway to the floor; HEIGHT_FLOOR is the asymptote it
// approaches but never reaches.
export const HEIGHT_FLOOR = 0.05;
export const HEIGHT_FALLOFF = 0.05;
export function heightWeight(tile, height) {
    const peak = tile.constraint?.height;
    if (peak === undefined) return 1;
    const dist = Math.abs(height - peak);
    return HEIGHT_FLOOR + (1 - HEIGHT_FLOOR) / (1 + (dist / HEIGHT_FALLOFF) ** 2);
}

function WeightedRandom(items, probabilities, temperature = 1, rng) {
    if (temperature <= 0) throw new Error('Temperature must be greater than 0');
    const filtered = items.map((item, idx) => ({ item, prob: probabilities[idx] })).filter(({ prob }) => prob > 0);
    if (!filtered.length) throw new Error('No items with non-zero probability to select from.');
    const filteredItems = filtered.map(f => f.item);
    const filteredProbabilities = filtered.map(f => f.prob);
    const adjusted = filteredProbabilities.map(p => Math.pow(p, 1 / temperature));
    const total = adjusted.reduce((s,p)=>s+p,0);
    const norm = adjusted.map(p => p/total);
    const r = rng.Next();
    let c = 0; for (let i=0;i<filteredItems.length;i++){ c+=norm[i]; if(r<c) return filteredItems[i]; }
}

function Normalize(map) {
    let total = 0; for (const v of map.values()) total += v;
    if (total > 0) { for (const [k,v] of map) { map.set(k, v/total); } }
}

function UpdateProbabilities(x, y) {
    const thisMap = this.wave[x][y];
    if (thisMap.size == 1 && thisMap.values().next().value == 1) return false;
    const neighbors = [ this.wave[x]?.[y-1], this.wave[x+1]?.[y], this.wave[x]?.[y+1], this.wave[x-1]?.[y] ];
    const mappedNeighbors = neighbors.map((n,i)=>({m:n,dir:Opposites[Directions[i]]})).filter(n=>n?.m!==undefined);
    const height = this.heightmap[x][y];
    const snapshot = JSON.stringify(Array.from(thisMap));
    const neighborChances = new Map();
    for (const { m, dir } of mappedNeighbors) {
        const sub = new Map();
        for (const [n] of m) {
            const chances = this.chances.get(n)[dir];
            for (const [cTileId, chance] of chances) {
                let tileChance = sub.get(cTileId) || { number:0, totalChance:0 };
                tileChance.number++; tileChance.totalChance += chance; sub.set(cTileId, tileChance);
            }
        }
        for (const [tId, tileChance] of sub) {
            if (!neighborChances.has(tId)) neighborChances.set(tId, { number:0, totalChance:0 });
            const existing = neighborChances.get(tId);
            existing.number += 1;
            existing.totalChance += (tileChance.totalChance / tileChance.number);
        }
    }
    thisMap.clear();
    for (const [tId, tileChance] of neighborChances) {
        tileChance.totalChance = tileChance.totalChance / tileChance.number;
        if (tileChance.totalChance > 0 && tileChance.number >= mappedNeighbors.length) {
            const weight = heightWeight(this.tiles.get(tId), height);
            thisMap.set(tId, tileChance.totalChance * weight);
        }
    }
    Normalize(thisMap);
    return JSON.stringify(Array.from(thisMap)) !== snapshot;
}

function PropagateProbabilities(x,y){
    const max = 20; const stack = [[x,y,max]];
    while(stack.length){
        const [cx,cy,cmax] = stack.pop(); if(cmax<=0) continue;
        for (const [nx,ny] of [[cx,cy-1],[cx+1,cy],[cx,cy+1],[cx-1,cy]]){
            if (nx<0||nx>=this.cols||ny<0||ny>=this.rows) continue;
            if (UpdateProbabilities.call(this,nx,ny)) stack.push([nx,ny,cmax-1]);
        }
    }
}

// Console dump of a WaveMap right after construction. Prints the tile catalog
// (id, height band, normalized probability), the heightmap, and per-cell
// allowed tile ids — useful for verifying the height filter and adjacency
// before any Pick/Fix mutates state.
export function DumpWaveInit(wm) {
    const log = (typeof console !== 'undefined') ? console : null;
    if (!log) return;

    const tileRows = [];
    for (const [id, t] of wm.tiles) {
        tileRows.push({
            id,
            height: t.constraint?.height ?? '',
            probability: Number((t.probability ?? 0).toFixed(4)),
            forbid: t.constraint?.forbid ?? '',
        });
    }
    log.groupCollapsed?.(`WaveMap init dump — ${wm.cols}×${wm.rows}, ${wm.tiles.size} tiles`);
    log.log?.('tiles:'); log.table?.(tileRows);

    const hmRows = [];
    for (let y = 0; y < wm.rows; y++) {
        const row = {};
        for (let x = 0; x < wm.cols; x++) row[`x${x}`] = Number(wm.heightmap[x][y].toFixed(3));
        hmRows.push(row);
    }
    log.log?.('heightmap:'); log.table?.(hmRows);

    // Per-cell argmax: show which tile id has the highest probability after
    // height-weighted init. Useful for verifying the soft bias matches the
    // heightmap before propagation runs.
    const argmaxIdGrid = [];
    const argmaxCharGrid = [];
    for (let y = 0; y < wm.rows; y++) {
        const idRow = {};
        const charRow = {};
        for (let x = 0; x < wm.cols; x++) {
            const m = wm.wave[x][y];
            let bestId = -1, bestP = -Infinity;
            for (const [tid, p] of m) {
                if (p > bestP) { bestP = p; bestId = tid; }
            }
            const ch = bestId >= 0 ? wm.tiles.get(bestId).image[0][0] : '?';
            idRow[`x${x}`] = bestId;
            charRow[`x${x}`] = ch;
        }
        argmaxIdGrid.push(idRow);
        argmaxCharGrid.push(charRow);
    }
    log.log?.('per-cell dominant tile (argmax id, post-init):'); log.table?.(argmaxIdGrid);
    log.log?.('per-cell dominant tile (top-left char of that tile):'); log.table?.(argmaxCharGrid);
    log.groupEnd?.();
}

export class WaveMap {
    constructor(rows, cols, tiles, chances, heightmap, random) {
        this.rows = rows; this.cols = cols; this.chances = chances; this.heightmap = heightmap; this.random = random; this.tiles = tiles;
        // Picking sharpness. Lower -> greedier (favours the highest-weight, i.e.
        // most height-appropriate, tile); higher -> more random. Default 0.4
        // follows the heightmap well while keeping some variety; 1 reproduces
        // the original per-pick jitter of [0.8, 1.2] exactly.
        this.temperature = 0.4;
        this.wave = Array.from({ length: cols }, () => Array.from({ length: rows }, () => new Map()));
        for (let x=0;x<cols;x++) for (let y=0;y<rows;y++) {
            for (const [tileId] of chances) {
                const tile = this.tiles.get(tileId); const height = this.heightmap[x][y];
                this.wave[x][y].set(tileId, heightWeight(tile, height));
            }
            Normalize(this.wave[x][y]);
        }
    }
    Fix(x,y,tileId){
        if(x<0||x>=this.cols||y<0||y>=this.rows) throw new Error('Out of bounds');
        if(!this.chances.has(tileId)) throw new Error('Tile ID missing in chances');
        this.wave[x][y] = new Map([[tileId,1]]); PropagateProbabilities.call(this,x,y);
    }
    GetChances(x,y){ if(x<0||x>=this.cols||y<0||y>=this.rows) throw new Error('Out of bounds'); return this.wave[x][y]; }
    GetMostCertain(){ let least={size:Number.MAX_SAFE_INTEGER};
        for(let x=0;x<this.wave.length;x++) for(let y=0;y<this.wave[x].length;y++){
            if(this.wave[x][y].size==1 && this.wave[x][y].values().next().value==1) continue;
            if(this.wave[x][y].size>1 && least.size>this.wave[x][y].size){ least={x,y,size:this.wave[x][y].size}; }
        }
        return least.size===Number.MAX_SAFE_INTEGER?null:least;
    }
    Pick(x,y){
        if(x<0||x>=this.cols||y<0||y>=this.rows) throw new Error('Out of bounds');
        if(!this.wave[x][y].size>1) throw new Error('No choices to pick from');
        const chances = this.GetChances(x,y);
        const chosen = WeightedRandom(
            Array.from(chances.keys()),
            Array.from(chances.values()),
            this.temperature * (0.9 + this.random.Next()*0.2),
            this.random
        );
        this.wave[x][y] = new Map([[chosen,1]]); PropagateProbabilities.call(this,x,y);
    }
}
