// Generated from src/roulette.ts by tools/build.mjs. Edit the TypeScript source, then run npm run build.
// Roulette odds calculator: a bet-coverage model of every pocket on the wheel.
// Each bet is the set of pockets it covers plus its payout. Any combination of
// bets is evaluated by walking all 37 or 38 pockets, so the result is exact.

export const DOUBLE_ZERO = 37;

export const RED = [
  1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36,
];

const range = (from, to) => {
  const out = [];
  for (let i = from; i <= to; i++) out.push(i);
  return out;
};

export function getWheel(id) {
  if (id === 'european') return { id, pockets: range(0, 36), laPartage: false };
  if (id === 'french') return { id, pockets: range(0, 36), laPartage: true };
  if (id === 'american') return { id, pockets: range(0, 37), laPartage: false };
  throw new Error(`Unknown wheel "${String(id)}". Use european, french or american.`);
}

export function pocketLabel(p) {
  return p === DOUBLE_ZERO ? '00' : String(p);
}

export function pocketColor(p) {
  if (p === 0 || p === DOUBLE_ZERO) return 'green';
  return RED.includes(p) ? 'red' : 'black';
}

// Table order: 0, then 00, then 1 to 36.
const order = (p) => (p === DOUBLE_ZERO ? 0.5 : p);
const sorted = (xs) => [...xs].sort((a, b) => order(a) - order(b));

const make = (kind, name, pockets, payout) => ({
  kind, name, pockets: sorted(pockets), payout,
});

const joinPockets = (ps) => sorted(ps).map(pocketLabel).join('-');

/** Standard payout for a bet that covers n of the 36 numbers: 36/n - 1. */
const standardPayout = (n) => 36 / n - 1;

/**
 * Every inside bet that can be placed on the layout of this wheel, plus all
 * outside bets. Payouts follow the usual table: 35, 17, 11, 8, 5, 2 and 1 to 1,
 * and 6 to 1 for 0-00-1-2-3.
 */
export function catalog(id) {
  const american = id === 'american';
  const bets = [];
  const inside = (kind, ps, payout = standardPayout(ps.length)) => {
    bets.push(make(kind, `${kind} ${joinPockets(ps)}`, ps, payout));
  };

  for (const p of getWheel(id).pockets) bets.push(make('straight', pocketLabel(p), [p], 35));

  for (let n = 1; n <= 36; n++) {
    if (n % 3 !== 0) inside('split', [n, n + 1]); // side by side in a row
    if (n <= 33) inside('split', [n, n + 3]); // one above the other
  }
  const zeroSplits = american
    ? [[0, 1], [0, 2], [0, DOUBLE_ZERO], [DOUBLE_ZERO, 2], [DOUBLE_ZERO, 3]]
    : [[0, 1], [0, 2], [0, 3]];
  for (const s of zeroSplits) inside('split', s);

  for (let row = 0; row < 12; row++) inside('street', [3 * row + 1, 3 * row + 2, 3 * row + 3]);
  const trios = american ? [[0, 1, 2], [0, DOUBLE_ZERO, 2], [DOUBLE_ZERO, 2, 3]] : [[0, 1, 2], [0, 2, 3]];
  for (const t of trios) inside('trio', t);

  for (let n = 1; n <= 32; n++) if (n % 3 !== 0) inside('corner', [n, n + 1, n + 3, n + 4]);
  if (american) inside('top-line', [0, DOUBLE_ZERO, 1, 2, 3], 6);
  else inside('first-four', [0, 1, 2, 3]);

  for (let row = 0; row < 11; row++) inside('six-line', range(3 * row + 1, 3 * row + 6));

  for (let d = 1; d <= 3; d++) {
    bets.push(make('dozen', `dozen ${d}`, range(12 * d - 11, 12 * d), 2));
  }
  for (let c = 1; c <= 3; c++) {
    bets.push(make('column', `column ${c}`, range(1, 36).filter((n) => (n - 1) % 3 === c - 1), 2));
  }
  const all = range(1, 36);
  const evens = [
    ['red', [...RED]],
    ['black', all.filter((n) => !RED.includes(n))],
    ['odd', all.filter((n) => n % 2 === 1)],
    ['even', all.filter((n) => n % 2 === 0)],
    ['low', range(1, 18)],
    ['high', range(19, 36)],
  ];
  for (const [name, ps] of evens) bets.push(make('even-money', name, ps, 1));
  return bets;
}

const ALIASES = {
  '1-18': 'low', '19-36': 'high', manque: 'low', passe: 'high',
  rouge: 'red', noir: 'black', impair: 'odd', pair: 'even',
  '1-12': 'dozen 1', '13-24': 'dozen 2', '25-36': 'dozen 3',
  '1st12': 'dozen 1', '2nd12': 'dozen 2', '3rd12': 'dozen 3',
  dozen1: 'dozen 1', dozen2: 'dozen 2', dozen3: 'dozen 3',
  column1: 'column 1', column2: 'column 2', column3: 'column 3',
  col1: 'column 1', col2: 'column 2', col3: 'column 3',
};

