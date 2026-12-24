import { readdir, stat } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';

const roots = ['test', 'tests'];
const expected = [];
for (const root of roots) {
  const entries = await readdir(root, { withFileTypes: true });
  for (const entry of entries) {
    const path = `${root}/${entry.name}`;
    if ((entry.isFile() || (entry.isSymbolicLink() && (await stat(path)).isFile()))
      && /\.test\.(?:js|cjs|mjs)$/.test(entry.name)) expected.push(path);
  }
}
expected.sort();
if (expected.length === 0) {
  console.error(`No test files found in ${roots.join(' and ')}.`);
  process.exit(1);
}

// Node's TAP reporter does not emit source filenames. Probe every expected file
// with the same runner and explicit path so omission and invalid paths fail.
for (const file of expected) {
  const result = spawnSync(process.execPath, ['--test', file], { encoding: 'utf8' });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    console.error(`npm test would not run ${file}:`);
    process.stderr.write(result.stderr || result.stdout);
    process.exit(result.status ?? 1);
  }
}
console.log(`Verified all ${expected.length} test files across ${roots.join(' and ')} with Node's test runner.`);
