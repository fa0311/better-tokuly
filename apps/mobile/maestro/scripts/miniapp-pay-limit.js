// Buys the payer of `miniapp-pay.js` 100 coins more, then sets the monthly limit they may set
// themselves to nothing: they have the coins and may not spend them.
function call(method, body) {
  const response = http.post(`${SERVER}/api/${method}`, {
    headers: { "content-type": "application/json", authorization: `Bearer ${output.token}` },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${method}: ${response.status} ${response.body}`);
}
call("tokuly.wallet.v1.WalletService/StartPurchase", {
  packageId: output.hundred,
  idempotencyKey: `maestro-more-${output.me}`,
});
call("tokuly.wallet.v1.WalletService/SetSpendingLimit", { limitYen: "0" });
