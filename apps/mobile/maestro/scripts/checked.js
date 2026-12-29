// Arranges state through the API (Connect RPC with JSON), the way the web's browser tests
// do. SERVER comes from the command line, PASSWORD from the flow. (Maestro scripts cannot
// import each other, so each one carries these two helpers.)
function call(method, body, token) {
  const headers = { "content-type": "application/json" };
  if (token) headers.authorization = `Bearer ${token}`;
  const response = http.post(`${SERVER}/api/${method}`, { headers, body: JSON.stringify(body) });
  if (!response.ok) throw new Error(`${method}: ${response.status} ${response.body}`);
  return json(response.body);
}

function signUp(prefix) {
  const handle = `${prefix}${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
  const response = call("tokuly.identity.v1.AuthService/SignUp", {
    email: `${handle}@e2e.tokuly.test`,
    password: PASSWORD,
    handle,
    displayName: `${prefix} ${handle.slice(-4)}`,
    birthdate: "2007-05-05",
    acceptTerms: true,
    client: { deviceId: `maestro-${handle}` },
  });
  return { handle, token: response.accessToken, id: response.me.user.id };
}

// `me` has a channel without videos and a stamp pack without stamps.
if (typeof CHECKED === "undefined")
  throw new Error(
    "Give CHECKED, the address of maestro/checked.mjs on the host (the flow's header says how).",
  );
// The flow is about what this server hands out: without it, it fails here and says so.
function requireServer(name, address) {
  try {
    http.get(address);
  } catch (error) {
    throw new Error(
      `Nothing answers at ${name} (${address}): start it first, as the flow's header says. ${error}`,
    );
  }
}
requireServer("CHECKED", CHECKED);
const me = signUp("me");
const tail = me.handle.slice(-4);
call(
  "tokuly.video.v1.ChannelService/CreateChannel",
  { handle: `ch_${me.handle}`.slice(0, 24), name: `ゆるvlog ${tail}` },
  me.token,
);
const { pack } = call(
  "tokuly.stamp.v1.StampStudioService/CreatePack",
  { name: `ねこ ${tail}` },
  me.token,
);
output.me = me.handle;
output.meId = me.id;
output.packId = pack.summary.id;
output.title = `文化祭の準備 ${tail}`;
