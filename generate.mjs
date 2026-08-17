// Writes the two generated parts of the fixture:
//   src/bulk/*.js  filler whose only job is to add up to the requested megabytes
//   src/app/*.ts   100 small files for measure.mjs to parse one at a time
// Only the byte total of the .js matters: TypeScript's ProjectService weighs
// every program root it does not consider TypeScript against
// maxProgramSizeForNonTsFiles (20MB, not configurable).
import fs from 'node:fs';
import path from 'node:path';

const megabytes = Number(process.argv[2]);
if (!Number.isFinite(megabytes) || megabytes < 1) {
  console.error('usage: node generate.mjs <megabytes>');
  process.exit(1);
}

const src = path.join(import.meta.dirname, 'src');
const bulk = path.join(src, 'bulk');
const app = path.join(src, 'app');
for (const dir of [bulk, app]) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
}

const filler = `/*${'x'.repeat(1024 * 1024)}*/\n`;
for (let i = 0; i < megabytes; i++) {
  fs.writeFileSync(path.join(bulk, `bulk${i}.js`), `${filler}export const bulk${i} = ${i};\n`);
}
for (let i = 0; i < 100; i++) {
  fs.writeFileSync(path.join(app, `app${i}.ts`), `export const app${i}: number = ${i};\n`);
}

console.log(`wrote ${megabytes} files to src/bulk (~${megabytes}MB of .js) and 100 to src/app`);
