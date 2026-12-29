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

// `me` (who the app signs in as) and a `friend` a walk away who checked in, studies, has a
// hangout I am a member of (`friend-hangout.js` sends them in) and shows a community on their profile.
const me = signUp("me");
const friend = signUp("fr");
call("tokuly.social.v1.FriendService/SendFriendRequest", { userId: friend.id }, me.token);
call("tokuly.social.v1.FriendService/SendFriendRequest", { userId: me.id }, friend.token);
// An account starts hidden from its friends' maps.
call(
  "tokuly.geo.v1.LocationService/SetGhostMode",
  { userIds: [], mode: "GHOST_MODE_PRECISE" },
  friend.token,
);
call(
  "tokuly.geo.v1.LocationService/ReportLocations",
  {
    samples: [
      {
        position: { lat: 35.6625, lng: 139.6985 },
        accuracyMeters: 8,
        recordedAt: new Date().toISOString(),
        foreground: true,
      },
    ],
  },
  friend.token,
);
// Enough of them that the reel still plays when the flow looks at it.
for (const message of [
  "タピオカなう",
  "本屋さん",
  "カラオケ",
  "ラーメン",
  "プリクラ",
  "帰りのコンビニ",
])
  call(
    "tokuly.geo.v1.PlaceService/CheckIn",
    { position: { lat: 35.6625, lng: 139.6985 }, message },
    friend.token,
  );

const { conversation: hangout } = call(
  "tokuly.chat.v1.ConversationService/CreateGroup",
  {
    name: "いつメン",
    emoji: "🍜",
    memberIds: [me.id],
    membersCanInvite: true,
    asksFirst: true,
    linksForFriends: true,
    ownerCanClose: true,
  },
  friend.token,
);
call(
  "tokuly.chat.v1.GroupInviteService/RespondToGroupInvitation",
  { conversationId: hangout.id, accept: true },
  me.token,
);

const COMMUNITIES = "tokuly.community.v1.CommunityService";
const { community } = call(
  `${COMMUNITIES}/CreateCommunity`,
  {
    name: "ラーメン部",
    handle: `ramen_${friend.handle.slice(-8)}`,
    description: "Maestro のテスト用コミュニティ",
    category: "COMMUNITY_CATEGORY_CLUB",
    visibility: "COMMUNITY_VISIBILITY_PUBLIC",
  },
  friend.token,
);
call(
  `${COMMUNITIES}/UpdateMembership`,
  { communityId: community.id, showOnProfile: true },
  friend.token,
);
call(
  "tokuly.school.v1.StudyService/StartStudySession",
  { mode: "STUDY_MODE_STOPWATCH" },
  friend.token,
);

output.me = me.handle;
output.friend = friend.handle;
output.friendId = friend.id;
output.friendToken = friend.token;
output.hangout = hangout.id;
output.conversation = call(
  "tokuly.chat.v1.ConversationService/OpenDirect",
  { userId: friend.id },
  me.token,
).conversation.id;
