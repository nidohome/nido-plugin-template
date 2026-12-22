// Packs a plugin folder into one file that Nido can install.
//   node pack.mjs            packs plugin/
//   node pack.mjs my-folder
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const dir = process.argv[2] || 'plugin', stop = (text) => { console.error(text); process.exit(1); };
let manifest;
try { manifest = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8')); } catch (e) { stop(`${dir}/manifest.json: ${e.message}`); }
if (!/^[a-z][a-z0-9-]{0,39}$/.test(manifest.id)) stop('"id" may only contain lowercase letters, digits and hyphens');
if (!/^\d+\.\d+\.\d+$/.test(manifest.version)) stop('"version" must look like 1.0.0');

const files = {};
for (const e of readdirSync(dir, { withFileTypes: true, recursive: true })) {
  const full = join(e.parentPath, e.name), name = relative(dir, full).split(sep).join('/');
  if (!e.isFile() || name === 'manifest.json' || name.split('/').some((p) => p.startsWith('.'))) continue;
  if (name.startsWith('node_modules/') || name.endsWith('.node')) stop(`${name}: plugins must not contain npm packages or native modules`);
  files[name] = readFileSync(full).toString('base64');
}
if (!files[manifest.main]) stop(`"main" points to ${manifest.main}, but that file is missing`);
writeFileSync(`${manifest.id}.nido`, JSON.stringify({ nido: 1, manifest, files }));
console.log(`${manifest.id}.nido is ready (${Object.keys(files).length} files)`);
