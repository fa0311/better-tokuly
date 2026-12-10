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
  return {
    handle,
    token: response.accessToken,
    id: response.me.user.id,
    name: response.me.user.displayName,
  };
}

function agree(user) {
  const rules = call("tokuly.notes.v1.NoteService/GetNoteRules", {}, user.token);
  call("tokuly.notes.v1.NoteService/AgreeToNoteRules", { version: rules.version }, user.token);
}

// `me` and a `friend`, friends already. The friend wrote a note first, then I wrote a public
// one (it is on top of my home timeline) and the friend liked it.
const me = signUp("me");
const friend = signUp("fr");
const sent = call(
  "tokuly.social.v1.FriendService/SendFriendRequest",
  { userId: me.id, source: "FRIEND_SOURCE_HANDLE" },
  friend.token,
);
call(
  "tokuly.social.v1.FriendService/RespondFriendRequest",
  { requestId: sent.request.id, accept: true },
  me.token,
);
agree(me);
agree(friend);
const theirs = `Karaoke after school ${friend.handle.slice(-4)}`;
call(
  "tokuly.notes.v1.NoteService/CreateNote",
  { text: theirs, visibility: "VISIBILITY_FRIENDS" },
  friend.token,
);
const mine = `Going to the library ${me.handle.slice(-4)}`;
const posted = call(
  "tokuly.notes.v1.NoteService/CreateNote",
  { text: mine, visibility: "VISIBILITY_PUBLIC" },
  me.token,
);
call("tokuly.notes.v1.NoteService/LikeNote", { noteId: posted.note.id }, friend.token);

output.me = me.handle;
output.meToken = me.token;
output.mine = mine;
output.mineId = posted.note.id;
output.theirs = theirs;
output.friendHandle = friend.handle;
