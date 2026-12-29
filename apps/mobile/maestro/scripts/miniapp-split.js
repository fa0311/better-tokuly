// Arranges state through the API (Connect RPC with JSON), the way the web's browser tests
// do. SERVER, MINIAPP, and MAILPIT must be local loopback services. SERVER and MINIAPP
// come from the command line; MAILPIT is this machine's (`tools/agent/android.sh use` says
// which) or local port 8025. PASSWORD comes from the flow. The device reaches the sample
// MiniApp through `adb reverse tcp:5180 tcp:5180`, or from outside where OUTSIDE is given
// (tools/ci/stand-in-flows.sh).
function call(method, body, token) {
  const headers = { "content-type": "application/json" };
  if (token) headers.authorization = `Bearer ${token}`;
  const response = http.post(`${SERVER}/api/${method}`, { headers, body: JSON.stringify(body) });
  if (!response.ok) throw new Error(`${method}: ${response.status} ${response.body}`);
  return json(response.body);
}

function signUp(prefix, birthdate) {
  const handle = `${prefix}${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
  const response = call("tokuly.identity.v1.AuthService/SignUp", {
    email: `${handle}@e2e.tokuly.test`,
    password: PASSWORD,
    handle,
    displayName: `${prefix} ${handle.slice(-4)}`,
    birthdate: birthdate || "2000-04-02",
    acceptTerms: true,
    client: { deviceId: `maestro-${handle}` },
  });
  return { handle, token: response.accessToken, id: response.me.user.id };
}

function befriend(from, to) {
  const sent = call(
    "tokuly.social.v1.FriendService/SendFriendRequest",
    { userId: to.id, source: "FRIEND_SOURCE_HANDLE" },
    from.token,
  );
  call(
    "tokuly.social.v1.FriendService/RespondFriendRequest",
    { requestId: sent.request.id, accept: true },
    to.token,
  );
}

function wait(ms) {
  const until = Date.now() + ms;
  while (Date.now() < until) {}
}

// The deployment's admin (TOKULY_ADMIN_USER), the browser tests' account with their
// password, so both can run against one API: the role comes once its address is verified,
// through the link Mailpit caught.
const ADMIN = "e2e-admin@e2e.tokuly.test";
const ADMIN_PASSWORD = "correct horse battery";
const MAIL =
  typeof MAILPIT !== "undefined"
    ? MAILPIT
    : typeof MAESTRO_MAILPIT !== "undefined"
      ? MAESTRO_MAILPIT
      : "http://127.0.0.1:8025";
// The flow is about what this server hands out: without it, it fails here and says so.
function requireServer(name, address) {
  try {
    http.get(address);
  } catch (error) {
    throw new Error(
      `Nothing answers at ${name} (${address}): start it first, as the flow's header says. ${error}`,
    );
  }
}
function requireLoopback(name, value) {
  if (
    typeof value !== "string" ||
    !/^http:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?(?:[/?#]|$)/i.test(value)
  ) {
    throw new Error(
      `${name} must use an HTTP loopback URL; refusing to run a mutating MiniApp flow.`,
    );
  }
}
/** `address`, of this machine, as the server and the app have it: OUTSIDE is the domain of tools/ci/outside. */
const asSeen = (address) =>
  typeof OUTSIDE === "undefined" ? address : `https://p${/:(\d+)$/.exec(address)[1]}.${OUTSIDE}`;
function admin() {
  const signIn = () =>
    call("tokuly.identity.v1.AuthService/SignIn", { identifier: ADMIN, password: ADMIN_PASSWORD });
  try {
    call("tokuly.identity.v1.AuthService/SignUp", {
      email: ADMIN,
      password: ADMIN_PASSWORD,
      handle: "e2e_admin",
      displayName: "Admin",
      birthdate: "1990-01-01",
      acceptTerms: true,
    });
  } catch (error) {
    // Made by an earlier run, or by the browser tests.
    if (!/already_exists|TAKEN/i.test(String(error))) throw error;
  }
  let auth = signIn();
  if ((auth.me.roles || []).indexOf("admin") >= 0) return auth.accessToken;
  if (!auth.me.emailVerified) {
    const found = json(
      http.get(`${MAIL}/api/v1/search?query=${encodeURIComponent(`to:${ADMIN}`)}&limit=5`).body,
    );
    for (const { ID } of found.messages) {
      const text = json(http.get(`${MAIL}/api/v1/message/${ID}`).body).Text || "";
      const link = /\/verify-email\?token=([\w.~%-]+)/.exec(text);
      if (!link) continue;
      try {
        call("tokuly.identity.v1.AuthService/VerifyEmail", { token: decodeURIComponent(link[1]) });
      } catch (error) {
        if (!/TOKEN_INVALID/.test(String(error))) throw error;
      }
      break;
    }
  }
  for (let attempt = 0; attempt < 20; attempt++) {
    auth = signIn();
    if ((auth.me.roles || []).indexOf("admin") >= 0) return auth.accessToken;
    wait(1000);
  }
  throw new Error("the admin account never got its role");
}

function fifteenYearsAgo() {
  const date = new Date();
  date.setFullYear(date.getFullYear() - 15);
  return date.toISOString().slice(0, 10);
}

// `me` and two friends: `yui`, who sent the card of the sample 割り勘 app into our chat, and
// `kid`, who is 15 (picked like everybody else). The mini app is
// approved, and we have a plan (焼肉) for it to write a bill into; nothing is granted to it yet.
function arrange() {
  const me = signUp("me");
  const yui = signUp("yui");
  const kid = signUp("kid", fifteenYearsAgo());
  befriend(yui, me);
  befriend(kid, me);

  call("tokuly.plans.v1.PlanService/CreatePlan", { title: "焼肉", emoji: "🍖" }, me.token);

  const developer = signUp("dev");
  const { app } = call(
    "tokuly.dev.v1.AppService/CreateApp",
    {
      name: "割り勘",
      redirectUris: ["https://example.com/callback"],
      scopes: ["notes:read"],
      clientType: "APP_CLIENT_TYPE_PUBLIC",
    },
    developer.token,
  );
  let review;
  try {
    review = call(
      "tokuly.dev.v1.MiniAppService/SetMiniAppManifest",
      {
        appId: app.id,
        name: "割り勘",
        launchUrl: `${asSeen(MINIAPP)}/`,
        scopes: ["profile", "friends", "plans:read", "plans:write"],
      },
      developer.token,
    ).review;
  } catch (error) {
    if (/LAUNCH_URL_INVALID/.test(String(error)))
      throw new Error(
        "This server refuses a mini app on this machine: start it with TOKULY_DEV_MINI_APP_ALLOW_LOOPBACK=true.",
      );
    throw error;
  }
  call("tokuly.dev.v1.MiniAppService/SubmitMiniApp", { appId: app.id }, developer.token);
  call(
    "tokuly.dev.v1.MiniAppReviewService/ReviewMiniApp",
    { appId: app.id, revision: review.revision, approve: true },
    admin(),
  );

  const direct = call(
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: me.id },
    yui.token,
  );
  call(
    "tokuly.chat.v1.MessageService/SendMessage",
    {
      conversationId: direct.conversation.id,
      clientId: `maestro-${Date.now()}`,
      text: `割り勘しよ！\n${SERVER}/miniapps/${app.id}`,
    },
    yui.token,
  );
  output.me = me.handle;
  output.meName = `me ${me.handle.slice(-4)}`;
  output.yui = yui.handle;
  output.yuiName = `yui ${yui.handle.slice(-4)}`;
  output.kid = kid.handle;
}
if (typeof MINIAPP === "undefined")
  throw new Error(
    "Give MINIAPP, the address of the mini app on the host (the flow's header says how).",
  );
requireLoopback("SERVER", typeof SERVER === "undefined" ? undefined : SERVER);
requireLoopback("MINIAPP", MINIAPP);
requireLoopback("MAILPIT", MAIL);
requireServer("MINIAPP", MINIAPP);
arrange();
