#!/usr/bin/env node
// Runs a command with the Android emulator (ANDROID_SERIAL) reaching servers of this machine under
// any name that ends in `.localhost`. Browsers and curl take such a name for the machine itself
// (RFC 6761, section 6.3); Android's resolver knows only `localhost`. An HTTP proxy on this
// machine answers for the names meanwhile, and the emulator's settings are put back at the end.
//   tools/agent/android.sh use tools/dev/localhost-names.mjs <command…>
// PORTS=<port>[,<port>…] are forwarded to the emulator's own `localhost` as well (Metro).
// How it is used: docs/develop/testing.md, "Under a Japanese name".
import { execFileSync, spawn } from "node:child_process";
import http from "node:http";
import net from "node:net";

const [command, ...args] = process.argv.slice(2);
if (!command || !process.env.ANDROID_SERIAL) {
  console.error("tools/agent/android.sh use tools/dev/localhost-names.mjs <command…>");
  process.exit(2);
}

/** The port on this machine a proxied address means, or nothing for another machine's. */
function portHere(address) {
  if (!URL.canParse(address)) return undefined;
  const url = new URL(address);
  return /(^|\.)localhost$/.test(url.hostname) ? Number(url.port || 80) : undefined;
}

function tunnel(socket, port, first) {
  const server = net.connect(port, "127.0.0.1", () => {
    server.write(first);
    socket.pipe(server).pipe(socket);
  });
  server.on("error", () => socket.destroy());
  socket.on("error", () => server.destroy());
}

const proxy = http.createServer((request, response) => {
  const port = portHere(request.url);
  if (!port) return response.writeHead(502).end();
  const { pathname, search } = new URL(request.url);
  const { method, headers } = request;
  const onward = http.request(
    { host: "127.0.0.1", port, path: pathname + search, method, headers },
    (answer) => {
      response.writeHead(answer.statusCode, answer.rawHeaders);
      answer.pipe(response);
    },
  );
  onward.on("error", () => response.destroy());
  request.pipe(onward);
});
// A WebSocket: the request as it came, for its path alone.
proxy.on("upgrade", (request, socket, head) => {
  const port = portHere(request.url);
  if (!port) return socket.destroy();
  const { pathname, search } = new URL(request.url);
  const lines = [`GET ${pathname}${search} HTTP/1.1`];
  for (let at = 0; at < request.rawHeaders.length; at += 2) {
    lines.push(`${request.rawHeaders[at]}: ${request.rawHeaders[at + 1]}`);
  }
  tunnel(socket, port, Buffer.concat([Buffer.from(`${lines.join("\r\n")}\r\n\r\n`), head]));
});
proxy.on("connect", (request, socket, head) => {
  const port = portHere(`http://${request.url}`);
  if (!port) return socket.end("HTTP/1.1 502 Not this machine\r\n\r\n");
  socket.write("HTTP/1.1 200 OK\r\n\r\n");
  tunnel(socket, port, head);
});

const adb = (...rest) => execFileSync("adb", rest, { stdio: ["ignore", "ignore", "inherit"] });
const extra = (process.env.PORTS ?? "").split(",").filter(Boolean);

proxy.listen(0, "127.0.0.1", () => {
  const own = `${proxy.address().port}`;
  const ports = [own, ...extra];
  let status = 1;
  const finish = () => {
    adb("shell", "settings", "put", "global", "http_proxy", ":0");
    for (const port of ports) adb("reverse", "--remove", `tcp:${port}`);
    process.exit(status);
  };
  for (const port of ports) adb("reverse", `tcp:${port}`, `tcp:${port}`);
  adb("shell", "settings", "put", "global", "http_proxy", `127.0.0.1:${own}`);
  const child = spawn(command, args, { stdio: "inherit" });
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"])
    process.on(signal, () => child.kill(signal));
  child.on("error", (error) => {
    console.error(error.message);
    finish();
  });
  child.on("exit", (code) => {
    status = code ?? 1;
    finish();
  });
});
