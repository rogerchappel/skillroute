import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const packageName = '@rogerchappel/skillroute';
export const registryInstall = `npm install -g ${packageName}`;
export const sourceInstall = (ref) => `npm install -g https://github.com/rogerchappel/skillroute/archive/${ref}.tar.gz`;
export const sourceInstallPattern = /npm install -g https:\/\/github\.com\/rogerchappel\/skillroute\/archive\/(?:[0-9a-f]{7,40}|refs\/heads\/[A-Za-z0-9._/-]+)\.tar\.gz/;
export const expectedSourceRef = 'refs/heads/main';
export const unavailableNotice = `\`${registryInstall}\` is unavailable until the first npm publication.`;
export const installedExampleHeading = 'Installed-user example (run from any directory):';
export const installedExampleCommand = 'skillroute plan catalog.json task.txt --format markdown';
export const npxTarballCommand = 'npx --yes --package=https://github.com/rogerchappel/skillroute/archive/refs/heads/main.tar.gz skillroute --help';

export function validateInstallDocs(documents, published) {
  const errors = [];

  for (const [file, content] of Object.entries(documents)) {
    if (!sourceInstallPattern.test(content)) {
      errors.push(`${file} must document a current-default-branch source install: ${sourceInstall(expectedSourceRef)}`);
    }

    const installMatch = content.match(sourceInstallPattern);
    if (installMatch && !installMatch[0].endsWith(`/archive/${expectedSourceRef}.tar.gz`)) {
      errors.push(`${file} source install must use ${expectedSourceRef} to stay synchronized with the default branch`);
    }

    if (!published && !content.includes(unavailableNotice)) {
      errors.push(`${file} must label the registry install as unavailable until publication`);
    }

    if (!published && content.includes(`\`\`\`bash\n${registryInstall}\n\`\`\``)) {
      errors.push(`${file} must not present the unavailable registry install as executable`);
    }

    if (published && !content.includes(registryInstall)) {
      errors.push(`${file} must document the published registry install: ${registryInstall}`);
    }

    if (!content.includes(installedExampleHeading)) {
      errors.push(`${file} must distinguish the installed-user example from checkout examples`);
    }

    if (!content.includes(installedExampleCommand)) {
      errors.push(`${file} must run the installed-user example with local input paths`);
    }

    if (file === 'README.md' && !content.includes(npxTarballCommand)) {
      errors.push(`${file} must document the npx CLI invocation from the GitHub source tarball`);
    }
  }

  return errors;
}

export function detectRegistryState(run = spawnSync) {
  const result = run('npm', ['view', packageName, 'version', '--json'], {
    encoding: 'utf8'
  });

  if (result.status === 0) return true;
  const output = `${result.stderr || ''}\n${result.stdout || ''}`;
  if (/\bE404\b/.test(output)) return false;

  const detail = result.error?.message || output.trim() || `npm exited with status ${result.status}`;
  throw new Error(`Could not determine npm registry state (registry probe failure): ${detail}`);
}

function main() {
  const stateArgument = process.argv.find((argument) => argument.startsWith('--registry-state='));
  const published = stateArgument
    ? stateArgument.split('=', 2)[1] === 'published'
    : detectRegistryState();

  if (stateArgument && !['published', 'unpublished'].includes(stateArgument.split('=', 2)[1])) {
    throw new Error('Registry state must be published or unpublished');
  }

  const documents = Object.fromEntries(
    ['README.md', 'SKILL.md'].map((file) => [file, readFileSync(file, 'utf8')])
  );
  const errors = validateInstallDocs(documents, published);
  if (errors.length > 0) throw new Error(errors.join('\n'));

  console.log(`install docs ok (${published ? 'published' : 'unpublished'})`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main();
