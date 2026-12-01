import assert from 'node:assert/strict';
import test from 'node:test';
import { startContractServer } from './mock-server.mjs';
import { validateContract } from './validate.mjs';

test('contract cases are internally valid', async () => {
  const { document, close } = await startContractServer();
  await close();
  assert.deepEqual(validateContract(document), []);
});

test('mock server returns the success case and records the request', async () => {
  const { url, close } = await startContractServer();
  try {
    const response = await fetch(`${url}/tokuly.identity.v1.AuthService/GetAuthCapabilities`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'connect-protocol-version': '1',
        authorization: 'Bearer contract-token',
      },
      body: '{}',
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      capabilities: { passkeysAvailable: true },
    });

    const recorded = await fetch(`${url}/__contract/requests`).then((res) => res.json());
    assert.equal(recorded.requests.length, 1);
    assert.equal(recorded.requests[0].path, '/tokuly.identity.v1.AuthService/GetAuthCapabilities');
    assert.equal(recorded.requests[0].headers.authorization, 'Bearer contract-token');
    assert.deepEqual(recorded.requests[0].body, {});
  } finally {
    await close();
  }
});

test('mock server preserves Connect error details and x-tokuly-error', async () => {
  const { url, close } = await startContractServer();
  try {
    const response = await fetch(`${url}/tokuly.identity.v1.AuthService/CheckHandle`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ handle: 'rate-limited' }),
    });
    assert.equal(response.status, 429);
    assert.equal(response.headers.get('x-tokuly-error'), 'RATE_LIMITED');
    const body = await response.json();
    assert.equal(body.code, 'resource_exhausted');
    assert.equal(body.message, 'too many handle checks');
    assert.equal(body.details[0].value, 'RATE_LIMITED');
  } finally {
    await close();
  }
});

test('mock server returns a Connect error for an unmatched request', async () => {
  const { url, close } = await startContractServer();
  try {
    const response = await fetch(`${url}/tokuly.identity.v1.AuthService/NoSuchMethod`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{}',
    });
    assert.equal(response.status, 404);
    assert.equal((await response.json()).code, 'not_found');
  } finally {
    await close();
  }
});


test('mock server writes Connect server-streaming frames', async () => {
  const { url, close } = await startContractServer();
  try {
    const payload = JSON.stringify({});
    const frame = new Uint8Array(5 + payload.length);
    new DataView(frame.buffer).setUint32(1, payload.length, false);
    frame.set(new TextEncoder().encode(payload), 5);
    const response = await fetch(`${url}/tokuly.geo.v1.LocationService/WatchFriendLocations`, {
      method: 'POST',
      headers: {
        'content-type': 'application/connect+json',
        'connect-protocol-version': '1',
      },
      body: frame,
    });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-type'), 'application/connect+json');
    const bytes = Buffer.from(await response.arrayBuffer());
    assert.equal(bytes[0], 0);
    const firstLength = bytes.readUInt32BE(1);
    const first = JSON.parse(bytes.subarray(5, 5 + firstLength).toString('utf8'));
    assert.equal(first.friendLocation.user.id, 'user-1');
    assert.equal(bytes[bytes.length - 7], 2, 'the final frame is an end frame');

    const recorded = await fetch(`${url}/__contract/requests`).then((res) => res.json());
    const streamRequest = recorded.requests.at(-1);
    assert.equal(streamRequest.framed, true);
    assert.deepEqual(streamRequest.body, {});
  } finally {
    await close();
  }
});

test('mock server writes a streaming end-frame error', async () => {
  const { url, close } = await startContractServer();
  try {
    const payload = JSON.stringify({ token: 'expired-token' });
    const frame = new Uint8Array(5 + payload.length);
    new DataView(frame.buffer).setUint32(1, payload.length, false);
    frame.set(new TextEncoder().encode(payload), 5);
    const response = await fetch(`${url}/tokuly.geo.v1.LocationService/WatchLiveShare`, {
      method: 'POST',
      headers: { 'content-type': 'application/connect+json' },
      body: frame,
    });
    const bytes = Buffer.from(await response.arrayBuffer());
    const flags = bytes[0];
    const length = bytes.readUInt32BE(1);
    const end = JSON.parse(bytes.subarray(5, 5 + length).toString('utf8'));
    assert.equal(flags, 2);
    assert.equal(end.error.code, 'permission_denied');
  } finally {
    await close();
  }
});
