// SALTWARD data: every count in the title is generated here, not claimed.
// 12 classes x 6 sigils = 72 unit forms; 12 x 4 = 48 abilities;
// 14 foe families x 6 variants = 84 foes; 6 pans x 4 stages = 24 missions; 10 terrain kinds.

export const COLS = 10, ROWS = 8;

export const SIGILS = [
  { name: 'Pale', hp: 0, dmg: 0, move: 0, speed: 0, tint: '#f4ead2' },
  { name: 'Brined', hp: 3, dmg: 0, move: 0, speed: 1, tint: '#37c8c3' },
  { name: 'Cracked', hp: -2, dmg: 2, move: 0, speed: 2, tint: '#e8b34b' },
  { name: 'Gilded', hp: 2, dmg: 1, move: 0, speed: 0, tint: '#ffd94d' },
  { name: 'Storm', hp: -1, dmg: 1, move: 1, speed: 3, tint: '#7fd4ff' },
  { name: 'Ancient', hp: 6, dmg: 1, move: -1, speed: -2, tint: '#c9a2ff' },
];

// shape = silhouette drawn on the board; abilities = [name, kind, power, range, cost]
const CLASS_ROWS = [
  ['Harpooner', 26, 4, 3, 6, 12, '#e4572e', 'spear', 'Piercing line shots down the pans',
    [['Harpoon Cast', 'strike', 7, 3, 0], ['Barbed Yank', 'push', 4, 3, 1], ['Twin Barbs', 'strike', 9, 3, 2], ['Leviathan Pin', 'stun', 8, 4, 3]]],
  ['Brinecaller', 20, 3, 4, 5, 14, '#17a2b8', 'wave', 'Chain lightning rides wet brine',
    [['Brine Bolt', 'chain', 6, 4, 0], ['Saltspray', 'aoe', 5, 3, 2], ['Conductor Mark', 'mark', 3, 4, 1], ['Storm Sluice', 'chain', 10, 5, 3]]],
  ['Saltwarden', 34, 3, 1, 7, 8, '#f2f0e4', 'shield', 'A walking salt wall for the squad',
    [['Ward Slam', 'strike', 7, 1, 0], ['Salt Aegis', 'shield', 8, 3, 1], ['Bulwark Shove', 'push', 5, 1, 1], ['White Bastion', 'shield', 14, 4, 3]]],
  ['Sluicehand', 22, 5, 2, 5, 16, '#2e9e6b', 'wheel', 'Opens gates, moves water and foes',
    [['Gate Jet', 'push', 5, 2, 0], ['Flood Call', 'flood', 4, 4, 2], ['Crosscurrent', 'push', 7, 3, 2], ['Open Every Gate', 'flood', 8, 5, 3]]],
  ['Crystalier', 21, 3, 4, 6, 11, '#b388ff', 'crystal', 'Grows salt crystals that burst',
    [['Shard Shot', 'strike', 6, 4, 0], ['Crystal Bloom', 'aoe', 6, 3, 2], ['Prism Mend', 'heal', 8, 3, 1], ['Cathedral Burst', 'aoe', 11, 4, 3]]],
  ['Reedrunner', 19, 6, 2, 5, 18, '#8bc34a', 'reed', 'Fastest feet on the reedbeds',
    [['Reed Dart', 'strike', 5, 2, 0], ['Slipstream', 'dash', 0, 3, 1], ['Thousand Cuts', 'strike', 8, 2, 2], ['Marsh Ghost', 'stun', 7, 3, 3]]],
  ['Kilnkeeper', 28, 3, 3, 7, 9, '#ff7043', 'flame', 'Kiln fire dries brine and cracks salt',
    [['Kilnbrand', 'strike', 7, 3, 0], ['Dry the Pan', 'aoe', 6, 3, 2], ['Ember Ward', 'shield', 7, 2, 1], ['Whitefire Kiln', 'aoe', 12, 4, 3]]],
  ['Tidewatcher', 20, 4, 5, 5, 15, '#4fc3f7', 'eye', 'Reads the flood before it comes',
    [['Long Glass', 'strike', 6, 5, 0], ['Mark the Tide', 'mark', 4, 5, 1], ['Warning Shot', 'stun', 5, 5, 2], ['All Tides Seen', 'chain', 9, 6, 3]]],
  ['Panwright', 25, 4, 2, 6, 10, '#ffb300', 'hammer', 'Builds cover where none stood',
    [['Mallet Blow', 'strike', 6, 2, 0], ['Raise a Berm', 'shield', 9, 2, 1], ['Crack the Crust', 'aoe', 5, 2, 2], ['Terrace Falls', 'push', 9, 3, 3]]],
  ['Gullcaller', 19, 4, 4, 5, 17, '#eceff1', 'gull', 'Gulls dive where she points',
    [['Gull Dive', 'strike', 6, 4, 0], ['Mobbing', 'aoe', 5, 4, 2], ['Sky Mend', 'heal', 7, 4, 1], ['White Squall', 'aoe', 10, 5, 3]]],
  ['Chainwright', 27, 3, 3, 6, 10, '#90a4ae', 'chain', 'Chains drag foes into the brine',
    [['Chain Lash', 'strike', 6, 3, 0], ['Drag Under', 'push', 6, 3, 1], ['Anchor Down', 'stun', 6, 3, 2], ['Harbour Chain', 'push', 10, 4, 3]]],
  ['Sunbaker', 22, 3, 4, 6, 12, '#ffd54f', 'sun', 'Bakes foes white under the pan sun',
    [['Sun Glare', 'strike', 6, 4, 0], ['Bake Dry', 'aoe', 6, 3, 2], ['Warmth', 'heal', 9, 3, 1], ['Noon Over the Pans', 'aoe', 11, 5, 3]]],
];

