# Roulette Odds Calculator

A roulette odds calculator for any combination of bets on one spin. Enter your chips as `140 on high; 50 on 13-18; 10 on 0` and it returns the exact chance of profit, break-even and loss, every possible result with its probability, the expected value and the house edge, on a European, French or American wheel.

![Roulette odds calculator: betting layout with covered numbers and the outcome distribution](assets/banner.webp)

**Use it in the browser:** [roadplaslicer.github.io/roulette-odds-calculator](https://roadplaslicer.github.io/roulette-odds-calculator/)

Under the page sits a small TypeScript library. Each bet is stored as the set of pockets it covers and the payout, and a layout is evaluated by walking all 37 or 38 pockets. There is no simulation, so every probability is an exact count of pockets.

18+. The calculator shows long-run odds and cannot make any combination profitable. If gambling stops being a free choice, [Gambling Therapy](https://www.gamblingtherapy.org/) offers confidential help at no cost.

Updated 10 December 2026.

```bash
git clone https://github.com/Roadplaslicer/roulette-odds-calculator.git
cd roulette-odds-calculator
npm test          # 21 tests, node:test, no dependencies
npm run example   # prints the odds tables in this README
npm start         # serves index.html on http://localhost:8000
```

Node 22.18 or newer runs the `.ts` files directly, so there is nothing to install. The page loads `dist/roulette.js` as an ES module, which browsers refuse over `file://`, so open it through `npm start` or GitHub Pages.

## Bet types and coverage

Every standard bet pays `36/n - 1` to 1, where n is how many numbers it covers. That is why a single number pays 35 to 1 and a dozen pays 2 to 1. The only exception is the five-number bet on the double-zero table, which would need 6.2 to 1 to fit the rule and pays 6 to 1.

`npm run example` prints this table from the code, one chip on each bet:

| Bet | Numbers | Pays | Chance, single zero | Chance, double zero | Edge, single zero | Edge, double zero |
|---|---|---|---|---|---|---|
| Straight | 1 | 35 to 1 | 2.70% | 2.63% | 2.703% | 5.263% |
| Split | 2 | 17 to 1 | 5.41% | 5.26% | 2.703% | 5.263% |
| Street or trio | 3 | 11 to 1 | 8.11% | 7.89% | 2.703% | 5.263% |
| Corner or first four (0-1-2-3) | 4 | 8 to 1 | 10.81% | 10.53% | 2.703% | 5.263% |
| Top line 0-00-1-2-3 | 5 | 6 to 1 | | 13.16% | | 7.895% |
| Six line | 6 | 5 to 1 | 16.22% | 15.79% | 2.703% | 5.263% |
| Dozen or column | 12 | 2 to 1 | 32.43% | 31.58% | 2.703% | 5.263% |
| Red, black, odd, even, 1-18, 19-36 | 18 | 1 to 1 | 48.65% | 47.37% | 2.703% | 5.263% |

The payouts and the 5.26% and 7.89% double-zero figures agree with the [Wizard of Odds roulette page](https://wizardofodds.com/games/roulette/). The list of bets, including which trios exist on each layout, follows the [roulette article on Wikipedia](https://en.wikipedia.org/wiki/Roulette), which also derives the 1/37 edge.

The library builds the full catalogue of legal bets for each layout, so it can read a bet from its numbers alone. `17-20` is a split because 17 and 20 sit next to each other on the felt. `16-17-19-20` is a corner, `0-2-3` is a trio on a single-zero table, and `5-9` is rejected because no single chip covers those two numbers. When a pair of numbers is not a bet, it is read as a range, so `13-18` becomes the six line from 13 to 18.

## Combining bets

When you place several bets, the calculator adds up the net result of every chip for each pocket. Two very different layouts can then be compared on the same terms. Here are some of them, from `npm run example`:

| Layout | Wheel | Stake | Chance of profit | Break even | Expected result | Edge | Best / worst |
|---|---|---|---|---|---|---|---|
| 10 on red | European | 10 | 48.65% | 0% | -0.27 | 2.703% | +10 / -10 |
| 10 on dozen 1, 10 on dozen 2 | European | 20 | 64.86% | 0% | -0.54 | 2.703% | +10 / -20 |
| 10 on black, 10 on column 2 | European | 20 | 32.43% | 27.03% | -0.54 | 2.703% | +30 / -20 |
| 140 on 19-36, 50 on 13-18, 10 on 0 | European | 200 | 67.57% | 0% | -5.41 | 2.703% | +160 / -200 |
| 2 on 0, 2 on 00, 10 on 1-12 | American | 14 | 36.84% | 0% | -0.74 | 5.263% | +58 / -14 |

Black and column 2 overlap in an unusual way. Column 2 holds eight black numbers and four red ones. On the ten black numbers outside the column one bet wins 10 and the other loses 10, so 27.03% of spins end at exactly zero.

The fourth line is often sold as a system because it wins on two spins out of three. Its full distribution shows the trade:

```
  net    pockets  chance
  +160   1/37     2.70%    zero
  +100   6/37     16.22%   13 to 18
  +80    18/37    48.65%   19 to 36
  -200   12/37    32.43%   1 to 12
```

The three winning results average +88 chips, while the losing one costs 200. Multiply out and you get -200/37 = -5.41 chips per spin, which is 2.703% of the 200 staked. Since each bet has the same edge, any mix of them has it too. The test suite checks this on 1,000 random layouts across both wheels.

A higher chance of profit always comes with a smaller win or a bigger loss. The calculator puts both in front of you, so the choice is about the shape of the swings and not about beating the table.

## Single vs double zero

The American wheel adds a 00 pocket and keeps the same payouts. Every bet loses one more pocket's worth, and the edge rises from 1/37 (2.703%) to 2/38 (5.263%). A single number on 37 pockets wins 2.70% of the time, on 38 pockets 2.63%. On red the expected loss per 10 chips doubles, from 0.27 to 0.53.

The five-number top line is worse still at 3/38, or 7.895%. A chip on 0-00-1-2-3 loses on average 0.79 per 10 staked. If you want to cover zero and double zero on an American table, two straight bets do it at the normal edge, as the last row of the combinations table shows.

## French la partage

On a French table with la partage, an even-money bet loses only half its stake when the ball lands on zero. The rule touches red, black, odd, even, 1-18 and 19-36, and nothing else. For one of those bets it cuts the edge in half, from 1/37 to 1/74, or 1.351%.

With a mix of bets the result lands in between, and the calculator works it out from the stakes. The 140/50/10 layout from above on a French table:

| Layout | Wheel | Chance of profit | Expected result | Edge | Best / worst |
|---|---|---|---|---|---|
| 140 on 19-36, 50 on 13-18, 10 on 0 | European | 67.57% | -5.41 | 2.703% | +160 / -200 |
| 140 on 19-36, 50 on 13-18, 10 on 0 | French | 67.57% | -3.51 | 1.757% | +230 / -200 |
| 10 on red | French | 48.65% | -0.14 | 1.351% | +10 / -10 |
| 10 on red, 10 on odd | French | 27.03% | -0.27 | 1.351% | +20 / -20 |

On zero the French version gets 70 back from the 140 on 19-36, so the best spin grows from +160 to +230. The six line and the straight bet still carry the full 2.703%, which is why the blend sits at 1.757%.

En prison, the other French rule, locks the even-money stake for one more spin instead of returning half. The library does not model it because the outcome depends on the next spin. For the rules of the French game and the call bets such as voisins du zéro, see the guide to [French roulette, la partage and call bets](https://roadplaslicer.github.io/slot-rtp-data/fr/roulette-francaise/?utm_source=github&utm_medium=readme&utm_campaign=Roadplaslicer) (in French).

## API

The source is `src/roulette.ts`. `dist/roulette.js` is the same code with the types stripped by `npm run build`, for browsers, and a test fails if the two drift apart.

```ts
import { analyzeText, parseLayout, analyze, findBet, catalog } from './src/roulette.ts';

const a = analyzeText('140 on high; 50 on 13-18; 10 on 0', 'european');
a.pWin;            // 0.6757 (25/37)
a.expectedValue;   // -5.405405405
a.houseEdge;       // 0.027027027
a.outcomes;        // [{ net: 160, count: 1, probability: 0.027, pockets: [0] }, ...]
a.byPocket;        // net result for every pocket, 0 to 36

findBet('17-20', 'european');   // { kind: 'split', name: 'split 17-20', pockets: [17, 20], payout: 17 }
findBet('0-00-1-2-3', 'american').payout;   // 6
```

| Function | Returns |
|---|---|
| `getWheel(id)` | `european`, `french` (la partage on) or `american`; 00 is pocket 37 |
| `catalog(id)` | Every legal bet on that layout, with pockets and payout |
| `findBet(text, id)` | One bet from a name (`red`, `dozen 2`, `1-18`, `col3`) or its numbers (`0-1-2-3`, `00`) |
| `parseLayout(text, id)` | Placements from text, one bet per line or separated by `;` |
| `analyze(placements, id)` | `pWin`, `pPush`, `pLose`, `expectedValue`, `houseEdge`, `standardDeviation`, `best`, `worst`, `coverage`, `outcomes`, `byPocket` |
| `analyzeText(text, id)` | `parseLayout` and `analyze` in one call |

French names work too: `rouge`, `noir`, `pair`, `impair`, `manque` and `passe`.

The web page reads the same library. Clicking a number or an outside box adds a chip to the text box, and the address bar keeps the layout, so `?wheel=french&bets=10 on red; 5 on 0` opens with those bets placed. To host your own copy, fork the repository and turn on GitHub Pages for `main`, root folder. There is nothing to build.

To see how a combination behaves over thousands of spins rather than one, try it in the [free roulette simulator with live stats](https://roadplaslicer.github.io/slot-rtp-data/free-roulette-simulator/?utm_source=github&utm_medium=readme&utm_campaign=Roadplaslicer).

## FAQ

### How do you calculate roulette odds for several bets at once?

Work out the net result of all your chips for each pocket, then count how many pockets give each result. Divide by 37 or 38 and you have the probability of every outcome. The calculator does exactly this, and it handles overlapping bets such as black plus column 2, where adding the separate chances would go wrong.

### Which roulette bet has the best odds?

Every bet on a single-zero wheel has the same 2.703% edge, so no bet is better in the long run. Even-money bets on a French table with la partage are the cheapest at 1.351%. On an American wheel avoid 0-00-1-2-3, at 7.895% instead of 5.263%.

### Does covering more numbers improve my odds?

It raises the chance that a spin ends in profit, but each win is smaller. The expected loss stays at the house edge times your total stake. Covering 25 of 37 numbers with the 140/50/10 layout wins 67.57% of spins and still loses 5.41 chips per spin on average.

### What are the odds on American roulette compared with European?

A single number wins 1 time in 38 instead of 1 in 37 for the same 35 to 1 payout. The edge on every bet goes from 2.703% to 5.263%, and to 7.895% on the five-number bet.

### Is there a roulette strategy that beats the house edge?

No. Each bet loses a fixed share of its stake on average, and a combination of bets loses the stake-weighted mix of those shares. The tests check this on 1,000 random layouts.

## License

Code under the [MIT license](LICENSE). Payouts and house edges are computed by the code and checked against the published figures linked above.
