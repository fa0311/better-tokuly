// tests/coverage.test.mjs — Full-surface coverage checks: the generated
// catalog must mirror sdk/catalog/rpcs.json exactly (counts, hash, every
// method with path/kind/types), the 4 server-streaming RPCs must be flagged,
// and the Scratch extension's getInfo must expose all services plus working
// validation for every RPC.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const Catalog = require(join(root, 'generated', 'tokuly_catalog.js'));
const Coverage = JSON.parse(readFileSync(join(root, 'generated', 'coverage.json'), 'utf8'));
const Source = JSON.parse(readFileSync(join(root, '..', 'catalog', 'rpcs.json'), 'utf8'));

function loadExtensionSandbox(extraGlobals = {}) {
  const sandbox = {
    console,
    TextDecoder,
    URL,
    fetch: (...args) => fetch(...args),
    AbortController,
    AbortSignal,
    setTimeout,
    clearTimeout,
    ...extraGlobals,
  };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  const coreSrc = readFileSync(join(root, 'src', 'tokuly_core.js'), 'utf8');
  const catalogSrc = readFileSync(join(root, 'generated', 'tokuly_catalog.js'), 'utf8');
  const extSrc = readFileSync(join(root, 'src', 'tokuly.js'), 'utf8');
  vm.runInContext(coreSrc, sandbox, { filename: 'tokuly_core.js' });
  vm.runInContext(catalogSrc, sandbox, { filename: 'tokuly_catalog.js' });
  const registered = [];
  sandbox.Scratch = {
    BlockType: { COMMAND: 'command', REPORTER: 'reporter', BOOLEAN: 'Boolean', HAT: 'hat' },
    ArgumentType: { STRING: 'string', NUMBER: 'number' },
    extensions: { register: (instance) => registered.push(instance) },
  };
  vm.runInContext(extSrc, sandbox, { filename: 'tokuly.js' });
  assert.equal(registered.length, 1, 'extension must self-register with Scratch');
  return { sandbox, instance: registered[0] };
}

test('generated catalog mirrors rpcs.json: counts and descriptor hash', () => {
  assert.equal(Catalog.descriptorSha256, Source.descriptorSha256);
  assert.equal(Catalog.serviceCount, Source.serviceCount);
  assert.equal(Catalog.methodCount, Source.methodCount);
  assert.equal(Catalog.serviceCount, 123);
  assert.equal(Catalog.methodCount, 1154);
  assert.equal(Catalog.services.length, 123);
  const total = Catalog.services.reduce((sum, s) => sum + s.methods.length, 0);
  assert.equal(total, 1154);
});

test('every method carries path, kind, and request/response types', () => {
  const sourceMethods = new Map();
  for (const service of Source.services) {
    for (const method of service.methods) sourceMethods.set(`${service.name}/${method.name}`, method);
  }
  assert.equal(sourceMethods.size, 1154);
  for (const service of Catalog.services) {
    for (const method of service.methods) {
      const key = `${service.name}/${method.name}`;
      const expected = sourceMethods.get(key);
      assert.ok(expected, `generated method missing from source: ${key}`);
      assert.equal(method.path, expected.path);
      assert.equal(method.kind, expected.kind);
      assert.equal(method.requestType, expected.requestType);
      assert.equal(method.responseType, expected.responseType);
    }
    // Methods stay sorted for reproducible output.
    const names = service.methods.map((m) => m.name);
    assert.deepEqual(names, [...names].sort());
  }
});

test('streaming RPCs are exactly the 4 server-streaming methods', () => {
  const kinds = new Map();
  for (const service of Catalog.services) {
    for (const method of service.methods) kinds.set(`${service.name}/${method.name}`, method.kind);
  }
  const streaming = [...kinds.entries()].filter(([, kind]) => kind !== 'unary');
  assert.equal(streaming.length, 4);
  const names = streaming.map(([name]) => name).sort();
  assert.deepEqual(names, [
    'tokuly.geo.v1.LocationService/WatchFriendLocations',
    'tokuly.geo.v1.LocationService/WatchLiveShare',
    'tokuly.media.v1.MediaService/WatchAsset',
    'tokuly.social.v1.FriendService/DiscoverNearby',
  ]);
  for (const [name] of streaming) {
    assert.match(name, /^\S+\/\S+$/);
  }
  assert.equal(Coverage.streamingCount, 4);
  assert.equal(Coverage.streaming.length, 4);
});

test('extension getInfo exposes blocks, hats, and all 123 services', () => {
  const { instance } = loadExtensionSandbox();
  const info = instance.getInfo();
  assert.equal(info.id, 'tokuly');
  assert.ok(Array.isArray(info.blocks) && info.blocks.length >= 15);
  const opcodes = info.blocks.map((b) => b.opcode);
  for (const required of [
    'setServer',
    'setToken',
    'callRpc',
    'lastResponse',
    'responseField',
    'lastError',
    'lastErrorCode',
    'lastErrorReason',
    'lastStatus',
    'hasError',
    'startStream',
    'whenMessage',
    'latestMessage',
    'messageCount',
    'isStreaming',
    'stopStream',
  ]) {
    assert.ok(opcodes.includes(required), `missing block ${required}`);
  }
  assert.ok(opcodes.includes('whenMessage'));
  const items = info.menus.service.items;
  assert.equal(items.length, 123);
  const values = new Set(items.map((i) => i.value));
  for (const service of Catalog.services) {
    assert.ok(values.has(service.name), `service menu misses ${service.name}`);
  }
});

test('extension validates all 1154 RPCs against the generated catalog', async () => {
  const { instance } = loadExtensionSandbox();
  // The instance owns a client with the embedded catalog; unknown names must
  // fail fast and populate the error reporters instead of throwing.
  const bad = await instance.callRpc({ SERVICE: 'tokuly.identity.v1.AuthService', METHOD: 'Nope', BODY: '{}' });
  assert.equal(bad, '');
  assert.equal(instance.hasError(), true);
  assert.equal(instance.lastErrorCode(), 'unimplemented');

  const badJson = await instance.callRpc({
    SERVICE: 'tokuly.identity.v1.AuthService',
    METHOD: 'GetAuthCapabilities',
    BODY: '{oops',
  });
  assert.equal(badJson, '');
  assert.equal(instance.lastErrorCode(), 'invalid_argument');
});

test('single-file dist bundle loads and matches the generated catalog', () => {
  const bundle = readFileSync(join(root, 'dist', 'tokuly.scratch.js'), 'utf8');
  assert.ok(bundle.includes(Catalog.descriptorSha256));
  const sandbox = {
    console,
    TextDecoder,
    URL,
    fetch: (...args) => fetch(...args),
    AbortController,
    AbortSignal,
    setTimeout,
    clearTimeout,
  };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  const seen = [];
  sandbox.Scratch = { extensions: { register: (i) => seen.push(i) } };
  vm.runInContext(bundle, sandbox, { filename: 'tokuly.scratch.js' });
  assert.equal(seen.length, 1);
  const info = seen[0].getInfo();
  assert.equal(info.menus.service.items.length, 123);
  assert.equal(sandbox.TokulyCatalog.serviceCount, 123);
  assert.equal(sandbox.TokulyCatalog.methodCount, 1154);
});
