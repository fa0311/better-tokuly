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

// `me` (who the app signs in as) and a `friend`, friends already. Each wrote a note where they were,
// on the map; the friend's is on my home timeline.
const me = signUp("me");
const friend = signUp("fr");
call("tokuly.social.v1.FriendService/SendFriendRequest", { userId: friend.id }, me.token);
call("tokuly.social.v1.FriendService/SendFriendRequest", { userId: me.id }, friend.token);

function post(who, text, position) {
  const at = { position, accuracyMeters: 10, recordedAt: new Date().toISOString() };
  call("tokuly.geo.v1.LocationService/ReportLocations", { samples: [at] }, who.token);
  const rules = call("tokuly.notes.v1.NoteService/GetNoteRules", {}, who.token);
  call("tokuly.notes.v1.NoteService/AgreeToNoteRules", { version: rules.version }, who.token);
  const note = { text, visibility: "VISIBILITY_FRIENDS", onMap: true };
  return call("tokuly.notes.v1.NoteService/CreateNote", note, who.token).note.id;
}
output.me = me.handle;
output.mine = `展望台 ${me.handle.slice(-4)}`;
output.myNote = post(me, output.mine, { lat: 35.6586, lng: 139.7454 });
output.theirs = `スカイツリーなう ${friend.handle.slice(-4)}`;
output.theirNote = post(friend, output.theirs, { lat: 35.7101, lng: 139.8107 });
