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
