#!/usr/bin/env node
// ==========================================================================
// Country data check
// ==========================================================================
// Proves the country list from the built _core/atlas.js (not the source file): the Region section is
// taken out of the assembled script, so this tests what ships and what a picker reads at runtime. It
// prints the count, the nine markets that carry a profile, ten entries picked at random, and the
// dialling-code lookups for India, the UAE and Saudi Arabia, then fails if any of them is wrong.
//
//   node _core/regions/countries-check.mjs
//
// Add --seed 1234 to repeat one run of the random sample.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(path.dirname(fileURLToPath(import.meta.url))));
const BANNER = '// ==========================================================================\n';
const js = fs.readFileSync(path.join(ROOT, '_core/atlas.js'), 'utf8');

const marks = [...js.matchAll(/\/\/ =+\n\/\/ ([^\n]+)\n\/\/ =+\n/g)].map((m) => ({ title: m[1], at: m.index }));
const i = marks.findIndex((m) => m.title.startsWith('Region: '));
if (i < 0) {
  console.error('_core/atlas.js: the Region section was not found. Run node _core/build.mjs first.');
  process.exit(1);
}
const end = marks.findIndex((m, n) => n > i && !m.title.startsWith('Region: '));
const src = js.slice(marks[i].at, end > 0 ? marks[end].at : js.length);
const { region } = new Function(`${src}\nreturn { region: regionApi };`)();

const file = JSON.parse(fs.readFileSync(path.join(ROOT, '_core/regions/countries.json'), 'utf8'));
const fail = [];
const check = (label, got, want) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) fail.push(`${label}: got ${JSON.stringify(got)}, wanted ${JSON.stringify(want)}`);
  return ok;
};

// ------------------------------------------------------------------ count
const list = region.countries();
const expected = file.source.iso.count;
console.log(`Country list: ${list.length} entries`);
for (const [k, s] of Object.entries(file.source)) console.log(`  ${k}: ${s.name}\n     ${s.url} (read ${s.retrieved})`);
check('count against the source', list.length, expected);
check('count against ISO 3166-1', list.length, 249);
check('every entry has a name', list.filter((c) => !c.name).length, 0);
check('every entry has an alpha-3', list.filter((c) => !/^[A-Z]{3}$/.test(c.alpha3)).length, 0);
check('every entry has a numeric code', list.filter((c) => !/^\d{3}$/.test(c.numeric)).length, 0);
check('codes are unique', new Set(list.map((c) => c.code)).size, list.length);

// ------------------------------------------------------------------ the nine profiles
const linked = list.filter((c) => c.profile);
console.log(`\nLinked to a market profile (${linked.length}):`);
for (const c of linked) {
  const p = region.get(c.code);
  const ok = !!p && p.dial === c.dial;
  if (!ok) fail.push(`${c.code}: profile link ${c.profile} does not match the country entry`);
  console.log(`  ${c.code} ${c.alpha3} ${c.numeric}  ${c.name.padEnd(24)} ${String(c.dial).padEnd(6)} ${c.profile}  ${ok ? 'ok' : 'FAIL'}`);
}
check('nine profiles linked', linked.length, 9);
check('profile files match Atlas.region.get', linked.map((c) => region.get(c.code) ? region.get(c.code).dial : null), linked.map((c) => c.dial));

// ------------------------------------------------------------------ the unconfirmed
console.log(`\nNo dialling code confirmed (${file.unconfirmed.length}): ${file.unconfirmed.join(', ')}`);
for (const code of file.unconfirmed) {
  const c = region.country(code);
  if (!c || c.dial !== null || !c.note) fail.push(`${code}: should be null with a note`);
}
check('null dials are null and noted', list.filter((c) => c.dial === null).map((c) => c.code).sort(), file.unconfirmed.slice().sort());

// ------------------------------------------------------------------ ten at random
const arg = process.argv.indexOf('--seed');
const seed = arg > 0 ? Number(process.argv[arg + 1]) : Math.floor(Math.random() * 1e9);
let state = seed >>> 0 || 1;
const random = () => {
  state ^= state << 13; state >>>= 0;
  state ^= state >> 17;
  state ^= state << 5; state >>>= 0;
  return state / 4294967296;
};
const pool = list.slice();
const picks = [];
while (picks.length < 10 && pool.length) picks.push(pool.splice(Math.floor(random() * pool.length), 1)[0]);
picks.sort((a, b) => a.code.localeCompare(b.code));
console.log(`\nTen at random (seed ${seed}):`);
for (const c of picks) {
  console.log(`  ${c.name.padEnd(38)} ${c.code}  ${c.alpha3}  ${c.numeric}  dial ${String(c.dial).padEnd(5)} trunk ${c.trunk === null ? '-' : c.trunk}`);
  check(`${c.code} in the list`, region.country(c.code) ? region.country(c.code).name : null, c.name);
}
console.log(`  (repeat this sample: node _core/regions/countries-check.mjs --seed ${seed})`);

// ------------------------------------------------------------------ dial lookups
const want = [
  ['India', 'IN', '+91'],
  ['United Arab Emirates', 'AE', '+971'],
  ['Saudi Arabia', 'SA', '+966'],
];
console.log('\nDialling-code lookups:');
for (const [name, code, dial] of want) {
  const byCode = region.dial(code);
  const byDial = region.byDial(dial).map((c) => c.code);
  const byInternational = region.byDial(`00${dial.slice(1)}`).map((c) => c.code);
  const inNumber = region.byDial(`${dial}501234567`).map((c) => c.code);
  const ok = byCode === dial && byDial.includes(code) && byInternational.includes(code) && inNumber.includes(code);
  if (!ok) fail.push(`${name}: dial(${code}) gave ${JSON.stringify(byCode)}, byDial(${dial}) gave ${JSON.stringify(byDial)}, byDial(00…) gave ${JSON.stringify(byInternational)}`);
  console.log(`  ${name.padEnd(22)} dial('${code}') = ${byCode.padEnd(5)} byDial('${dial}') = [${byDial.join(', ')}]  behind 00 = [${byInternational.join(', ')}]  in a full number = [${inNumber.join(', ')}]  ${ok ? 'ok' : 'FAIL'}`);
}
check('a shared code answers every country that uses it', region.byDial('+1').length > 1, true);
check('a number with no country answers []', region.byDial('+999123'), []);
check('an unknown code answers null', region.country('ZZ'), null);
check('dial of an unknown code answers empty', region.dial('ZZ'), '');

// ------------------------------------------------------------------ result
if (fail.length) {
  console.error(`\n${fail.length} FAILED:`);
  for (const f of fail) console.error(`  ${f}`);
  process.exit(1);
}
console.log(`\nAll country data checks passed: ${list.length} countries, ${list.filter((c) => c.dial).length} with a dialling code.`);
