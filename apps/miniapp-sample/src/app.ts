/**
 * 割り勘: split a bill among friends picked from Tokuly, and send the result
 * back to the chat as a card that opens the same split again. Or among
 * everybody going to one of their plans, and then written down there: that part
 * uses Tokuly's API with a token the person allowed. `/warikan 3000` in a chat opens it with that amount. Who likes it treats its
 * maker to a juice, in coins.
 */
import { BridgeError, connect, type MiniApp, type Person, reasonOf } from "@tokuly/miniapp";
import {
  type Plan,
  PlanListFilter,
  PlanService,
  Rsvp,
  SplitMethod,
} from "@tokuly/miniapp/api/plans";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const yen = (amount: number) => `¥${amount.toLocaleString("ja-JP")}`;

const total = $<HTMLInputElement>("total");
const status = $("status");
let me: Person | undefined;
let friends: Person[] = [];
/** How many people a card that opened this page split among. */
let sharedCount = 0;
/** The plan whose people share the bill, once one is chosen. */
let plan: Plan | undefined;

function people(): Person[] {
  return me ? [me, ...friends] : friends;
}

function count(): number {
  return Math.max(1, plan?.counts?.going || people().length || sharedCount);
}

function amount(): number {
  return Math.max(0, Math.floor(Number(total.value.replace(/[^0-9]/g, "")) || 0));
}

function render(): void {
  $("each").textContent = yen(Math.ceil(amount() / count()));
  const list = $("people");
  list.replaceChildren(
    ...people().map((person) => {
      const item = document.createElement("li");
      const face = person.avatarUrl
        ? document.createElement("img")
        : document.createElement("span");
      face.className = "dot";
      if (face instanceof HTMLImageElement) face.src = person.avatarUrl;
      item.append(face, person.name);
      item.dataset.person = person.id;
      return item;
    }),
  );
}

function say(text: string): void {
  status.textContent = text;
}

/** A refusal in words; the person closing a sheet is no news. */
function explain(error: unknown): void {
  const reason = reasonOf(error);
  if (reason === "CANCELLED") return;
  const words = {
    CONSENT_DENIED: "許可されなかったよ",
    PAYMENT_DECLINED: "またこんどね！",
    INSUFFICIENT_COINS: "コインがたりなかったよ",
    SPENDING_LIMIT: "いまは支払えないみたい",
  }[String(reason)];
  if (words) say(words);
  else say(error instanceof Error ? error.message : String(error));
}

/** The person's coming plans, to choose whose people share the bill. Asks to read plans the first time. */
async function showPlans(tokuly: MiniApp): Promise<void> {
  const session = await tokuly.authorize(["plans:read"]);
  const { plans } = await session.client(PlanService).listPlans({
    filter: PlanListFilter.UPCOMING,
  });
  if (plans.length === 0) say("これからの予定はないよ");
  $("plan-list").replaceChildren(
    ...plans.map((one) => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = `${one.emoji} ${one.title}（${one.counts?.going ?? 0}人）`;
      button.setAttribute("aria-pressed", String(one.id === plan?.id));
      button.addEventListener("click", () => {
        plan = one.id === plan?.id ? undefined : one;
        for (const other of $("plan-list").querySelectorAll("button"))
          other.setAttribute("aria-pressed", String(plan !== undefined && other === button));
        $<HTMLButtonElement>("record").disabled = plan === undefined;
        render();
      });
      item.append(button);
      return item;
    }),
  );
}

/** Writes the bill into the chosen plan, shared by everybody going. Asks to write plans only now. */
async function record(tokuly: MiniApp, { id, currency }: Plan): Promise<void> {
  const session = await tokuly.authorize(["plans:write"]);
  const plans = session.client(PlanService);
  const going = (await plans.getPlan({ planId: id })).plan?.participants.filter(
    (one) => one.rsvp === Rsvp.GOING,
  );
  await plans.addExpense({
    planId: id,
    expense: {
      title: "割り勘",
      amount: BigInt(amount()),
      currency,
      method: SplitMethod.EQUAL,
      shares: going?.map((one) => ({ userId: one.user?.id ?? "" })) ?? [],
    },
  });
  say("予定の支払いに書いたよ！");
}

/**
 * Pays the maker. Nothing is handed over for it: what is sold is handed over by the developer's own
 * server, once it has asked Tokuly whether the payment is paid, never on the word of this page.
 */
async function treat(tokuly: MiniApp): Promise<void> {
  await tokuly.pay({ amount: 50, title: "ジュースをおごる", reference: "juice" });
  say("ごちそうさま！ありがとう！");
}

async function start(tokuly: MiniApp): Promise<void> {
  const query = new URLSearchParams(tokuly.launch.path.split("?")[1] ?? "");
  // A card names the total; a command of the manifest at the path `/` brings what was typed after its name.
  const typed = query
    .get("text")
    ?.normalize("NFKC")
    .match(/[0-9][0-9,]*/)?.[0];
  total.value = query.get("total") ?? typed ?? total.value;
  sharedCount = Number(query.get("n")) || 0;
  render();
  $<HTMLButtonElement>("share").disabled = !tokuly.launch.inConversation;
  $("hello").textContent = "だれと割る？";
  try {
    me = await tokuly.getProfile();
    $("hello").textContent = `こんにちは、${me.name}さん！`;
    $("hello").dataset.person = me.id;
    render();
  } catch (error) {
    explain(error);
  }
  $("pick").addEventListener("click", async () => {
    try {
      friends = await tokuly.pickFriends({ max: 9 });
      render();
    } catch (error) {
      explain(error);
    }
  });
  $<HTMLButtonElement>("treat").disabled = false;
  $("treat").addEventListener("click", () => void treat(tokuly).catch(explain));
  $("plans").addEventListener("click", () => void showPlans(tokuly).catch(explain));
  $("record").addEventListener("click", () => {
    if (plan) void record(tokuly, plan).catch(explain);
  });
  $("share").addEventListener("click", async () => {
    const names = people()
      .map((person) => person.name)
      .join("・");
    try {
      await tokuly.shareCard({
        title: `割り勘: ${yen(amount())} を${count()}人で`,
        text: `1人 ${yen(Math.ceil(amount() / count()))}${names ? `（${names}）` : ""}`,
        path: `/?total=${amount()}&n=${count()}`,
      });
      say("送ったよ！");
    } catch (error) {
      explain(error);
    }
  });
}

total.addEventListener("input", render);
const hosts = document.querySelector<HTMLMetaElement>('meta[name="tokuly-hosts"]')?.content ?? "";
try {
  await start(await connect({ hostOrigins: hosts.split(",").filter(Boolean) }));
} catch (error) {
  $("hello").textContent =
    error instanceof BridgeError && error.code === "NOT_IN_TOKULY"
      ? "Tokulyのチャットやコミュニティから開いてね"
      : "Tokulyにつながらなかったよ";
  render();
}
