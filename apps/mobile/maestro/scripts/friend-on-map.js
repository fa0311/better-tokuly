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

// The app is signed in as `me` with the map open; what a friend does meanwhile comes one STEP at a time.
const PLACE = { lat: 35.6595, lng: 139.7005 };

if (STEP === "accounts") {
  const me = signUp(PREFIX || "me");
  const friend = signUp(PREFIX || "fr");
  output.me = me.handle;
  output.meId = me.id;
  output.friend = friend.handle;
  output.friendToken = friend.token;
} else if (STEP === "asks") {
  call(
    "tokuly.social.v1.FriendService/SendFriendRequest",
    { userId: output.meId },
    output.friendToken,
  );
} else if (STEP === "shares") {
  const at = {
    position: PLACE,
    accuracyMeters: 8,
    recordedAt: new Date().toISOString(),
    foreground: true,
  };
  // An account starts hidden from its friends' maps.
  call(
    "tokuly.geo.v1.LocationService/SetGhostMode",
    { userIds: [], mode: "GHOST_MODE_PRECISE" },
    output.friendToken,
  );
  call("tokuly.geo.v1.LocationService/ReportLocations", { samples: [at] }, output.friendToken);
} else if (STEP === "note") {
  const NOTES = "tokuly.notes.v1.NoteService";
  const rules = call(`${NOTES}/GetNoteRules`, {}, output.friendToken);
  call(`${NOTES}/AgreeToNoteRules`, { version: rules.version }, output.friendToken);
  const note = { text: "タピオカなう", visibility: "VISIBILITY_FRIENDS", onMap: true };
  output.note = call(`${NOTES}/CreateNote`, note, output.friendToken).note.id;
} else if (STEP === "deletes") {
  call("tokuly.notes.v1.NoteService/DeleteNote", { noteId: output.note }, output.friendToken);
} else if (STEP === "leaves") {
  call("tokuly.social.v1.FriendService/RemoveFriend", { userId: output.meId }, output.friendToken);
}
