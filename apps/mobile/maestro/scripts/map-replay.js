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

// The viewer; a friend on a trip with a note in the middle of it; another with a note and no way.
const me = signUp("me");
const rider = signUp("ri");
const other = signUp("ot");
for (const friend of [rider, other]) {
  call("tokuly.social.v1.FriendService/SendFriendRequest", { userId: friend.id }, me.token);
  call("tokuly.social.v1.FriendService/SendFriendRequest", { userId: me.id }, friend.token);
}

const START = { lat: 35.6595, lng: 139.7005 };

function report(who, samples) {
  call("tokuly.geo.v1.LocationService/ReportLocations", { samples }, who.token);
}

const isAt = (position, ms) => ({
  position,
  accuracyMeters: 10,
  recordedAt: new Date(ms).toISOString(),
});

function share(who) {
  call(
    "tokuly.geo.v1.LocationService/SetGhostMode",
    { userIds: [], mode: "GHOST_MODE_PRECISE" },
    who.token,
  );
  const rules = call("tokuly.notes.v1.NoteService/GetNoteRules", {}, who.token);
  call("tokuly.notes.v1.NoteService/AgreeToNoteRules", { version: rules.version }, who.token);
}

function note(who, text) {
  const body = { text, visibility: "VISIBILITY_FRIENDS", onMap: true };
  return call("tokuly.notes.v1.NoteService/CreateNote", body, who.token).note.id;
}

/** The server takes one position a second. */
function wait(ms) {
  const until = Date.now() + ms;
  while (Date.now() < until);
}

share(rider);
share(other);
report(other, [isAt({ lat: START.lat - 0.004, lng: START.lng + 0.006 }, Date.now())]);
output.theirs = `ラーメン ${other.handle.slice(-4)}`;
note(other, output.theirs);

report(rider, [isAt(START, Date.now())]);
const trip = call(
  "tokuly.geo.v1.TripService/StartTrip",
  {
    destination: { position: { lat: START.lat + 0.02, lng: START.lng + 0.05 } },
    mode: "TRAVEL_MODE_DRIVE",
  },
  rider.token,
).trip;
for (let step = 1; step <= 5; step++) {
  wait(1100);
  report(rider, [
    isAt({ lat: START.lat + step * 0.002, lng: START.lng + step * 0.002 }, Date.now()),
  ]);
  if (step === 3) note(rider, "橋をわたった");
}
call("tokuly.geo.v1.TripService/EndTrip", { tripId: trip.id }, rider.token);

// The viewer's own walk, earlier on the same day (or as much of it as there was yet).
const day = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
const midnight = new Date(`${day}T00:00:00+09:00`).getTime();
const from = Math.max(midnight, Date.now() - 4 * 3600000);
const every = Math.min(120000, (Date.now() - from) / 40);
report(
  me,
  Array.from({ length: 30 }, (_, step) =>
    isAt({ lat: START.lat - 0.008 + step * 0.0004, lng: START.lng - 0.004 }, from + step * every),
  ),
);

output.me = me.handle;
