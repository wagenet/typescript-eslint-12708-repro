// Parses every src/app/*.ts file the way ESLint would, one at a time, and
// reports how many distinct ts.Program instances the parser handed back.
// A healthy project shares one program across every file.
import fs from 'node:fs';
import path from 'node:path';
import { parseForESLint } from '@typescript-eslint/parser';

const dir = path.join(import.meta.dirname, 'src', 'app');
const files = fs.readdirSync(dir).map((f) => path.join(dir, f)).sort();

const programs = new Set();
let sourceFilesFirst = 0;
let sourceFilesLast = 0;
const started = performance.now();

for (const filePath of files) {
  const { services } = parseForESLint(fs.readFileSync(filePath, 'utf8'), {
    filePath,
    projectService: true,
    tsconfigRootDir: import.meta.dirname,
    sourceType: 'module',
    loc: true,
    range: true,
    comment: true,
    tokens: true,
  });
  const program = services.program;
  programs.add(program);
  const count = program.getSourceFiles().length;
  sourceFilesFirst ||= count;
  sourceFilesLast = count;
}

const elapsed = performance.now() - started;
console.log(`files parsed:          ${files.length}`);
console.log(`distinct ts.Programs:  ${programs.size}`);
console.log(`program source files:  ${sourceFilesFirst} -> ${sourceFilesLast}`);
console.log(`total:                 ${elapsed.toFixed(0)}ms (${(elapsed / files.length).toFixed(1)}ms/file)`);
