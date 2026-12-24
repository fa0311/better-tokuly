import { create, identity } from "@tokuly/api";
import { writeJson } from "#/platform/secure-storage";
import { accountsOnDevice } from "../account";
import { withParkedTokens } from "../parked";
import { useSessionStore } from "../store";
import { VAULT } from "../vault";

const inUse = (user: string) =>
  useSessionStore.setState({
    state: {
      status: "signedIn",
      sessionId: `s-${user}`,
      me: create(identity.MeSchema, { user: { id: user, handle: user } }),
    },
  });

it("asked during a switch, lists the account coming in too: what is kept for it stays", async () => {
  await writeJson(VAULT.parked, { "s-sub": "rt-sub" });
  inUse("main");
  let arrive = () => {};
  const switching = withParkedTokens(async () => {
    // `switchTo`: the one coming in is parked no more, and not in use yet.
    await writeJson(VAULT.parked, { "s-main": "rt-main" });
    await new Promise<void>((resolve) => {
      arrive = resolve;
    });
    inUse("sub");
  });
  const asked = accountsOnDevice();
  await new Promise((resolve) => setTimeout(resolve, 20));
  arrive();
  await switching;
  expect([...((await asked) ?? [])].sort()).toEqual(["s-main", "s-sub"]);
});
