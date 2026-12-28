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

// `me`, who has one thing of each kind that other domains put into the calendar, all in three days'
// time, and a trip that began the day before and goes on until the day after.
const me = signUp("me");
const suffix = Date.now().toString(36);
const day = (ahead) =>
  new Date(Date.now() + 9 * 3600 * 1000 + ahead * 24 * 3600 * 1000).toISOString().slice(0, 10);
const at = (hour) => `${day(3)}T${hour}:00:00+09:00`;
const community = call(
  "tokuly.community.v1.CommunityService/CreateCommunity",
  {
    name: `写真部 ${suffix}`,
    handle: `cal_${suffix}`,
    category: "COMMUNITY_CATEGORY_CLUB",
    visibility: "COMMUNITY_VISIBILITY_PUBLIC",
  },
  me.token,
).community;
const channel = call(
  "tokuly.video.v1.ChannelService/CreateChannel",
  { handle: `cal${suffix}`, name: `写真部 ${suffix}` },
  me.token,
).channel;
const make = (method, body) => call(`tokuly.${method}`, body, me.token);
make("plans.v1.PlanService/CreatePlan", {
  title: "e2e trip",
  emoji: "🏕️",
  time: { startDate: day(2), endDate: day(4) },
});
make("community.v1.CommunityEventService/CreateEvent", {
  communityId: community.id,
  title: "e2e event",
  startsAt: at(10),
  place: { name: "Yoyogi park" },
});
make("school.v1.ExamService/CreateExam", {
  name: "e2e exam",
  startDate: day(3),
  endDate: day(4),
});
make("school.v1.AssignmentService/CreateAssignment", { title: "e2e homework", dueAt: at(17) });
make("spaces.v1.SpaceService/ScheduleSpace", {
  title: "e2e room",
  audience: "SPACE_AUDIENCE_FRIENDS",
  scheduledAt: at(20),
});
make("live.v1.LiveStreamService/CreateStream", {
  channelId: channel.summary.id,
  title: "e2e stream",
  visibility: "VISIBILITY_PUBLIC",
  scheduledAt: at(21),
});
make("plans.v1.AnniversaryService/CreateCountdown", {
  title: "e2e countdown",
  emoji: "🎤",
  date: day(3),
});
output.me = me.handle;
output.day = day(3);
// Whether the calendar has to turn a page to show it.
output.nextPage = String(day(0).slice(0, 7) !== day(3).slice(0, 7));
