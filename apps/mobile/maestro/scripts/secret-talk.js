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

const CONVERSATIONS = "tokuly.chat.v1.ConversationService";
const SECRET = "tokuly.chat.v1.SecretTalkService";

/** A friend of `me`; the list names them `fr <last four of the handle>`. */
function friendOf(me) {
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
  return friend;
}

// `me` (who the app signs in as) with two friends: one has a direct conversation with me, from
// which I start a secret talk; the other started one with me, which waits to be accepted.
const me = signUp("me");
output.enabled = call(`${CONVERSATIONS}/GetCapabilities`, {}, me.token).capabilities
  .secretTalkEnabled
  ? "yes"
  : "no";
if (output.enabled === "yes") {
  const friend = friendOf(me);
  const direct = call(`${CONVERSATIONS}/OpenDirect`, { userId: me.id }, friend.token);
  call(
    "tokuly.chat.v1.MessageService/SendMessage",
    {
      conversationId: direct.conversation.id,
      clientId: `maestro-${Date.now()}`,
      text: "やっほー！あそぼ",
    },
    friend.token,
  );
  const other = friendOf(me);
  const invited = call(`${SECRET}/StartSecretTalk`, { userId: me.id }, other.token);
  output.me = me.handle;
  output.meId = me.id;
  output.friendToken = friend.token;
  output.direct = direct.conversation.id;
  output.invited = invited.conversation.id;
}
