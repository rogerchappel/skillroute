import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';

const packageJson = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));

test('declared Node engine floor is supported by the CI runtime', async () => {
  assert.equal(packageJson.engines?.node, '>=20', 'package engine declaration should match the supported Node 20 baseline');
  const workflow = await readFile(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');
  assert.match(workflow, /node-version:\s*\[20,/, 'CI matrix must include the declared minimum Node major');
  const runtime = spawnSync(process.execPath, ['-p', 'process.versions.node'], { encoding: 'utf8' });
  assert.equal(runtime.status, 0, runtime.stderr);
  assert.ok(Number(runtime.stdout.trim().split('.')[0]) >= 20, 'test runtime must satisfy package engine floor');
});
