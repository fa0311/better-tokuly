#!/usr/bin/env node
// The shared Metro's door, on its port (58085): what stands there for good, while the Metros behind it take turns.
// `dev.sh run metro` becomes this; pull-main.sh asks for a turn when main has moved:
//
//   run/metro.next      "<commit> <tree>": what to serve. Read at the start and at SIGHUP.
//   run/metro.turn      there while a turn is not over: nobody changes a tree meanwhile. Whoever asks makes it.
//   run/metro.of        the commit that is served, once it is
//   run/metro.tree      and its tree
//   run/metro.failed    a commit whose Metro did not start: the one before it goes on
//
// A turn: the new Metro starts beside the old one, from a tree of its own (served.sh), makes the app's bundle, and
// only then gets what is asked for from there on. The old one answers what it was asked before, and ends. So an app
// can be started at any moment, and one that runs keeps the bundle it has loaded, which is whole (`metro_settings`).
import { spawn } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import http from "node:http";
import net from "node:net";
import { homedir } from "node:os";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const run = join(process.env.TOKULY_DEV_HOME ?? join(homedir(), "tokuly-dev"), "run");
const PORT = Number(process.env.TOKULY_METRO_PORT ?? 58085);
const HOST = "127.0.0.1";
/** Each tree has its Metro on a port of its own: `metro_port` of served.sh. */
const portOf = (tree) => PORT + (basename(tree).endsWith("-2") ? 2 : 1);
/** How long an old Metro may take over what it was asked last, and a new one to answer and to make the bundle. */
const LAST_WORDS_MS = 120_000;
const START_MS = 600_000;

const file = (name) => join(run, `metro.${name}`);
const say = (words) => console.log(`${new Date().toISOString()} metro-door: ${words}`);
const pause = (ms) => new Promise((over) => setTimeout(over, ms));

let current;
const running = new Set();

function start(commit, tree, beside) {
  const port = portOf(tree);
  const dev = join(dirname(fileURLToPath(import.meta.url)), "dev.sh");
  const child = spawn(dev, ["metro-at", tree, String(port), ...(beside ? ["beside"] : [])], {
    stdio: ["ignore", "inherit", "inherit"],
  });
  const metro = { commit, tree, port, child, asked: 0, sockets: new Set(), over: false };
  running.add(metro);
  child.on("error", (error) => say(error.message));
  metro.ended = new Promise((ended) => {
    child.on("close", () => {
      metro.over = true;
      running.delete(metro);
      ended();
      // The server's supervisor starts everything again.
      if (metro === current) process.exit(1);
    });
  });
  return metro;
}

const get = (metro, path) =>
  new Promise((done, fail) => {
    const headers = {
      host: `localhost:${PORT}`,
      accept: "application/expo+json,application/json",
      "expo-platform": "android",
    };
    http
      .get({ host: HOST, port: metro.port, path, headers }, (answer) => {
        const got = [];
        answer.on("data", (chunk) => path === "/" && got.push(chunk));
        answer.on("end", () => done(Buffer.concat(got).toString()));
        answer.on("error", fail);
      })
      .on("error", fail);
  });

/** Whether it answers, and has made the bundle an app asks for first (one that cannot be made is the app's to say). */
async function ready(metro) {
  const until = Date.now() + START_MS;
  while (!metro.over && Date.now() < until) {
    try {
      const { launchAsset } = JSON.parse(await get(metro, "/"));
      const { pathname, search } = new URL(launchAsset.url);
      await Promise.race([get(metro, pathname + search), metro.ended, pause(until - Date.now())]);
      return !metro.over;
    } catch {
      await pause(500);
    }
  }
  return false;
}

async function end(metro) {
  const until = Date.now() + LAST_WORDS_MS;
  while (metro.asked > 0 && Date.now() < until) await pause(200);
  for (const socket of metro.sockets) socket.destroy();
  metro.child.kill();
  await metro.ended;
}

async function turn() {
  const [commit, tree] = readFileSync(file("next"), "utf8").trim().split(" ");
  if (commit === current?.commit) return;
  const next = start(commit, tree, Boolean(current));
  if (!(await ready(next))) {
    say(`the Metro of ${commit} did not start`);
    if (!current) process.exit(1);
    next.child.kill();
    await next.ended;
    writeFileSync(file("failed"), `${commit}\n`);
    return;
  }
  const before = current;
  current = next;
  writeFileSync(file("tree"), `${tree}\n`);
  writeFileSync(file("of"), `${commit}\n`);
  say(`serves ${commit}`);
  if (before) await end(before);
}

const door = http.createServer((request, response) => {
  const metro = current;
  metro.asked += 1;
  response.on("close", () => {
    metro.asked -= 1;
  });
  const onward = http.request(
    {
      host: HOST,
      port: metro.port,
      method: request.method,
      path: request.url,
      headers: request.headers,
    },
    (answer) => {
      response.writeHead(answer.statusCode, answer.headers);
      answer.pipe(response);
    },
  );
  onward.on("error", (error) => {
    if (response.headersSent) response.destroy();
    else response.writeHead(502).end(String(error));
  });
  response.on("close", () => onward.destroy());
  request.pipe(onward);
});
// The app's lines to Metro (its log, a reload): they end with it, and the app opens them again.
door.on("upgrade", (request, socket, head) => {
  const { port, sockets } = current;
  const onward = net.connect(port, HOST, () => {
    const lines = [`${request.method} ${request.url} HTTP/1.1`];
    for (let i = 0; i < request.rawHeaders.length; i += 2)
      lines.push(`${request.rawHeaders[i]}: ${request.rawHeaders[i + 1]}`);
    onward.write(`${lines.join("\r\n")}\r\n\r\n`);
    onward.write(head);
    onward.pipe(socket).pipe(onward);
  });
  sockets.add(socket);
  for (const [one, other] of [
    [socket, onward],
    [onward, socket],
  ]) {
    one.on("error", () => other.destroy());
    one.on("close", () => other.destroy());
  }
  socket.on("close", () => sockets.delete(socket));
});

// The Metros go with it: the next door finds their ports free.
for (const signal of ["SIGTERM", "SIGINT"])
  process.on(signal, async () => {
    current = undefined;
    door.close();
    await Promise.all([...running].map(({ child, ended }) => child.kill() && ended));
    process.exit(0);
  });

let turning = Promise.resolve();
let waiting = 0;
const take = () => {
  waiting += 1;
  turning = turning.then(turn).finally(() => {
    waiting -= 1;
    if (waiting === 0) rmSync(file("turn"), { force: true });
  });
  return turning;
};
process.on("SIGHUP", take);
rmSync(file("failed"), { force: true });
await take();
// Whoever asks whether the port is open asks whether there is a Metro.
door.listen(PORT, HOST);
