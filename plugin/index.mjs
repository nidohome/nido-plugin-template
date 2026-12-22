// Example: a lamp with a small web interface.
//   GET  /state  → { "id": "a4c138f2", "on": true, "level": 60 }
//   POST /state  ← { "on": true, "level": 60 }
async function ask(address, body) {
  const r = await fetch(`http://${address}/state`, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(5000)
  }).catch(() => { throw new Error('Die Lampe antwortet nicht'); });
  if (!r.ok) throw new Error(`Die Lampe meldet Fehler ${r.status}`);
  return r.json();
}
const state = (s) => ({ on: Boolean(s.on), brightness: s.level });

export default {
  pollSec: 10,

  async discover(ctx) {
    const address = String(ctx.config.ip || '').trim();
    if (!address) return [];
    const s = await ask(address);
    return [{ key: s.id, name: 'Lampe', type: 'light', brand: 'Example', capabilities: ['on', 'brightness'], address: { ip: address }, state: state(s) }];
  },

  async poll(ctx, device) {
    return state(await ask(device.address.ip));
  },

  async command(ctx, device, command) {
    const body = {};
    if (command.on !== undefined) body.on = command.on;
    if (command.brightness !== undefined) body.level = command.brightness;
    await ask(device.address.ip, body);
  }
};
