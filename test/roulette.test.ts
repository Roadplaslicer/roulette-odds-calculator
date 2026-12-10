import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as src from '../src/roulette.ts';
// @ts-ignore: the generated file has no type declarations
import * as dist from '../dist/roulette.js';
import type { WheelId } from '../src/roulette.ts';

const close = (a: number, b: number, msg?: string): void => {
  assert.ok(Math.abs(a - b) < 1e-9, `${msg ?? ''} expected ${b}, got ${a}`);
};

// Run every check against the TypeScript source and the generated browser file.
for (const [label, R] of [['src', src], ['dist', dist as typeof src]] as const) {
  const one = (bet: src.Bet, id: WheelId) => R.analyze([{ bet, stake: 1 }], id);

  test(`${label}: catalog sizes`, () => {
    const count = (id: WheelId) => {
      const byKind: Record<string, number> = {};
      for (const b of R.catalog(id)) byKind[b.kind] = (byKind[b.kind] ?? 0) + 1;
      return byKind;
    };
    assert.deepEqual(count('european'), {
      straight: 37, split: 60, street: 12, trio: 2, corner: 22, 'first-four': 1,
      'six-line': 11, dozen: 3, column: 3, 'even-money': 6,
    });
    assert.deepEqual(count('american'), {
      straight: 38, split: 62, street: 12, trio: 3, corner: 22, 'top-line': 1,
      'six-line': 11, dozen: 3, column: 3, 'even-money': 6,
    });
  });

  test(`${label}: payouts match the standard table`, () => {
    const pay: Record<string, number> = {
      straight: 35, split: 17, street: 11, trio: 11, corner: 8, 'first-four': 8,
      'top-line': 6, 'six-line': 5, dozen: 2, column: 2, 'even-money': 1,
    };
    for (const id of ['european', 'american'] as const) {
      for (const b of R.catalog(id)) assert.equal(b.payout, pay[b.kind], b.name);
    }
  });

  test(`${label}: every bet on the single-zero wheel has edge 1/37`, () => {
    for (const b of R.catalog('european')) close(one(b, 'european').houseEdge, 1 / 37, b.name);
  });

  test(`${label}: every American bet has edge 2/38, except 0-00-1-2-3 at 3/38`, () => {
    for (const b of R.catalog('american')) {
      close(one(b, 'american').houseEdge, b.kind === 'top-line' ? 3 / 38 : 2 / 38, b.name);
    }
  });

  test(`${label}: French la partage halves the edge on even-money bets only`, () => {
    for (const b of R.catalog('french')) {
      close(one(b, 'french').houseEdge, b.kind === 'even-money' ? 1 / 74 : 1 / 37, b.name);
    }
  });

  test(`${label}: outside bets cover the right numbers`, () => {
    const bets = R.catalog('european');
    const get = (name: string) => bets.find((b) => b.name === name)!.pockets;
    assert.equal(get('red').length, 18);
    assert.deepEqual([...get('red'), ...get('black')].sort((a, b) => a - b), Array.from({ length: 36 }, (_, i) => i + 1));
    assert.deepEqual([...get('column 1'), ...get('column 2'), ...get('column 3')].sort((a, b) => a - b),
      Array.from({ length: 36 }, (_, i) => i + 1));
    assert.deepEqual(get('column 2').slice(0, 3), [2, 5, 8]);
    assert.deepEqual(get('dozen 3'), Array.from({ length: 12 }, (_, i) => i + 25));
  });

  test(`${label}: any random combination keeps the edge of its parts`, () => {
    let seed = 2026;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
    for (const id of ['european', 'american'] as const) {
      const bets = R.catalog(id).filter((b) => b.kind !== 'top-line');
      for (let trial = 0; trial < 500; trial++) {
        const k = 1 + Math.floor(rnd() * 8);
        const layout = Array.from({ length: k }, () => ({
          bet: bets[Math.floor(rnd() * bets.length)],
          stake: 1 + Math.floor(rnd() * 50),
        }));
        const a = R.analyze(layout, id);
        close(a.houseEdge, id === 'european' ? 1 / 37 : 2 / 38, `trial ${trial}`);
        close(a.pWin + a.pPush + a.pLose, 1);
      }
    }
  });

  test(`${label}: parser reads names, number lists and ranges`, () => {
    const names = (text: string, id: WheelId = 'european') => R.parseLayout(text, id).map((p) => p.bet.name);
    assert.deepEqual(names('10 on red; 5 17-20; 2 1-18; 1 on 0'), ['red', 'split 17-20', 'low', '0']);
    assert.deepEqual(names('5 13-18\n5 13 to 18\n5 1-3\n5 25-36'),
      ['six-line 13-14-15-16-17-18', 'six-line 13-14-15-16-17-18', 'street 1-2-3', 'dozen 3']);
    assert.deepEqual(names('1 2-0-1; 1 5-1-4-2; 3 col2; 1 rouge'), ['trio 0-1-2', 'corner 1-2-4-5', 'column 2', 'red']);
    assert.deepEqual(names('1 00; 1 0-00-1-2-3; 1 00-3', 'american'), ['00', 'top-line 0-00-1-2-3', 'split 00-3']);
    assert.throws(() => R.parseLayout('5 on 1-5', 'european'), /not a single bet/);
    assert.throws(() => R.parseLayout('5 on 00', 'european'), /not a single bet/);
    assert.throws(() => R.parseLayout('red', 'european'), /Write a stake/);
    assert.throws(() => R.analyze([], 'european'), /at least one bet/);
  });

  test(`${label}: the 140/50/10 layout on 19-36, 13-18 and 0`, () => {
    const a = R.analyzeText('140 on high; 50 on 13-18; 10 on 0', 'european');
    assert.deepEqual(a.outcomes.map((o) => [o.net, o.count]), [[160, 1], [100, 6], [80, 18], [-200, 12]]);
    close(a.pWin, 25 / 37);
    close(a.expectedValue, -200 / 37);
    close(a.houseEdge, 1 / 37);
  });

  test(`${label}: a push is counted separately`, () => {
    const a = R.analyzeText('10 on red; 10 on black', 'european');
    close(a.pPush, 36 / 37);
    close(a.pLose, 1 / 37);
    assert.equal(a.worst, -20);
  });
}

test('dist/roulette.js is up to date with src/roulette.ts', async () => {
  const { buildSource } = await import('../tools/build.mjs');
  const { readFileSync } = await import('node:fs');
  const built = readFileSync(new URL('../dist/roulette.js', import.meta.url), 'utf8');
  assert.equal(built, buildSource(), 'run npm run build');
});
