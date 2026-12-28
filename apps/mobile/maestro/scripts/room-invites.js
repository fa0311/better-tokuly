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

function befriend(one, other) {
  const { request } = call(
    "tokuly.social.v1.FriendService/SendFriendRequest",
    { userId: other.id, source: "FRIEND_SOURCE_HANDLE" },
    one.token,
  );
  call(
    "tokuly.social.v1.FriendService/RespondFriendRequest",
    { requestId: request.id, accept: true },
    other.token,
  );
}

// `me` keeps one room of each kind; `friend` keeps a group and a community `me` holds a link to.
// `member` is only there because a group starts with two people.
const me = signUp("me", "Aoi");
const friend = signUp("fr", "Haruto");
const member = signUp("mb", "Sora");
befriend(me, friend);
befriend(me, member);
befriend(friend, member);
const suffix = Date.now().toString(36);
const groupOf = (one, name) =>
  call(
    "tokuly.chat.v1.ConversationService/CreateGroup",
    { name, memberIds: [member.id] },
    one.token,
  ).conversation.id;
const communityOf = (one, name, handle) =>
  call(
    "tokuly.community.v1.CommunityService/CreateCommunity",
    {
      name,
      handle,
      description: "Maestro のテスト用コミュニティ",
      category: "COMMUNITY_CATEGORY_CLUB",
      visibility: "COMMUNITY_VISIBILITY_HIDDEN",
    },
    one.token,
  ).community;
communityOf(me, "写真部", `e2e_m${suffix}`);
const theirs = communityOf(friend, "天文部", `e2e_f${suffix}`);

output.me = me.handle;
output.meToken = me.token;
output.friend = friend.handle;
output.group = groupOf(me, "放課後メンバー");
output.community = `e2e_m${suffix}`;
output.hangout = call(
  "tokuly.spaces.v1.HangoutService/CreateHangout",
  { name: "いつメン", emoji: "🛋️", membersCanInvite: true },
  me.token,
).hangout.id;
output.room = call(
  "tokuly.school.v1.StudyRoomService/CreateStudyRoom",
  { title: "テスト前", audience: "ROOM_AUDIENCE_INVITED" },
  me.token,
).room.id;
output.groupCode = call(
  "tokuly.chat.v1.GroupInviteService/CreateGroupInvite",
  { conversationId: groupOf(friend, "天体観測") },
  friend.token,
).invite.code;
output.communityCode = call(
  "tokuly.community.v1.CommunityService/CreateInvite",
  { communityId: theirs.id },
  friend.token,
).invite.code;
output.hangoutCode = call(
  "tokuly.invites.v1.RoomInviteService/CreateRoomInvite",
  {
    room: {
      kind: "ROOM_KIND_HANGOUT",
      id: call(
        "tokuly.spaces.v1.HangoutService/CreateHangout",
        { name: "となりのクラス", emoji: "🎒" },
        friend.token,
      ).hangout.id,
    },
  },
  friend.token,
).invite.code;
