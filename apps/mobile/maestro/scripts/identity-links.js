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

// `me` and a `friend`, friends already. The friend wrote a note for friends, said something in a
// group with `me`, and commented on a plan `me` is invited to: three places to open the friend's
// profile from, by the face or the name.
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
const suffix = friend.handle.slice(-4);
const rules = call("tokuly.notes.v1.NoteService/GetNoteRules", {}, friend.token);
call("tokuly.notes.v1.NoteService/AgreeToNoteRules", { version: rules.version }, friend.token);
const note = `きょうの空きれい ${suffix}`;
call(
  "tokuly.notes.v1.NoteService/CreateNote",
  { text: note, visibility: "VISIBILITY_FRIENDS" },
  friend.token,
);
const groupName = `e2e group ${suffix}`;
const group = call(
  "tokuly.chat.v1.ConversationService/CreateGroup",
  { name: groupName, memberIds: [me.id] },
  friend.token,
);
call(
  "tokuly.chat.v1.MessageService/SendMessage",
  { conversationId: group.conversation.id, clientId: `maestro-${Date.now()}`, text: "集合〜！" },
  friend.token,
);
const plan = call(
  "tokuly.plans.v1.PlanService/CreatePlan",
  {
    title: `e2e picnic ${suffix}`,
    emoji: "🧺",
    time: {
      startAt: new Date(Date.now() + 2 * 24 * 3600 * 1000).toISOString(),
      timeZone: "Asia/Tokyo",
    },
    inviteeIds: [me.id],
  },
  friend.token,
).plan;
call(
  "tokuly.engagement.v1.CommentService/CreateComment",
  { subject: { type: "SUBJECT_TYPE_PLAN", id: plan.id }, text: "おにぎり持ってくね" },
  friend.token,
);
output.me = me.handle;
output.friend = friend.handle;
output.friendName = `fr ${suffix}`;
output.note = note;
output.groupName = groupName;
output.groupId = group.conversation.id;
output.planId = plan.id;
