// Prints the tables quoted in the README: odds of each bet type and of a few
// common combinations on the three wheels. Run with: npm run example
import { analyzeText, catalog, analyze } from '../src/roulette.ts';
import type { WheelId } from '../src/roulette.ts';

const pct = (x: number, digits = 2): string => `${(x * 100).toFixed(digits)}%`;
const num = (x: number): string => (Number.isInteger(x) ? String(x) : x.toFixed(2));
const pad = (s: string, n: number): string => s.padEnd(n);

console.log('Bet types, 1 chip, European / American / French');
console.log(`${pad('bet', 22)}${pad('pays', 7)}${pad('P(win) EU', 11)}${pad('P(win) US', 11)}${pad('edge EU', 9)}${pad('edge US', 9)}edge FR`);
const kinds = ['straight', 'split', 'street', 'trio', 'corner', 'first-four', 'top-line', 'six-line', 'dozen', 'column', 'even-money'];
for (const kind of kinds) {
  const row = (id: WheelId) => {
    const b = catalog(id).find((x) => x.kind === kind);
    return b ? { b, a: analyze([{ bet: b, stake: 1 }], id) } : null;
  };
  const eu = row('european');
  const us = row('american');
  const fr = row('french');
  const any = (eu ?? us)!;
  console.log(
    pad(`${kind} (${any.b.pockets.length})`, 22)
    + pad(`${any.b.payout}:1`, 7)
    + pad(eu ? pct(eu.a.pWin) : '-', 11)
    + pad(us ? pct(us.a.pWin) : '-', 11)
    + pad(eu ? pct(eu.a.houseEdge, 3) : '-', 9)
    + pad(us ? pct(us.a.houseEdge, 3) : '-', 9)
    + (fr ? pct(fr.a.houseEdge, 3) : '-'),
  );
}

const layouts: [string, WheelId][] = [
  ['10 on red', 'european'],
  ['10 on red', 'french'],
  ['10 on red', 'american'],
  ['10 on dozen 1; 10 on dozen 2', 'european'],
  ['10 on black; 10 on column 2', 'european'],
  ['10 on red; 10 on odd', 'french'],
  ['140 on high; 50 on 13-18; 10 on 0', 'european'],
  ['140 on high; 50 on 13-18; 10 on 0', 'french'],
  ['10 on 0-00-1-2-3', 'american'],
  ['2 on 0; 2 on 00; 10 on 1-12', 'american'],
];

console.log('\nCombinations, one spin');
console.log(`${pad('layout', 36)}${pad('wheel', 10)}${pad('stake', 7)}${pad('P(win)', 9)}${pad('P(push)', 9)}${pad('EV', 9)}${pad('edge', 9)}best / worst`);
for (const [text, id] of layouts) {
  const a = analyzeText(text, id);
  console.log(
    pad(text, 36) + pad(id, 10) + pad(String(a.totalStake), 7) + pad(pct(a.pWin), 9) + pad(pct(a.pPush), 9)
    + pad(num(a.expectedValue), 9) + pad(pct(a.houseEdge, 3), 9) + `${num(a.best)} / ${num(a.worst)}`,
  );
}

console.log('\nOutcomes of 140 on high, 50 on 13-18, 10 on 0 (European)');
for (const o of analyzeText('140 on high; 50 on 13-18; 10 on 0', 'european').outcomes) {
  console.log(`  ${pad(num(o.net), 6)} ${pad(`${o.count}/37`, 6)} ${pct(o.probability)}`);
}
