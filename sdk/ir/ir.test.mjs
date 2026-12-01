import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const ir = JSON.parse(await readFile(new URL('./api.json', import.meta.url), 'utf8'));

test('IR is generated from the descriptor and covers the full API surface', () => {
  assert.equal(ir.schemaVersion, 1);
  assert.match(ir.descriptorSha256, /^[0-9a-f]{64}$/);
  assert.equal(ir.summary.fileCount, 29);
  assert.equal(ir.summary.serviceCount, 123);
  assert.equal(ir.summary.rpcCount, 1154);
  assert.equal(ir.summary.nonUnaryRpcCount, 4);
  assert.ok(ir.summary.messageCount > 1000);
  assert.ok(ir.summary.enumCount > 100);
});

test('IR links every RPC to existing request and response message types', () => {
  const paths = new Set();
  for (const rpc of ir.rpcs) {
    assert.ok(ir.services[rpc.service], rpc.service);
    assert.ok(ir.messages[rpc.requestType], rpc.requestType);
    assert.ok(ir.messages[rpc.responseType], rpc.responseType);
    assert.equal(rpc.path, `/${rpc.fullName}`);
    assert.ok(!paths.has(rpc.path), rpc.path);
    paths.add(rpc.path);
  }
});

test('IR exposes protoJSON field names and protobuf scalar kinds', () => {
  const request = ir.messages['tokuly.identity.v1.SignInRequest'];
  const deviceName = request.fields.find((field) => field.name === 'device_name');
  assert.equal(deviceName, undefined, 'nested field is not flattened into the parent');
  const client = request.fields.find((field) => field.name === 'client');
  assert.equal(client.jsonName, 'client');
  assert.equal(client.kind, 'message');
  assert.equal(client.typeName, 'tokuly.identity.v1.ClientInfo');

  const prefs = ir.messages['tokuly.social.v1.UpdateFollowPrefsRequest'];
  const muteSeconds = prefs.fields.find((field) => field.name === 'mute_seconds');
  assert.equal(muteSeconds.jsonName, 'muteSeconds');
  assert.equal(muteSeconds.kind, 'int64');
});

test('IR marks the known server-streaming RPCs', () => {
  const streaming = ir.rpcs.filter((rpc) => rpc.kind === 'server_streaming').map((rpc) => rpc.path).sort();
  assert.deepEqual(streaming, [
    '/tokuly.geo.v1.LocationService/WatchFriendLocations',
    '/tokuly.geo.v1.LocationService/WatchLiveShare',
    '/tokuly.media.v1.MediaService/WatchAsset',
    '/tokuly.social.v1.FriendService/DiscoverNearby',
  ]);
});
