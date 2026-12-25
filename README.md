# Nido Plugin Template

Start here to build a plugin for [Nido](https://nidohome.org), the self-hosted smart home. The example connects a lamp with a small web interface.

```
plugin/
  manifest.json     name, permissions and settings
  index.mjs         the code
  lang/en.json      English texts
AGENTS.md           the full specification, for you and for AI assistants
try.mjs             runs the plugin without Nido
pack.mjs            packs it into one file
```

You need [Node.js 24](https://nodejs.org) or newer. There is nothing to install and no build step.

## Build it with an AI

Open this folder in a coding assistant and tell it what you want:

> Read AGENTS.md. Turn the example in `plugin/` into a plugin for **[your device]**. Test it with `node try.mjs` and pack it with `node pack.mjs`.

Most assistants pick up `AGENTS.md` on their own.

## Build it yourself

1. Change `id`, `name` and `author` in `plugin/manifest.json`.
2. Write `discover`, `poll` and `command` in `plugin/index.mjs`. [AGENTS.md](AGENTS.md) explains every field.
3. Try it without Nido:

   ```
   node try.mjs --ip=192.168.178.40
   ```

4. Pack it:

   ```
   node pack.mjs
   ```

5. In Nido, open **Extensions** in the admin area, choose **Install file** and pick the `.nido` file.

For an update, raise the `version`, pack again and install the new file.

## Contributing

Bug reports, plugins, themes, code and test reports are welcome. The [contributing guide](https://github.com/nidohome/.github/blob/main/CONTRIBUTING.md) shows how to start, and you can reach us on [Discord](https://discord.gg/mFAbaxENmp).

## License

[MIT](LICENSE). Your plugin is yours, pick any license you like.
