# Nido plugin specification

Nido is a self-hosted smart home server that runs on a device at the user's home. A plugin connects one kind of device or service to it, for example a brand of lamps. Lamps from every brand look the same in Nido, so a plugin only translates.

## Files

```
manifest.json     required
index.mjs         required, the code
lang/en.json      English translations of all texts people see
```

You may add more `.mjs` or `.json` files. Import them with relative paths.

## manifest.json

```json
{
  "id": "my-lamps",
  "name": "Meine Lampen",
  "version": "1.0.0",
  "author": "Your name",
  "description": "Ein kurzer Satz, was das Plugin kann.",
  "kind": "integration",
  "permissions": ["network"],
  "main": "index.mjs",
  "config": [
    { "key": "ip", "label": "IP-Adresse", "type": "text", "hint": "Steht im Router" },
    { "key": "token", "label": "Zugangsschlüssel", "type": "password" }
  ]
}
```

- `id`: lowercase letters, digits and hyphens, starts with a letter, at most 40 characters.
- `id` must not be one of the built-in plugins: `bluetooth`, `demo`, `govee`, `hue`, `matter`, `nas`, `nuki`, `shelly`, `webhook`, `wiz`.
- `version`: always three numbers, like `1.0.0`.
- `name`: at most 60 characters. `description`: at most 400 characters.
- `permissions`: `["network"]` if the plugin talks to anything, otherwise `[]`. Ask for nothing else.
- `config`: optional. Nido builds the settings form from it. `type` is `text`, `password`, `number` or `boolean`. `default` and `hint` are optional. Use `password` for every secret, Nido then never shows it again.

## index.mjs

```js
export default {
  pollSec: 10,                      // seconds between two polls, default 10
  async start(ctx) {},              // optional, runs once
  async stop(ctx) {},               // optional, close sockets and timers here
  async discover(ctx) { return []; },          // finds devices when the user taps "search devices"
  async poll(ctx, device) { return {}; },      // returns the current state of one device
  async command(ctx, device, command) {}       // carries out one command
};
```

Optional: `devicesChanged(ctx)` runs when the user adds, changes or removes a device.

`ctx` offers:

- `ctx.config`: the values from the settings form. When the user saves the form, Nido restarts the plugin.
- `ctx.devices`: the devices the user has added from this plugin.
- `ctx.report(device.id, { on: true })`: report a state at once, for devices that push changes. `ctx.report(device.id, {}, false, 'Grund')` marks a device as unreachable.
- `ctx.setAddress(device.id, { ip })`: store a new address when a device has moved in the network.
- `ctx.setConfig({ token })`: store a value permanently.
- `ctx.log('text')`: write to the server log. `console.log` goes nowhere.

### discover

Returns an array. Must finish within 12 seconds. Return `[]` if nothing is there.

```js
{
  key: 'a4c138f2',                  // stable and unique: serial number or MAC, never the IP address
  name: 'Stehlampe',
  type: 'light',
  brand: 'Example',
  model: 'E27',                     // optional
  capabilities: ['on', 'brightness'],
  address: { ip: '192.168.1.40' },  // anything you need to reach it, comes back as device.address
  state: { on: true, brightness: 60 }          // optional
}
```

`type` is one of: `light`, `switch`, `plug`, `cover`, `lock`, `sensor`, `camera`, `climate`, `tv`, `vacuum`, `appliance`, `garden`, `energy`, `nas`.

`capabilities` is any of: `on`, `brightness`, `color`, `kelvin`, `position`, `targetTemp`, `lock`, `latch`, `wake`, `snapshot`. List only what the device really can do. A sensor has `[]`.

### State, returned by poll and command

All fields are optional. Leave out what you do not know.

| Field | Meaning |
| --- | --- |
| `on` | `true` or `false` |
| `brightness` | 1 to 100 |
| `color` | `#rrggbb` |
| `kelvin` | color temperature |
| `colorMode` | `color` or `temp` |
| `position` | 0 closed, 100 open |
| `targetTemp`, `temperature` | degrees Celsius |
| `humidity`, `battery` | percent |
| `powerW`, `energyKwh` | power now, energy in total |
| `locked`, `open`, `motion`, `water` | `true` or `false` |

### command

`command` contains only the fields that should change: `on`, `brightness`, `color`, `kelvin`, `position`, `targetTemp`, `lock` (`lock`, `unlock` or `latch`), `wake`. Nido has already checked them against the capabilities and value ranges. When `brightness`, `color` or `kelvin` is set, `on` is `true` as well. `color` and `kelvin` never come together.

It must finish within 15 seconds. Resolve only after the device has accepted the command, because Nido then shows the new state. Return nothing, or the fields that turned out different from the request.

### Errors

Throw `new Error('…')` with a sentence that tells the user what to do. Nido shows it word for word. After two failed polls in a row a device counts as unreachable.

## Rules

- Plain JavaScript as an ES module for Node.js 24. No TypeScript, no build step, no npm packages. Use what Node brings along: `fetch`, `WebSocket`, `node:dgram`, `node:net`, `node:crypto`.
- The plugin runs in its own process with 128 MB of memory. It can use the network and read its own folder. It cannot write files, read other files, start programs or load native modules.
- Give every network request a timeout, for example `signal: AbortSignal.timeout(5000)`.
- Prefer the local interface of the device. Use a manufacturer's cloud only if there is no other way, and then say so in the description.
- Only contact the addresses the plugin needs. No tracking, no downloading code, no `eval`.
- Never log passwords or tokens, and never put them into an error message.
- Nido has no buttons for special actions of your plugin. Everything the user has to enter goes into `config`.

## Texts and languages

Write every text people see in German: `name`, `description`, `label`, `hint`, device names and error messages. The German text is the key for translations. Put the English version into `lang/en.json`:

```json
{
  "Meine Lampen": "My Lamps",
  "Die Lampe antwortet nicht": "The lamp isn't responding",
  "Fehler {0}": "Error {0}"
}
```

`{0}`, `{1}` stand for values. If your code throws `Fehler 404`, the key is `Fehler {0}`.
