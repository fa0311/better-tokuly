// Arranges state through the API (Connect RPC with JSON), the way the web's browser tests
// do. SERVER, MINIAPP, and MAILPIT must be local loopback services. SERVER and MINIAPP
// come from the command line; MAILPIT defaults to local port 58025. PASSWORD comes from
// the flow. The device reaches the sample MiniApp through `adb reverse tcp:5180 tcp:5180`.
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

function wait(ms) {
  const until = Date.now() + ms;
  while (Date.now() < until) {}
}

// The deployment's admin (TOKULY_ADMIN_USER), the browser tests' account with their
// password, so both can run against one API: the role comes once its address is verified,
// through the link Mailpit caught.
const ADMIN = "e2e-admin@e2e.tokuly.test";
const ADMIN_PASSWORD = "correct horse battery";
const MAIL = typeof MAILPIT === "undefined" ? "http://127.0.0.1:58025" : MAILPIT;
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

// `me`, with 100 coins, and the approved sample 割り勘 app of another person, which may ask for
// coins once it is allowed to. Where the API refuses a loopback launch URL or no sample runs, the
// flow is skipped (as `miniapp-split.js`).
function arrange() {
  if (typeof MINIAPP === "undefined") return false;
  const me = signUp("me");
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
      { appId: app.id, name: "割り勘", launchUrl: `${MINIAPP}/`, scopes: ["wallet:write"] },
      developer.token,
    ).review;
  } catch (error) {
    if (/LAUNCH_URL_INVALID/.test(String(error))) return false;
    throw error;
  }
  call("tokuly.dev.v1.MiniAppService/SubmitMiniApp", { appId: app.id }, developer.token);
  call(
    "tokuly.dev.v1.MiniAppReviewService/ReviewMiniApp",
    { appId: app.id, revision: review.revision, approve: true },
    admin(),
  );
  const shop = call("tokuly.wallet.v1.WalletService/ListCoinPackages", {}, me.token);
  const hundred = shop.packages.filter((one) => one.sku === "coins_100")[0];
  const agreed = {
    packageId: hundred.id,
    expectedPrice: hundred.priceMinor,
    expectedCurrency: hundred.currency,
    expectedCoins: String(Number(hundred.coins) + Number(hundred.bonusCoins || 0)),
  };
  call(
    "tokuly.wallet.v1.WalletService/StartPurchase",
    Object.assign({ idempotencyKey: `maestro-${me.handle}` }, agreed),
    me.token,
  );
  output.me = me.handle;
  output.token = me.token;
  output.hundred = JSON.stringify(agreed);
  output.link = `tokuly://miniapps/${app.id}`;
  return true;
}
if (typeof MINIAPP !== "undefined") {
  requireLoopback("SERVER", typeof SERVER === "undefined" ? undefined : SERVER);
  requireLoopback("MINIAPP", MINIAPP);
  requireLoopback("MAILPIT", MAIL);
}
const arranged = arrange();
output.run = arranged ? "yes" : "no";
if (typeof REQUIRE_RUN !== "undefined" && REQUIRE_RUN === "yes" && !arranged) {
  throw new Error("This Maestro flow requires MiniApp setup, but the local API rejected it.");
}
