import { readdirSync, readFileSync } from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const extensions = new Set(['.ts', '.tsx', '.mts', '.cts', '.js', '.jsx', '.mjs', '.cjs', '.css', '.prisma']);
const ignored = new Set(['generated', 'node_modules', '.next', 'dist']);
const limit = 150;
const fileLengths = new Map();

function scan(directory, descend = true) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (descend && entry.isDirectory() && !ignored.has(entry.name)) {
      scan(path);
    } else if (entry.isFile() && extensions.has(extname(entry.name))) {
      const content = readFileSync(path, 'utf8');
      const lineCount = content === '' ? 0 : content.replace(/\r?\n$/, '').split(/\r?\n/).length;
      if (lineCount > limit) fileLengths.set(relative(root, path).split('\\').join('/'), lineCount);
    }
  }
}

scan(root, false);
for (const directory of ['apps', 'packages', 'scripts', 'tests']) scan(join(root, directory));
for (const [path, lines] of [...fileLengths].sort(([a], [b]) => a.localeCompare(b))) {
  console.error(`${path} has ${lines} lines (limit ${limit})`);
}
if (fileLengths.size) {
  console.error(`${fileLengths.size} files exceed the limit.`);
  process.exitCode = 1;
} else {
  console.log('All checked source files are within 150 lines.');
}
