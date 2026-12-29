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

const post = (method, body, one) => call(`tokuly.${method}`, body, one.token);

// `me` (who the app signs in as) and four friends, each with a study room that nobody is invited to yet.
const me = signUp("me");
output.me = me.handle;
const rooms = [];
for (const title of ["いちばん", "にばんめ", "さんばんめ", "よんばんめ"]) {
  const friend = signUp("fr");
  const sent = post(
    "social.v1.FriendService/SendFriendRequest",
    { userId: me.id, source: "FRIEND_SOURCE_HANDLE" },
    friend,
  );
  post(
    "social.v1.FriendService/RespondFriendRequest",
    { requestId: sent.request.id, accept: true },
    me,
  );
  const { room } = post(
    "school.v1.StudyRoomService/CreateStudyRoom",
    { title, audience: "ROOM_AUDIENCE_INVITED" },
    friend,
  );
  rooms.push({ id: room.id, token: friend.token });
}
output.rooms = JSON.stringify(rooms);
output.id = me.id;
