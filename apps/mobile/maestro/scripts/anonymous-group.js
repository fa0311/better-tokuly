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

// `me` (who the app signs in as), and an anonymous group of somebody else with one more member and
// something said in it, whose link asks its owner first.
const me = signUp("me");
const owner = signUp("ow", "Haruto");
const member = signUp("mb", "Mei");
const group = call(
  `${CONVERSATIONS}/CreateGroup`,
  { name: "Quiet room", anonymous: true },
  owner.token,
).conversation;
const { invite } = call(`${INVITES}/CreateGroupInvite`, { conversationId: group.id }, owner.token);
call(`${INVITES}/JoinGroupByInvite`, { code: invite.code }, member.token);
call(`${CONVERSATIONS}/UpdateGroup`, { conversationId: group.id, joinApproval: true }, owner.token);

output.me = me.handle;
output.groupId = group.id;
output.code = invite.code;
output.ownerToken = owner.token;
output.memberToken = member.token;
