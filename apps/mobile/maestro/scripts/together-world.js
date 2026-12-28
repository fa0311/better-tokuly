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

// `me`, a `friend` who studies in a room of their own, and a stranger (`host`), whose public room
// the friend listens in on later (together-room.js).
const me = signUp("me");
const friend = signUp("fr");
const host = signUp("ho");
for (const [from, to] of [
  [me, friend],
  [friend, me],
]) {
  call("tokuly.social.v1.FriendService/SendFriendRequest", { userId: to.id }, from.token);
}
call(
  "tokuly.school.v1.StudyRoomService/CreateStudyRoom",
  { title: "e2e study", audience: "ROOM_AUDIENCE_FRIENDS" },
  friend.token,
);
output.me = me.handle;
output.friendToken = friend.token;
output.hostToken = host.token;