export const CLASSES = CLASS_ROWS.map((r, i) => ({
  id: i, name: r[0], hp: r[1], move: r[2], range: r[3], dmg: r[4], speed: r[5],
  color: r[6], shape: r[7], role: r[8],
  abilities: r[9].map(a => ({ name: a[0], kind: a[1], power: a[2], range: a[3], cost: a[4], cls: r[0] })),
}));

export const UNIT_FORMS = [];
for (const c of CLASSES) for (const s of SIGILS)
  UNIT_FORMS.push({ name: `${s.name} ${c.name}`, cls: c, sigil: s,
    hp: c.hp + s.hp, dmg: c.dmg + s.dmg, move: Math.max(2, c.move + s.move), speed: c.speed + s.speed });

export const ABILITIES = CLASSES.flatMap(c => c.abilities);

const FOE_ROWS = [
  ['Brine Imp', 12, 4, 2, 4, 13, '#26c6da', 'imp'], ['Rust Crab', 20, 3, 1, 6, 7, '#d84315', 'crab'],
  ['Silt Hound', 15, 5, 1, 5, 16, '#8d6e63', 'hound'], ['Glass Eel', 13, 5, 3, 5, 15, '#80deea', 'eel'],
  ['Kiln Brute', 30, 3, 1, 8, 6, '#bf360c', 'brute'], ['Reed Stalker', 14, 5, 3, 6, 17, '#558b2f', 'stalker'],
  ['Salt Wraith', 16, 4, 4, 6, 14, '#e0e0e0', 'wraith'], ['Tide Serpent', 24, 4, 2, 7, 11, '#00838f', 'serpent'],
  ['Pan Raider', 18, 4, 3, 6, 12, '#6a1b9a', 'raider'], ['Gull Revenant', 14, 6, 3, 5, 18, '#b0bec5', 'gull'],
  ['Chain Golem', 34, 2, 2, 8, 5, '#546e7a', 'golem'], ['Sun Husk', 17, 3, 4, 7, 10, '#f9a825', 'husk'],
  ['Flood Herald', 26, 4, 4, 8, 13, '#1565c0', 'herald'], ['Mother of Sluices', 58, 3, 4, 10, 12, '#ad1457', 'mother'],
];
export const FOE_FAMILIES = FOE_ROWS.map((r, i) => ({
  id: i, name: r[0], hp: r[1], move: r[2], range: r[3], dmg: r[4], speed: r[5], color: r[6], shape: r[7],
}));
export const FOES = [];
for (const f of FOE_FAMILIES) for (const s of SIGILS)
  FOES.push({ name: `${s.name} ${f.name}`, fam: f, sigil: s,
    hp: f.hp + s.hp * 2, dmg: f.dmg + s.dmg, move: Math.max(2, f.move + s.move), speed: f.speed + s.speed });