/**
 * Find a bet by name or by the numbers it covers.
 * "red", "dozen 2", "1-18", "17", "17-20", "0-1-2-3", "00" or "0-00-1-2-3".
 * Numbers can be given in any order; the bet type is read from the layout.
 */
export function findBet(target, id) {
  const raw = target.trim().toLowerCase().replace(/\s+/g, ' ');
  const name = ALIASES[raw] ?? ALIASES[raw.replace(/ /g, '')] ?? raw;
  const bets = catalog(id);
  const isOutside = (b) => b.kind === 'dozen' || b.kind === 'column' || b.kind === 'even-money';
  const byName = bets.find((b) => isOutside(b) && b.name === name);
  if (byName) return byName;

  const tokens = name.replace(/^(straight|split|street|trio|basket|corner|first-four|top-line|six-line|line)\s+/, '')
    .split(/[\s,/-]+/).filter(Boolean);
  if (tokens.length === 0 || !tokens.every((t) => /^(00|\d{1,2})$/.test(t))) {
    throw new Error(`Cannot read the bet "${target}".`);
  }
  const ps = sorted(tokens.map((t) => (t === '00' ? DOUBLE_ZERO : Number(t))));
  const key = ps.join(',');
  const match = bets.find((b) => !isOutside(b) && b.pockets.join(',') === key);
  if (!match) {
    throw new Error(`"${target}" is not a single bet on the ${id} layout.`);
  }
  return match;
}

/**
 * Read a layout written one bet per line or separated by ";":
 * "140 on high; 50 on 13-18; 10 on 0". The word "on" is optional.
 */
export function parseLayout(text, id) {
  const parts = text.split(/[;\n]+/).map((s) => s.trim()).filter(Boolean);
  return parts.map((part) => {
    const m = /^(\d+(?:\.\d+)?)\s*(?:on\s+|x\s+|@\s*)?(.+)$/i.exec(part);
    if (!m) throw new Error(`Cannot read "${part}". Write a stake, then the bet: "10 on red".`);
    const stake = Number(m[1]);
    if (!(stake > 0)) throw new Error(`Stake must be positive in "${part}".`);
    const target = m[2].trim();
    // "17-20" lists two numbers (a split). If the listed numbers are not a bet,
    // read "a-b" as the range from a to b, so "13-18" is a six line.
    try {
      return { bet: findBet(target, id), stake };
    } catch (err) {
      const r = /^(\d{1,2})\s*(?:to|-)\s*(\d{1,2})$/i.exec(target);
      if (!r || Number(r[2]) - Number(r[1]) < 2) throw err;
      return { bet: findBet(range(Number(r[1]), Number(r[2])).join('-'), id), stake };
    }
  });
}

/** Net result of one placement when the ball lands in pocket p. */
export function placementNet(pl, p, wheel) {
  if (pl.bet.pockets.includes(p)) return pl.stake * pl.bet.payout;
  if (wheel.laPartage && p === 0 && pl.bet.kind === 'even-money') return -pl.stake / 2;
  return -pl.stake;
}

const round = (x) => Math.round(x * 1e9) / 1e9;

/** Exact probability, payout and expected value of a layout on one spin. */
export function analyze(placements, id) {
  if (placements.length === 0) throw new Error('Add at least one bet.');
  const wheel = getWheel(id);
  const n = wheel.pockets.length;
  const totalStake = placements.reduce((s, pl) => s + pl.stake, 0);
  const byPocket = wheel.pockets.map((p) => ({
    pocket: p,
    net: round(placements.reduce((s, pl) => s + placementNet(pl, p, wheel), 0)),
  }));

  const groups = new Map ();
  for (const { pocket, net } of byPocket) {
    const list = groups.get(net) ?? [];
    list.push(pocket);
    groups.set(net, list);
  }
  const outcomes = [...groups.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([net, pockets]) => ({ net, count: pockets.length, probability: pockets.length / n, pockets }));

  const mean = byPocket.reduce((s, x) => s + x.net, 0) / n;
  const variance = byPocket.reduce((s, x) => s + (x.net - mean) ** 2, 0) / n;
  const covered = wheel.pockets.filter((p) => placements.some((pl) => pl.bet.pockets.includes(p))).length;

  return {
    wheel: id,
    pocketCount: n,
    totalStake,
    byPocket,
    outcomes,
    expectedValue: round(mean),
    houseEdge: round(-mean / totalStake),
    standardDeviation: round(Math.sqrt(variance)),
    pWin: byPocket.filter((x) => x.net > 0).length / n,
    pPush: byPocket.filter((x) => x.net === 0).length / n,
    pLose: byPocket.filter((x) => x.net < 0).length / n,
    coverage: covered / n,
    best: outcomes[0].net,
    worst: outcomes[outcomes.length - 1].net,
  };
}

/** Shortcut: analyze("140 on high; 50 on 13-18; 10 on 0", "european"). */
export function analyzeText(text, id) {
  return analyze(parseLayout(text, id), id);
}
