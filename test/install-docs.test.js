import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectRegistryState,
  packageName,
  registryInstall,
  sourceInstall,
  unavailableNotice,
  installedExampleHeading,
  installedExampleCommand,
  npxTarballCommand,
  validateInstallDocs
} from '../scripts/check-install-docs.js';

const portableExample = `${installedExampleHeading}\n${installedExampleCommand}\n${npxTarballCommand}`;
const pinnedSourceInstall = sourceInstall('aaf351b77beea1703a89bc25b2ee2c515f1e3d95');

test('registry detection treats a successful npm view as published without running npm', () => {
  let invocation;
  const published = detectRegistryState((...args) => {
    invocation = args;
    return { status: 0, stdout: '"0.1.0"', stderr: '' };
  });

  assert.equal(published, true);
  assert.deepEqual(invocation, ['npm', ['view', packageName, 'version', '--json'], { encoding: 'utf8' }]);
});

test('registry detection treats E404 as unpublished', () => {
  assert.equal(detectRegistryState(() => ({ status: 1, stdout: '', stderr: 'npm error code E404' })), false);
  assert.equal(detectRegistryState(() => ({ status: 1, stdout: 'E404', stderr: '' })), false);
});

test('registry detection propagates non-E404 failures with diagnostic output', () => {
  assert.throws(
    () => detectRegistryState(() => ({ status: 1, stdout: '', stderr: 'npm error code EAI_AGAIN' })),
    /Could not determine npm registry state \(registry probe failure\): npm error code EAI_AGAIN/
  );
});

test('unpublished packages require source installation and reject registry installation', () => {
  assert.deepEqual(validateInstallDocs({
    'README.md': `Install now: ${pinnedSourceInstall}\n${unavailableNotice}\n${portableExample}`,
    'SKILL.md': `Install now: ${pinnedSourceInstall}\n${unavailableNotice}\n${portableExample}`
  }, false), []);

  assert.deepEqual(validateInstallDocs({
    'README.md': `\`\`\`bash\n${registryInstall}\n\`\`\``,
    'SKILL.md': `${pinnedSourceInstall}\n${unavailableNotice}\n${portableExample}`
  }, false), [
    `README.md must document a commit-pinned source install: ${sourceInstall('a'.repeat(40))}`,
    'README.md must label the registry install as unavailable until publication',
    'README.md must not present the unavailable registry install as executable',
    'README.md must distinguish the installed-user example from checkout examples',
    'README.md must run the installed-user example with local input paths',
    'README.md must document the npx CLI invocation from the pinned GitHub tarball'
  ]);
});

test('published packages require both registry and source installation paths', () => {
  const complete = `${registryInstall}\n${pinnedSourceInstall}\n${portableExample}`;
  assert.deepEqual(validateInstallDocs({
    'README.md': complete,
    'SKILL.md': complete
  }, true), []);

  assert.deepEqual(validateInstallDocs({
    'README.md': `${pinnedSourceInstall}\n${portableExample}`,
    'SKILL.md': complete
  }, true), [
    `README.md must document the published registry install: ${registryInstall}`
  ]);
});
