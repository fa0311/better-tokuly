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

// A friend who left a drop in Hokkaido, and the viewer, 400 m from it.
const me = signUp("me");
const friend = signUp("fr");
call("tokuly.social.v1.FriendService/SendFriendRequest", { userId: friend.id }, me.token);
call("tokuly.social.v1.FriendService/SendFriendRequest", { userId: me.id }, friend.token);
const spot = { lat: 43 + Math.random() * 0.9, lng: 142.2 + Math.random() * 1.2 };
output.words = `ベンチの裏を見てね ${friend.handle.slice(-4)}`;
// Both have coins, and the friend's drop has some in it.
for (const { handle, token } of [me, friend]) {
  const { packages } = call("tokuly.wallet.v1.WalletService/ListCoinPackages", {}, token);
  const shown = packages.find(({ sku }) => sku === "coins_500");
  const purchase = {
    packageId: shown.id,
    expectedPrice: shown.priceMinor,
    expectedCurrency: shown.currency,
    expectedCoins: String(Number(shown.coins) + Number(shown.bonusCoins || 0)),
    idempotencyKey: `buy-${handle}`,
  };
  call("tokuly.wallet.v1.WalletService/StartPurchase", purchase, token);
}
output.drop = call(
  "tokuly.geo.v1.DropService/CreateDrop",
  {
    position: spot,
    text: output.words,
    audience: "DROP_AUDIENCE_FRIENDS",
    gift: { coins: "100", shares: 1 },
    idempotencyKey: `drop-${friend.handle}`,
  },
  friend.token,
).drop.id;
output.me = me.handle;
output.lat = spot.lat.toFixed(6);
output.lng = spot.lng.toFixed(6);
output.awayLat = (spot.lat + 0.0036).toFixed(6);
