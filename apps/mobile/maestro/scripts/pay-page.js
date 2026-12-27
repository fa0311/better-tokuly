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

// `me`, with 100 coins, and another person's application that is no mini app, which `me` allowed to ask
// for coins. It asks twice: for more than there is, without an address to go back to, and for 50,
// with one. The address is on the server under test, so the phone's browser reaches it. It also has
// a new friend of `me` told to its own server.
const SCOPES = ["wallet:write", "dev:write", "social:read"];
const BACK = `${SERVER}/robots.txt?from=pay`;
const me = signUp("me");
const maker = signUp("mk");
const { app } = call(
  "tokuly.dev.v1.AppService/CreateApp",
  {
    name: "ねこのおみせ",
    redirectUris: [BACK],
    scopes: SCOPES,
    clientType: "APP_CLIENT_TYPE_PUBLIC",
  },
  maker.token,
);
// The pair of RFC 7636's appendix B: a script here has no SHA-256.
const { redirectUrl } = call(
  "tokuly.dev.v1.AuthorizationService/ApproveAuthorization",
  {
    request: {
      clientId: app.id,
      redirectUri: BACK,
      responseType: "code",
      scope: SCOPES.join(" "),
      codeChallenge: "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM",
      codeChallengeMethod: "S256",
    },
  },
  me.token,
);
const form = {
  grant_type: "authorization_code",
  client_id: app.id,
  code: decodeURIComponent(/[?&]code=([^&]+)/.exec(redirectUrl)[1]),
  code_verifier: "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk",
  redirect_uri: BACK,
};
const answer = http.post(`${SERVER}/api/oauth/token`, {
  headers: { "content-type": "application/x-www-form-urlencoded" },
  body: Object.keys(form)
    .map((name) => `${name}=${encodeURIComponent(form[name])}`)
    .join("&"),
});
if (!answer.ok) throw new Error(`oauth/token: ${answer.status} ${answer.body}`);
const token = json(answer.body).access_token;

call(
  "tokuly.dev.v1.WebhookService/CreateWebhook",
  { url: "https://hooks.example.com/tokuly", eventTypes: ["friend.added"] },
  token,
);

const shop = call("tokuly.wallet.v1.WalletService/ListCoinPackages", {}, me.token);
const hundred = shop.packages.filter((one) => one.sku === "coins_100")[0];
call(
  "tokuly.wallet.v1.WalletService/StartPurchase",
  {
    packageId: hundred.id,
    expectedPrice: hundred.priceMinor,
    expectedCurrency: hundred.currency,
    expectedCoins: String(Number(hundred.coins) + Number(hundred.bonusCoins || 0)),
    idempotencyKey: `maestro-${me.handle}`,
  },
  me.token,
);
const ask = (key, amount, redirectUri) => {
  const { payment } = call(
    "tokuly.dev.v1.AppPaymentService/RequestAppPayment",
    { amount, title: "ねこのおやつ", idempotencyKey: key, redirectUri },
    token,
  );
  return `tokuly://pay/${payment.id}`;
};
output.me = me.handle;
output.tooMuch = ask("order-0001", 9000, "");
output.fifty = ask("order-0002", 50, BACK);
