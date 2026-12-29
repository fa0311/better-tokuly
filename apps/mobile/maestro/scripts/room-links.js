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

// `friend` keeps a space, a study room and a hangout, and a link to each that `me` holds. A hangout
// is a group, and so is its link.
const me = signUp("me", "Aoi");
const friend = signUp("fr", "Haruto");
befriend(me, friend);
const link = (kind, id) => {
  const room = { kind: `ROOM_KIND_${kind}`, id };
  const { invite } = call(
    "tokuly.invites.v1.RoomInviteService/CreateRoomInvite",
    { room },
    friend.token,
  );
  return { room, inviteId: invite.id, code: invite.code };
};
const hangout = call(
  "tokuly.chat.v1.ConversationService/CreateGroup",
  {
    name: "となりのクラス",
    emoji: "🎒",
    memberIds: [],
    membersCanInvite: true,
    asksFirst: true,
    linksForFriends: true,
    ownerCanClose: true,
  },
  friend.token,
).conversation;
const hangoutLink = call(
  "tokuly.chat.v1.GroupInviteService/CreateGroupInvite",
  { conversationId: hangout.id },
  friend.token,
).invite;
const links = {
  studyRoom: link(
    "STUDY_ROOM",
    call(
      "tokuly.school.v1.StudyRoomService/CreateStudyRoom",
      { title: "テスト前", audience: "ROOM_AUDIENCE_INVITED" },
      friend.token,
    ).room.id,
  ),
  // Booked, not open: an open one that nobody is inside of ends by itself.
  space: link(
    "SPACE",
    call(
      "tokuly.spaces.v1.SpaceService/ScheduleSpace",
      {
        title: "放課後ラジオ",
        audience: "SPACE_AUDIENCE_INVITED",
        scheduledAt: new Date(Date.now() + 3600000).toISOString(),
      },
      friend.token,
    ).space.id,
  ),
};
output.me = me.handle;
output.friendToken = friend.token;
output.links = links;
output.hangout = { id: hangout.id, inviteId: hangoutLink.id, code: hangoutLink.code };
