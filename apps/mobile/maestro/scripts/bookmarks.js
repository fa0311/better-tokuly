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

// `me` posts a note and saves it into a collection of their own.
const me = signUp("me");
const rules = call("tokuly.notes.v1.NoteService/GetNoteRules", {}, me.token);
call("tokuly.notes.v1.NoteService/AgreeToNoteRules", { version: rules.version }, me.token);
const note = call(
  "tokuly.notes.v1.NoteService/CreateNote",
  { text: "maestro bookmark", visibility: "VISIBILITY_PUBLIC" },
  me.token,
).note;
const collection = call(
  "tokuly.engagement.v1.BookmarkService/CreateCollection",
  { name: "maestro shelf" },
  me.token,
).collection;
call(
  "tokuly.engagement.v1.BookmarkService/AddBookmark",
  { subject: { type: "SUBJECT_TYPE_NOTE", id: note.id }, collectionId: collection.id },
  me.token,
);
output.me = me.handle;
output.note = note.id;
