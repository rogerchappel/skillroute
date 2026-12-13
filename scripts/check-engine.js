import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const workflow = await readFile(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');
assert.equal(manifest.engines?.node, '>=20', 'package.json must declare the supported Node floor');
assert.match(workflow, /node-version:\s*\[20,/, 'CI must test the declared Node 20 floor');
console.log('Node engine declaration matches the CI minimum runtime (Node 20).');
