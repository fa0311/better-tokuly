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

const CONVERSATIONS = "tokuly.chat.v1.ConversationService";
const INVITES = "tokuly.chat.v1.GroupInviteService";

// `me` (who the app signs in as) has an anonymous group with one member in it, and is a member of
// somebody else's, which is in slow mode.
const me = signUp("me");
const other = signUp("ot", "Haruto");
function groupOf(owner, member, name) {
  const group = call(`${CONVERSATIONS}/CreateGroup`, { name, anonymous: true }, owner.token);
  const conversationId = group.conversation.id;
  const { invite } = call(`${INVITES}/CreateGroupInvite`, { conversationId }, owner.token);
  const joined = call(`${INVITES}/JoinGroupByInvite`, { code: invite.code }, member.token);
  const mine = joined.personas.filter((each) => each.id === joined.conversation.viewer.personaId);
  return { conversationId, persona: mine[0].name };
}
const own = groupOf(me, other, "Quiet room");
const slow = groupOf(other, me, "Slow room");
call(
  `${CONVERSATIONS}/UpdateGroup`,
  { conversationId: slow.conversationId, slowModeSeconds: 60 },
  other.token,
);

output.me = me.handle;
output.own = own.conversationId;
output.persona = own.persona;
output.slow = slow.conversationId;
