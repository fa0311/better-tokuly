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

// A friend who posted where the viewer stands, five days ago, and is somewhere else now. Only the
// host can make a post old (`maestro/past.mjs`).
if (typeof PAST === "undefined")
  throw new Error(
    "Give PAST, the address of maestro/past.mjs on the host (the flow's header says how).",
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
requireServer("PAST", PAST);
const me = signUp("me");
const friend = signUp("fr");
call("tokuly.social.v1.FriendService/SendFriendRequest", { userId: friend.id }, me.token);
call("tokuly.social.v1.FriendService/SendFriendRequest", { userId: me.id }, friend.token);
const precise = { userIds: [], mode: "GHOST_MODE_PRECISE" };
call("tokuly.geo.v1.LocationService/SetGhostMode", precise, friend.token);

const spot = { lat: 43 + Math.random() * 0.9, lng: 142.2 + Math.random() * 1.2 };
const report = (position) => {
  const sample = { position, accuracyMeters: 10, recordedAt: new Date().toISOString() };
  call("tokuly.geo.v1.LocationService/ReportLocations", { samples: [sample] }, friend.token);
};
report({ lat: spot.lat + 0.0003, lng: spot.lng });
const rules = call("tokuly.notes.v1.NoteService/GetNoteRules", {}, friend.token);
call("tokuly.notes.v1.NoteService/AgreeToNoteRules", { version: rules.version }, friend.token);
output.text = `ここのラーメン ${friend.handle.slice(-4)}`;
const note = { text: output.text, visibility: "VISIBILITY_FRIENDS", onMap: true };
call("tokuly.notes.v1.NoteService/CreateNote", note, friend.token);
// The post is on the map a moment after it was made; the server takes one position a second.
let aged = 0;
for (const until = Date.now() + 15000; aged === 0 && Date.now() < until; ) {
  const response = http.post(`${PAST}/past`, {
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ userId: friend.id, days: 5 }),
  });
  if (!response.ok) throw new Error(`past: ${response.status} ${response.body}`);
  aged = json(response.body).aged;
}
if (aged === 0) throw new Error("the post never came onto the map");
for (const until = Date.now() + 1200; Date.now() < until; );
report({ lat: spot.lat + 0.05, lng: spot.lng });

output.me = me.handle;
output.lat = spot.lat.toFixed(6);
output.lng = spot.lng.toFixed(6);
