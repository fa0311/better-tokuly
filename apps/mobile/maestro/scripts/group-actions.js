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

function signUp(prefix, name) {
  const handle = `${prefix}${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
  const response = call("tokuly.identity.v1.AuthService/SignUp", {
    email: `${handle}@e2e.tokuly.test`,
    password: PASSWORD,
    handle,
    displayName: name || `${prefix} ${handle.slice(-4)}`,
    birthdate: "2007-05-05",
    acceptTerms: true,
    client: { deviceId: `maestro-${handle}` },
  });
  return { handle, token: response.accessToken, id: response.me.user.id };
}

// `me` with a `friend`, a group of the two and one `me` does not know, and a community of `me` the
// friend is in.
const me = signUp("me");
const friend = signUp("fr", "Haruto");
const other = signUp("ot", "Mei");
function befriend(one, two) {
  const { request } = call(
    "tokuly.social.v1.FriendService/SendFriendRequest",
    { userId: two.id, source: "FRIEND_SOURCE_HANDLE" },
    one.token,
  );
  call(
    "tokuly.social.v1.FriendService/RespondFriendRequest",
    { requestId: request.id, accept: true },
    two.token,
  );
}
befriend(friend, me);
befriend(friend, other);
const suffix = Date.now().toString(36);
const group = call(
  "tokuly.chat.v1.ConversationService/CreateGroup",
  { name: `Tennis ${suffix}`, memberIds: [me.id, other.id] },
  friend.token,
).conversation;
const made = call(
  "tokuly.community.v1.CommunityService/CreateCommunity",
  {
    name: `テニス部 ${suffix}`,
    handle: `e2e_${suffix}`,
    description: "Maestro のテスト用コミュニティ",
    category: "COMMUNITY_CATEGORY_CLUB",
    visibility: "COMMUNITY_VISIBILITY_PUBLIC",
  },
  me.token,
).community;
call("tokuly.community.v1.CommunityService/JoinCommunity", { communityId: made.id }, friend.token);

output.me = me.handle;
output.groupId = group.id;
output.handle = made.handle;
