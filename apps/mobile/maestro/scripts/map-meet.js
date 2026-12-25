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

// The viewer and two friends east and west of a place that nobody else's test has near it.
const me = signUp("me");
const west = signUp("we");
const east = signUp("ea");
const spot = { lat: 43 + Math.random() * 0.9, lng: 142.2 + Math.random() * 1.2 };

function stands(who, lng) {
  call("tokuly.social.v1.FriendService/SendFriendRequest", { userId: who.id }, me.token);
  call("tokuly.social.v1.FriendService/SendFriendRequest", { userId: me.id }, who.token);
  const precise = { userIds: [], mode: "GHOST_MODE_PRECISE" };
  call("tokuly.geo.v1.LocationService/SetGhostMode", precise, who.token);
  const sample = {
    position: { lat: spot.lat, lng },
    accuracyMeters: 10,
    recordedAt: new Date().toISOString(),
  };
  call("tokuly.geo.v1.LocationService/ReportLocations", { samples: [sample] }, who.token);
}
stands(west, spot.lng - 0.02);
stands(east, spot.lng + 0.02);

function place(name, center) {
  const body = { name, emoji: "🐙", label: "PLACE_LABEL_CUSTOM", center };
  body.visibility = "VISIBILITY_PUBLIC";
  call("tokuly.geo.v1.PlaceService/CreatePlace", body, west.token);
}
output.near = `まんなかの店 ${me.handle.slice(-4)}`;
place(output.near, { lat: spot.lat + 0.0005, lng: spot.lng });
place("少しはなれた店", { lat: spot.lat + 0.01, lng: spot.lng });

output.me = me.handle;
output.west = west.handle;
output.east = east.handle;
