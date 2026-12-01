import { loadCases } from './mock-server.mjs';

function fail(errors, message) {
  errors.push(message);
}

function keys(value, output = []) {
  if (Array.isArray(value)) {
    for (const item of value) keys(item, output);
  } else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      output.push(key);
      keys(item, output);
    }
  }
  return output;
}

export function validateContract(document) {
  const errors = [];
  if (!document || typeof document !== 'object') {
    return ['contract document must be an object'];
  }
  if (document.version !== 1) fail(errors, 'version must be 1');
  if (!Array.isArray(document.cases) || document.cases.length === 0) {
    fail(errors, 'cases must be a non-empty array');
    return errors;
  }

  const ids = new Set();
  for (const [index, item] of document.cases.entries()) {
    const label = item.id ?? `case ${index}`;
    if (!item.id || ids.has(item.id)) fail(errors, `${label}: id is missing or duplicated`);
    ids.add(item.id);
    for (const side of ['request', 'response', 'expect']) {
      if (!item[side] || typeof item[side] !== 'object') fail(errors, `${label}: ${side} must be an object`);
    }
    const request = item.request ?? {};
    if (!/^tokuly\.[a-z0-9.]+\.[A-Za-z]+Service$/.test(request.service ?? '')) {
      fail(errors, `${label}: request.service must be a fully-qualified Tokuly service`);
    }
    if (!/^[A-Z][A-Za-z0-9]*$/.test(request.method ?? '')) {
      fail(errors, `${label}: request.method must be a PascalCase RPC name`);
    }
    if (request.path !== `/${request.service}/${request.method}`) {
      fail(errors, `${label}: request.path must match /service/method`);
    }

    for (const key of keys(request.body).concat(keys(item.response?.body))) {
      if (key.includes('_')) fail(errors, `${label}: JSON key ${key} is not protoJSON lowerCamelCase`);
    }

    if (!Number.isInteger(item.response?.status) || item.response.status < 100 || item.response.status > 599) {
      fail(errors, `${label}: response.status must be an HTTP status`);
    }
    if (!Object.hasOwn(item.response ?? {}, 'body') && !Object.hasOwn(item.response ?? {}, 'bodyText')) {
      fail(errors, `${label}: response must contain body or bodyText`);
    }
    if (!['success', 'error'].includes(item.expect?.kind)) {
      fail(errors, `${label}: expect.kind must be success or error`);
    }
  }
  return errors;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const errors = validateContract(await loadCases());
  if (errors.length) {
    for (const error of errors) console.error(error);
    process.exit(1);
  }
  console.log('contract cases are valid');
}
