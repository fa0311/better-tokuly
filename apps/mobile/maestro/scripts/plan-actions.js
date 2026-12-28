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

// `me`, and a `friend` with a public place, a plan `me` is asked to and a community `me` is not in,
// with a plan of its own; the friend sent the links of both plans (the community's by the address it
// had as an event).
const me = signUp("me");
const friend = signUp("fr", "Haruto");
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
const suffix = Date.now().toString(36);
const center = { lat: 35.6595, lng: 139.7005 };
const placeName = `Takoyaki ${suffix}`;
const place = call(
  "tokuly.geo.v1.PlaceService/CreatePlace",
  {
    name: placeName,
    emoji: "🐙",
    label: "PLACE_LABEL_CUSTOM",
    center,
    radiusMeters: 60,
    visibility: "VISIBILITY_PUBLIC",
    category: "food",
  },
  friend.token,
).place;
const plan = call(
  "tokuly.plans.v1.PlanService/CreatePlan",
  { title: "Movie night", inviteeIds: [me.id], place: { name: "Cinema", location: center } },
  friend.token,
).plan;
const made = call(
  "tokuly.community.v1.CommunityService/CreateCommunity",
  {
    name: `テニス部 ${suffix}`,
    handle: `e2e_${suffix}`,
    description: "Maestro のテスト用コミュニティ",
    category: "COMMUNITY_CATEGORY_CLUB",
    visibility: "COMMUNITY_VISIBILITY_PUBLIC",
  },
  friend.token,
).community;
const theirs = call(
  "tokuly.plans.v1.PlanService/CreatePlan",
  {
    communityId: made.id,
    title: "Morning practice",
    time: { startAt: new Date(Date.now() + 3 * 86400000).toISOString() },
    place: { name: "Tennis court", location: center },
  },
  friend.token,
).plan;
const talk = call(
  "tokuly.chat.v1.ConversationService/OpenDirect",
  { userId: me.id },
  friend.token,
).conversation;
[`/g/${made.handle}/events/${theirs.id}`, `/plans/${plan.id}`].forEach((path, index) => {
  call(
    "tokuly.chat.v1.MessageService/SendMessage",
    {
      conversationId: talk.id,
      text: `${SERVER}${path}`,
      clientId: `00000000-0000-4000-8000-${String(Date.now()).slice(-11)}${index}`,
    },
    friend.token,
  );
});

output.me = me.handle;
output.friend = friend.handle;
output.friendId = friend.id;
output.placeId = place.id;
output.placeName = placeName;
output.talkId = talk.id;
