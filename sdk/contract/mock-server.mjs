import { readFile } from 'node:fs/promises';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

export async function loadCases(path = new URL('./cases.json', import.meta.url)) {
  return JSON.parse(await readFile(path, 'utf8'));
}

function sameJson(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (Array.isArray(a) || Array.isArray(b)) {
    return Array.isArray(a) && Array.isArray(b) &&
      a.length === b.length && a.every((value, index) => sameJson(value, b[index]));
  }
  if (typeof a === 'object') {
    const aKeys = Object.keys(a);
    const bKeys = Object.keys(b);
    return aKeys.length === bKeys.length &&
      aKeys.every((key) => Object.hasOwn(b, key) && sameJson(a[key], b[key]));
  }
  return false;
}

async function readBody(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const text = Buffer.concat(chunks).toString('utf8');
  if (!text) return { text, json: null };
  try {
    return { text, json: JSON.parse(text) };
  } catch {
    return { text, json: undefined };
  }
}

function writeJson(response, status, body, headers = {}) {
  response.writeHead(status, {
    'content-type': 'application/json',
    ...headers,
  });
  response.end(JSON.stringify(body));
}

export function createContractServer(document) {
  const requests = [];
  const cases = document.cases ?? [];

  return http.createServer(async (request, response) => {
    const url = new URL(request.url ?? '/', 'http://contract.invalid');
    const body = await readBody(request);

    if (url.pathname === '/__contract/requests' && request.method === 'GET') {
      writeJson(response, 200, { requests });
      return;
    }
    if (url.pathname === '/__contract/reset' && request.method === 'POST') {
      requests.length = 0;
      writeJson(response, 200, {});
      return;
    }

    requests.push({
      method: request.method,
      path: url.pathname,
      headers: request.headers,
      body: body.json,
      rawBody: body.text,
    });

    const found = cases.find((item) =>
      item.request.path === url.pathname && sameJson(item.request.body ?? {}, body.json ?? {})
    );

    if (!found) {
      writeJson(response, 404, {
        code: 'not_found',
        message: `no contract case for ${request.method} ${url.pathname}`,
      });
      return;
    }

    const headers = Object.fromEntries(
      Object.entries(found.response.headers ?? {}).map(([key, value]) => [key.toLowerCase(), value])
    );
    response.writeHead(found.response.status, headers);
    if (Object.hasOwn(found.response, 'bodyText')) {
      response.end(found.response.bodyText);
    } else {
      response.end(JSON.stringify(found.response.body ?? {}));
    }
  });
}

export async function startContractServer({ port = 0, host = '127.0.0.1' } = {}) {
  const document = await loadCases();
  const server = createContractServer(document);
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, resolve);
  });
  const address = server.address();
  return {
    server,
    document,
    url: `http://${host}:${address.port}`,
    close: () => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())),
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const portFlag = process.argv.indexOf('--port');
  const port = portFlag >= 0 ? Number(process.argv[portFlag + 1]) : 8080;
  const { url } = await startContractServer({ port });
  console.log(`Tokuly SDK contract mock server listening at ${url}`);
}
