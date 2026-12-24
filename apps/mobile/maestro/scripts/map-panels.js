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

// `me` (who the app signs in as) and a `friend` in Shibuya who is on the way to me and asks to be
// told each time I get to school.
const me = signUp("me");
const friend = signUp("fr");
call("tokuly.social.v1.FriendService/SendFriendRequest", { userId: friend.id }, me.token);
call("tokuly.social.v1.FriendService/SendFriendRequest", { userId: me.id }, friend.token);
for (const [who, lat, lng] of [
  [me, 35.658, 139.7016],
  [friend, 35.6625, 139.6985],
]) {
  // An account starts hidden from its friends' maps.
  call(
    "tokuly.geo.v1.LocationService/SetGhostMode",
    { userIds: [], mode: "GHOST_MODE_PRECISE" },
    who.token,
  );
  call(
    "tokuly.geo.v1.LocationService/ReportLocations",
    {
      samples: [
        {
          position: { lat, lng },
          accuracyMeters: 8,
          recordedAt: new Date().toISOString(),
          foreground: true,
        },
      ],
    },
    who.token,
  );
}
call(
  "tokuly.geo.v1.TripService/StartTrip",
  { destination: { userId: me.id }, mode: "TRAVEL_MODE_WALK", notifyOnArrival: true },
  friend.token,
);
call(
  "tokuly.geo.v1.SafetyService/CreatePlaceAlert",
  {
    subjectUserId: me.id,
    center: { lat: 35.6545, lng: 139.7075 },
    placeName: "学校",
    recurring: true,
    trigger: "ALERT_TRIGGER_ARRIVE",
  },
  friend.token,
);
output.me = me.handle;
output.friend = friend.handle;