export const TERRAIN = [
  { key: 'salt', name: 'Salt Flat', cost: 1, cover: 0, color: '#f7f1dc', dark: '#e9dfc4', note: 'open ground' },
  { key: 'brine', name: 'Brine Pool', cost: 2, cover: 0, color: '#1fb6b2', dark: '#12908f', note: 'slow · conducts chain' },
  { key: 'crystal', name: 'Salt Crystal', cost: 1, cover: 1, color: '#d9c8ff', dark: '#b79ced', note: '+cover · +1 energy' },
  { key: 'sluice', name: 'Sluice Gate', cost: 1, cover: 0, color: '#8a6d3b', dark: '#6d5527', note: 'flood source' },
  { key: 'rock', name: 'Basalt Rock', cost: 99, cover: 2, color: '#5d6d7e', dark: '#42505e', note: 'blocks move · heavy cover' },
  { key: 'reed', name: 'Reedbed', cost: 2, cover: 2, color: '#7cb342', dark: '#558b2f', note: 'slow · strong cover' },
  { key: 'vent', name: 'Kiln Vent', cost: 1, cover: 0, color: '#ff8a50', dark: '#d95f26', note: 'burns 3 at round end' },
  { key: 'shade', name: 'Shade Sail', cost: 1, cover: 1, color: '#f4a9c0', dark: '#d97b9c', note: '+cover · heals 2' },
  { key: 'crack', name: 'Cracked Salt', cost: 1, cover: 0, color: '#e6d3a3', dark: '#c9ad6d', note: 'fragile: +2 dmg taken' },
  { key: 'deep', name: 'Deep Channel', cost: 99, cover: 0, color: '#0b5f7a', dark: '#084a61', note: 'impassable water' },
];
export const terrainByKey = Object.fromEntries(TERRAIN.map(t => [t.key, t]));

export const PANS = [
  { name: 'Dawn Pan', sky: '#2b3a67', accent: '#ffb37a', ground: '#f7ead2' },
  { name: 'Teal Terraces', sky: '#073b4c', accent: '#37c8c3', ground: '#eef3d8' },
  { name: 'Kiln Flats', sky: '#4a1f1f', accent: '#ff8a50', ground: '#f6e3c8' },
  { name: 'Reed Maze', sky: '#17351f', accent: '#9ccc65', ground: '#eef0d0' },
  { name: 'Glass Shoals', sky: '#26355e', accent: '#b388ff', ground: '#e8ecf7' },
  { name: 'The Mother Pan', sky: '#33182e', accent: '#ff5c8a', ground: '#f3e2d8' },
];
const STAGE_NAMES = ['First Brine', 'The Sluice Line', 'Cracked Terrace', 'Hold the Gate'];

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

export const MISSIONS = [];
for (let p = 0; p < PANS.length; p++) for (let s = 0; s < 4; s++) {
  const idx = p * 4 + s, rnd = mulberry(1000 + idx * 77);
  const grid = [];
  for (let y = 0; y < ROWS; y++) { const row = [];
    for (let x = 0; x < COLS; x++) {
      const r = rnd();
      row.push(r < 0.46 ? 'salt' : r < 0.60 ? 'brine' : r < 0.68 ? 'crystal' : r < 0.74 ? 'reed'
        : r < 0.79 ? 'rock' : r < 0.84 ? 'crack' : r < 0.88 ? 'shade' : r < 0.92 ? 'vent'
        : r < 0.96 ? 'deep' : 'sluice');
    } grid.push(row); }
  // keep spawn columns walkable
  for (let y = 0; y < ROWS; y++) { grid[y][0] = 'salt'; grid[y][1] = y % 2 ? 'brine' : 'salt';
    if (grid[y][COLS - 1] === 'rock' || grid[y][COLS - 1] === 'deep') grid[y][COLS - 1] = 'salt'; }
  const foeCount = 5 + Math.min(5, Math.floor(idx / 3)) + (s === 3 ? 1 : 0);
  const foes = [];
  for (let i = 0; i < foeCount; i++) {
    const fam = idx === 23 && i === 0 ? 13 : Math.min(12, Math.floor(rnd() * (4 + idx * 0.45)));
    foes.push({ fam, variant: Math.floor(rnd() * 6), x: COLS - 1 - (i % 3), y: (i * 3 + Math.floor(rnd() * 2)) % ROWS });
  }
  MISSIONS.push({ idx, pan: PANS[p], stage: s, name: `${PANS[p].name} — ${STAGE_NAMES[s]}`,
    grid, foes, boss: idx === 23,
    objective: idx === 23 ? 'Defeat the Mother of Sluices' : `Defeat all ${foeCount} foes · hold the pan` });
}

export const COUNTS = { forms: UNIT_FORMS.length, classes: CLASSES.length, sigils: SIGILS.length,
  abilities: ABILITIES.length, foes: FOES.length, foeFamilies: FOE_FAMILIES.length,
  missions: MISSIONS.length, terrain: TERRAIN.length };
