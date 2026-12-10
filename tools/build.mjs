// Turns src/roulette.ts into dist/roulette.js by stripping the type annotations.
// Uses the type stripper built into Node (22.13+ / 23.2+), so there is nothing to install.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import module from 'node:module';

const root = fileURLToPath(new URL('..', import.meta.url));
const HEADER = '// Generated from src/roulette.ts by tools/build.mjs. Edit the TypeScript source, then run npm run build.\n';

export function buildSource() {
  process.removeAllListeners('warning');
  const ts = readFileSync(`${root}src/roulette.ts`, 'utf8');
  const js = module.stripTypeScriptTypes(ts, { mode: 'strip' });
  // The stripper leaves blanks where types were. Tidy them so the file reads well;
  // the tests run the same checks against src and dist to prove nothing changed.
  const tidy = js.split('\n')
    .map((line) => line.replace(/\s+$/, '').replace(/(\S) {2,}/g, '$1 ').replace(/ ([,);])/g, '$1'))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n');
  return HEADER + tidy;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(`${root}dist/roulette.js`, buildSource());
  console.log('dist/roulette.js written');
}
