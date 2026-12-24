import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import test from 'node:test';

const read = path => readFile(new URL(path, import.meta.url), 'utf8');
const json = async path => JSON.parse(await read(path));

test('the plugin reaches Figma without the ChatGPT connector', async () => {
  const plugin = await json('../.codex-plugin/plugin.json');
  assert.equal(plugin.apps, undefined);
  await assert.rejects(access(new URL('../.app.json', import.meta.url)));
  const { mcpServers } = await json('../.mcp.json');
  assert.equal(mcpServers['figma-official'].url, 'https://mcp.figma.com/mcp');
});

test('the docs give a login command for both the app and the CLI', async () => {
  const [server] = Object.keys((await json('../.mcp.json')).mcpServers);
  for (const path of ['../skills/figma-connect/SKILL.md', '../README.md', '../../../README.md']) {
    const text = await read(path);
    assert.ok(text.includes(`codex mcp login ${server}`), path);
    // The app keeps OAuth credentials in a separate store from the CLI.
    assert.ok(text.includes(`codex --enable secret_auth_storage mcp login ${server}`), path);
  }
});

test('the marketplace lists the plugin under the name used in the docs', async () => {
  const { name, plugins } = await json('../../../.agents/plugins/marketplace.json');
  const entry = plugins.find(plugin => plugin.name === 'figma-connect');
  assert.equal(entry?.source.path, './plugins/figma-connect');
  assert.ok((await read('../../../README.md')).includes(`codex plugin add figma-connect@${name}`));
});
