// `me` (who the app signs in as) and a friend who threw two reactions at them while the app was closed.
// The two helpers are explained in friend-actions.js.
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

const me = signUp("me");
const friend = signUp("fr");
call("tokuly.social.v1.FriendService/SendFriendRequest", { userId: friend.id }, me.token);
call("tokuly.social.v1.FriendService/SendFriendRequest", { userId: me.id }, friend.token);
for (const kind of ["MAP_REACTION_KIND_HEARTS", "MAP_REACTION_KIND_EYES"])
  call(
    "tokuly.social.v1.InteractionService/SendMapReaction",
    { userIds: [me.id], kind, intensity: 3 },
    friend.token,
  );

output.me = me.handle;
output.meId = me.id;
output.meToken = me.token;
output.friendToken = friend.token;
