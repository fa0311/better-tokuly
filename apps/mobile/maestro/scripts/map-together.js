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

// `me` (who the app signs in as), two friends side by side for four minutes (a gathering), a plan of
// one of them with me in it nearby, and a group with a friend of theirs who is none of mine.
const me = signUp(PREFIX || "me");
const hina = signUp(PREFIX || "hina");
const kai = signUp(PREFIX || "kai");
const stranger = signUp(PREFIX || "sora");
for (const [a, b] of [
  [me, hina],
  [me, kai],
  [hina, kai],
  [hina, stranger],
]) {
  call("tokuly.social.v1.FriendService/SendFriendRequest", { userId: b.id }, a.token);
  call("tokuly.social.v1.FriendService/SendFriendRequest", { userId: a.id }, b.token);
}
for (const who of [hina, kai]) {
  // An account starts hidden from its friends' maps.
  call(
    "tokuly.geo.v1.LocationService/SetGhostMode",
    { userIds: [], mode: "GHOST_MODE_PRECISE" },
    who.token,
  );
}
function report(who, lat, lng, minutesAgo) {
  const sample = {
    position: { lat, lng },
    accuracyMeters: 8,
    recordedAt: new Date(Date.now() - minutesAgo * 60000).toISOString(),
    foreground: true,
  };
  call("tokuly.geo.v1.LocationService/ReportLocations", { samples: [sample] }, who.token);
}
for (const minutesAgo of [4.5, 3.5, 2.5, 1.5, 0.5]) {
  report(hina, 35.6625, 139.6985, minutesAgo);
  report(kai, 35.66253, 139.69853, minutesAgo - 0.3);
}
call(
  "tokuly.plans.v1.PlanService/CreatePlan",
  {
    title: "花火みよ",
    emoji: "🎆",
    inviteeIds: [me.id],
    time: { startAt: new Date(Date.now() + 5 * 3600000).toISOString() },
    place: { name: "河川敷", location: { lat: 35.655, lng: 139.704 } },
  },
  hina.token,
);
output.group = call(
  "tokuly.chat.v1.ConversationService/CreateGroup",
  { name: "放課後メンバー", memberIds: [me.id, kai.id, stranger.id] },
  hina.token,
).conversation.id;
output.me = me.handle;
output.hina = hina.handle;
output.kai = kai.handle;
output.stranger = stranger.handle;
