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

function askToBeFriends(from, to) {
  const request = { userId: to.id, source: "FRIEND_SOURCE_HANDLE" };
  call("tokuly.social.v1.FriendService/SendFriendRequest", request, from.token);
}

// `me` (who the app signs in as). Six friends made here have the first missions, the badge of the fifth friend
// and the level that comes with it done before the app is opened, and the next ones are out of reach: what the
// app says of those would lie in front of the toast the flow swipes and presses.
const me = signUp("me");
output.me = me.handle;
output.id = me.id;
let friend;
for (let i = 0; i < 6; i++) {
  friend = signUp("fr");
  askToBeFriends(friend, me);
  askToBeFriends(me, friend); // asking back accepts
}

// The last of them has a study room, and invites to it when the flow says so (`several-toasts-now.js`).
output.beside = friend.handle;
const { room } = call(
  "tokuly.school.v1.StudyRoomService/CreateStudyRoom",
  { title: "トーストのへや", audience: "ROOM_AUDIENCE_INVITED" },
  friend.token,
);
output.rooms = JSON.stringify([{ id: room.id, token: friend.token }]);

// Three people who asked to be friends: each one accepted is a toast with a button, and stays
// eight seconds.
for (const name of ["flicked", "pulled", "pressed"]) {
  const person = signUp("fr");
  askToBeFriends(person, me);
  output[name] = person.handle;
}
