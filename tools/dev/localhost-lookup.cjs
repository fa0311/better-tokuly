// Makes Node find every name under `.localhost` on this machine (RFC 6761, section 6.3), where the system's
// resolver does not: a container without systemd's (`getent hosts a.localhost` says nothing there).
//
//   NODE_OPTIONS="--require=$PWD/tools/dev/localhost-lookup.cjs" <command>
//
// For the browser tests under a Japanese name (docs/develop/testing.md). A browser and curl know it themselves.
const dns = require("node:dns");

const own = (name) => (/(^|\.)localhost\.?$/i.test(name) ? "localhost" : name);

const { lookup } = dns;
dns.lookup = Object.assign((name, ...rest) => lookup(own(name), ...rest), lookup);
const promised = dns.promises.lookup;
dns.promises.lookup = (name, ...rest) => promised(own(name), ...rest);
