#!/usr/bin/env node
// Runs a command (`android.sh use` runs all of its through this) and deletes the accounts that the Maestro flows
// in it made, once it is over, passed or not (apps/web/e2e/made-accounts.ts keeps the list and says the rest).
//
//   tools/dev/flow-accounts.mjs <command…>
//
// A flow's scripts can write no file and import nothing from each other, so they are listened to instead: Maestro's
// plain HTTP goes through a proxy here, which passes everything on as it is and writes down who signed up. An
// account made by hand in the app does not come this way, and neither does a password changed there:
// `maestro/scripts/signed-up.js` and `new-password.js` say those.
import { spawn } from "node:child_process";
import http from "node:http";
import { constants } from "node:os";
import {
  apiOf,
  beginAccounts,
  isSignUp,
  noteAccount,
  notePassword,
} from "../../apps/web/e2e/made-accounts.ts";

/** The header of a sign-in that says what its flow has just made in the app: an `account` or a `password`. */
const MADE = "x-tokuly-made-by-flow";

const proxy = http.createServer((request, response) => {
  const url = request.url ?? "";
  const made = isSignUp(url) ? "account" : request.headers[MADE];
  const sent = [];
  const got = [];
  const onward = http.request(
    url,
    // What is read here must not come compressed, as Maestro offers to take it.
    {
      method: request.method,
      headers: made ? { ...request.headers, "accept-encoding": "identity" } : request.headers,
    },
    (answer) => {
      response.writeHead(answer.statusCode ?? 502, answer.headers);
      answer.pipe(response);
      if (!made || answer.statusCode !== 200) return;
      answer.on("data", (chunk) => got.push(chunk));
      answer.on("end", () => {
        const { email, identifier, password } = JSON.parse(Buffer.concat(sent).toString());
        if (made === "password") {
          notePassword(password);
          return;
        }
        const { accessToken } = JSON.parse(Buffer.concat(got).toString());
        noteAccount({ api: apiOf(url), email: email ?? identifier, password, accessToken });
      });
    },
  );
  onward.on("error", (error) => {
    if (response.headersSent) response.destroy();
    else response.writeHead(502).end(String(error));
  });
  if (made) request.on("data", (chunk) => sent.push(chunk));
  request.pipe(onward);
});

const [command, ...args] = process.argv.slice(2);
if (!command) {
  console.error("usage: tools/dev/flow-accounts.mjs <command…>");
  process.exit(2);
}
await new Promise((listening) => proxy.listen(0, "127.0.0.1", listening));
const end = await beginAccounts();
const { port } = proxy.address();
const through = `-Dhttp.proxyHost=127.0.0.1 -Dhttp.proxyPort=${port} -Dhttp.nonProxyHosts=`;
const child = spawn(command, args, {
  stdio: "inherit",
  env: { ...process.env, MAESTRO_OPTS: `${process.env.MAESTRO_OPTS ?? ""} ${through}`.trim() },
});
// Whoever stops this stops the command; the accounts go once it has ended.
for (const signal of ["SIGTERM", "SIGINT", "SIGHUP"]) process.on(signal, () => child.kill(signal));
const status = await new Promise((ended) => {
  child.on("error", (error) => {
    console.error(`${command}: ${error.message}`);
    ended(127);
  });
  child.on("exit", (code, signal) => ended(code ?? 128 + constants.signals[signal]));
});
await end();
process.exit(status);
