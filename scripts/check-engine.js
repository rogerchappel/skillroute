import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const workflow = await readFile(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');
assert.equal(manifest.engines?.node, '>=20', 'package.json must declare the supported Node floor');
const supportedNodeVersions = [20, 22, 24, 26];
const matrix = workflow.match(/node-version:\s*\[([^\]]+)\]/);
assert.ok(matrix, 'CI must declare a Node version matrix');
assert.deepEqual(
  matrix[1].split(',').map((version) => Number(version.trim())),
  supportedNodeVersions,
  'CI must test every declared supported Node major version in order',
);

const runtime = spawnSync(process.execPath, ['--input-type=module', '-e', `
  import assert from 'node:assert/strict';
  import { mkdtempSync } from 'node:fs';
  import { tmpdir } from 'node:os';
  import { join } from 'node:path';
  import { pathToFileURL } from 'node:url';
  const url = pathToFileURL(join(mkdtempSync(join(tmpdir(), 'skillroute-node-floor-')), 'contract.mjs')).href;
  assert.ok(url.startsWith('file:'));
  assert.ok(import.meta.resolve('node:fs'));
  assert.equal(typeof mkdtempSync, 'function');
`], { encoding: 'utf8' });
assert.equal(runtime.status, 0, `Node floor API contract failed:\n${runtime.stderr || runtime.stdout}`);
console.log('Node engine declaration matches CI and the runtime API contract.');
