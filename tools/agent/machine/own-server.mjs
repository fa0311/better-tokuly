#!/usr/bin/env node
// What the servers of `dev.sh api-here` made in NATS and Meilisearch, neither of which has a command line
// tool here. For own-server.sh:
//
//   own-server.mjs list            one line each: `stream <name>`, `index <name>`
//   own-server.mjs drop <prefix>   deletes the streams `<prefix>_<KIND>` and the indexes `<prefix>__<kind>`
//
// Addresses from TOKULY_NATS_URL, TOKULY_MEILI_URL and TOKULY_MEILI_KEY (tools/dev/infra.sh env).
import { randomUUID } from "node:crypto";
import { connect } from "node:net";

/** One request to JetStream's API (subjects `$JS.API.…`, https://docs.nats.io/reference/reference-protocols/nats_api_reference). */
function jetstream(subject, body = {}) {
  const { hostname, port } = new URL(process.env.TOKULY_NATS_URL);
  // One of its own: whoever listens on the same one gets the answer too.
  const inbox = `_INBOX.${randomUUID()}`;
  return new Promise((resolve, reject) => {
    const socket = connect({ host: hostname, port: Number(port || 4222) });
    let read = Buffer.alloc(0);
    socket.setTimeout(20_000, () => socket.destroy(new Error(`NATS did not answer ${subject}`)));
    socket.on("error", reject);
    socket.on("connect", () => {
      const text = JSON.stringify(body);
      socket.write(
        `CONNECT {"verbose":false,"pedantic":false}\r\nSUB ${inbox} 1\r\n` +
          `PUB ${subject} ${inbox} ${Buffer.byteLength(text)}\r\n${text}\r\n`,
      );
    });
    socket.on("data", (chunk) => {
      read = Buffer.concat([read, chunk]);
      const start = read.indexOf(`MSG ${inbox} `);
      const end = start < 0 ? -1 : read.indexOf("\r\n", start);
      if (end < 0) return;
      const size = Number(read.subarray(start, end).toString().split(" ").pop());
      if (read.length < end + 2 + size) return;
      socket.destroy();
      const answer = JSON.parse(read.subarray(end + 2, end + 2 + size).toString());
      if (answer.error) reject(new Error(`${subject}: ${answer.error.description}`));
      else resolve(answer);
    });
  });
}

async function streams() {
  const names = [];
  for (;;) {
    const page = await jetstream("$JS.API.STREAM.NAMES", { offset: names.length });
    names.push(...(page.streams ?? []));
    if (!page.streams?.length || names.length >= page.total) return names;
  }
}

async function meili(path, method = "GET") {
  const answer = await fetch(`${process.env.TOKULY_MEILI_URL}${path}`, {
    method,
    headers: { authorization: `Bearer ${process.env.TOKULY_MEILI_KEY}` },
  });
  if (!answer.ok) throw new Error(`Meilisearch: ${method} ${path}: ${answer.status}`);
  return answer.json();
}

async function indexes() {
  const names = [];
  for (;;) {
    const page = await meili(`/indexes?limit=500&offset=${names.length}`);
    names.push(...page.results.map((index) => index.uid));
    if (!page.results.length || names.length >= page.total) return names;
  }
}

async function dropIndex(name) {
  const { taskUid } = await meili(`/indexes/${name}`, "DELETE");
  // Its queue may hold the work of a test run.
  for (let tries = 0; tries < 300; tries++) {
    const { status } = await meili(`/tasks/${taskUid}`);
    if (status === "succeeded") return;
    if (status === "failed" || status === "canceled")
      throw new Error(`Meilisearch: deleting ${name} ${status}`);
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`Meilisearch has not deleted ${name} within a minute`);
}

const [command, prefix] = process.argv.slice(2);
if (command === "list") {
  const [s, i] = await Promise.all([streams(), indexes()]);
  for (const name of s) console.log(`stream ${name}`);
  for (const name of i) console.log(`index ${name}`);
} else if (command === "drop" && /^\w+$/.test(prefix ?? "")) {
  // The whole rest of the name is the kind: `slot` does not take what is `slot_3`'s.
  const rest = (name, head) => (name.startsWith(head) ? name.slice(head.length) : "");
  const s = (await streams()).filter((name) => /^[A-Z]+$/.test(rest(name, `${prefix}_`)));
  const i = (await indexes()).filter((name) =>
    /^[a-z]+(_[a-z]+)*$/.test(rest(name, `${prefix}__`)),
  );
  for (const name of s) await jetstream(`$JS.API.STREAM.DELETE.${name}`);
  await Promise.all(i.map(dropIndex));
  if (s.length) console.log(`streams: ${s.join(" ")}`);
  if (i.length) console.log(`indexes: ${i.join(" ")}`);
} else {
  console.error("usage: own-server.mjs list | drop <prefix>");
  process.exit(2);
}
