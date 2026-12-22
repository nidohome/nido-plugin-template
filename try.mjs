// Runs the plugin without Nido.
//   node try.mjs                               finds devices and reads their state
//   node try.mjs --ip=192.168.178.40           with values for the settings form
//   node try.mjs --command='{"on":true}'       also sends a command to the first device
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = Object.fromEntries(process.argv.slice(2).map((a) => { const m = /^--([^=]+)=(.*)$/s.exec(a); if (!m) { console.error(`Unknown option ${a}`); process.exit(1); } return [m[1], m[2]]; }));
const { command, ...values } = args, dir = resolve('plugin'), manifest = JSON.parse(readFileSync(`${dir}/manifest.json`, 'utf8'));
const config = Object.fromEntries((manifest.config || []).map((f) => [f.key, values[f.key] ?? f.default]));
const devices = [];
const ctx = {
  config, devices,
  log: (...a) => console.log('log:', ...a),
  report: (id, patch, online = true, error) => console.log('report:', id, patch, online ? '' : `unreachable: ${error}`),
  setAddress: (id, patch) => console.log('setAddress:', id, patch),
  setConfig: (patch) => { Object.assign(config, patch); console.log('setConfig:', Object.keys(patch)); }
};
const plugin = (await import(pathToFileURL(`${dir}/${manifest.main}`).href)).default;
let code = 0;
try {
  await plugin.start?.(ctx);
  const found = (await plugin.discover?.(ctx)) || [];
  console.log(`${found.length} device(s) found`);
  for (const f of found) { devices.push({ ...f, id: `${manifest.id}:${f.key}`, integration: manifest.id, state: f.state || {}, address: f.address || {} }); console.log(f); }
  plugin.devicesChanged?.(ctx);
  if (command && devices[0]) console.log('command:', (await plugin.command(ctx, devices[0], JSON.parse(command))) ?? 'ok');
  if (plugin.poll) for (const d of devices) console.log('state:', d.name, await plugin.poll(ctx, d));
} catch (e) { console.error('Error:', e.message); code = 1; }
await plugin.stop?.(ctx);
process.exit(code);
