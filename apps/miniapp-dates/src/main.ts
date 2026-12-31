/**
 * 日程調整: pick a few days, send them to the chat, and everybody who opens the
 * card adds what they can make and sends it on. The newest card has them all.
 * Its buttons 「行ける」 and 「行けない」 open the plan with that answer filled in.
 * The day is then written into Tokuly as a plan, through its API: there is no
 * server here, so the page itself gets the token (`authorize`).
 */
import { connect, type MiniApp, type Position, reasonOf } from "@tokuly/miniapp";
import { PlanService } from "@tokuly/miniapp/api/plans";
import {
  answerKey,
  answerPath,
  bestDays,
  MAX_DAYS,
  type Mark,
  type Plan,
  planPath,
  pressedMark,
  readPlan,
  TITLE_CHARS,
  withAnswer,
} from "./plan.ts";

const WORDS = {
  ja: {
    heading: "日程調整",
    what: "なにをする？",
    example: "カラオケ",
    days: `いける日を${MAX_DAYS}日までえらんでね`,
    you: "あなたは？",
    everyone: "みんなの答え",
    nobody: "まだだれも答えてないよ",
    ask: "みんなにきく",
    can: "行ける",
    cannot: "行けない",
    canAll: "ぜんぶ行ける",
    cannotAll: "ぜんぶ行けない",
    answer: "答えを送る",
    best: "いちばん集まれる日",
    sent: "送ったよ！",
    full: "これ以上は入らないよ。新しくつくってね",
    make: "この日で予定をつくる",
    here: "この日に、いまいる場所で",
    spot: "集まる場所",
    lost: "いまの場所がわからなかったよ",
    made: "予定をつくったよ！",
    denied: "許可してくれないとできないよ",
    failed: "うまくいかなかったよ。もう一度ためしてね",
    chat: "チャットかコミュニティのスレッドから開くと送れるよ",
    outside: "Tokulyのチャットやコミュニティから開いてね",
    fresh: "新しくつくる",
  },
  en: {
    heading: "Find a date",
    what: "What is it?",
    example: "Karaoke",
    days: `Pick up to ${MAX_DAYS} days`,
    you: "And you?",
    everyone: "Everyone's answers",
    nobody: "Nobody has answered yet",
    ask: "Ask everyone",
    can: "I can",
    cannot: "I can't",
    canAll: "I can on all days",
    cannotAll: "I can't on any day",
    answer: "Send my answer",
    best: "Most can make it",
    sent: "Sent!",
    full: "No more fits in here. Start a new one",
    make: "Make it a plan",
    here: "That day, where I am now",
    spot: "Meeting point",
    lost: "Could not find where you are",
    made: "It is in your plans!",
    denied: "That needs your permission",
    failed: "That did not work. Try again",
    chat: "Open this from a chat or a community's thread to send it",
    outside: "Open this from a chat or a community in Tokuly",
    fresh: "Start a new one",
  },
};
const MARKS = ["×", "△", "○"] as const;
const ORIGINS =
  import.meta.env.VITE_TOKULY_ORIGINS ?? "http://localhost:3000,http://localhost:53000";
const DAY_MS = 86_400_000;

const app = document.getElementById("app") as HTMLElement;
let words = WORDS.ja;
let locale = "ja-JP";

/** An element with its text: what people wrote only ever goes in as text. */
function element<K extends keyof HTMLElementTagNameMap>(
  name: K,
  properties: Partial<HTMLElementTagNameMap[K]> = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const made = Object.assign(document.createElement(name), properties);
  made.append(...children);
  return made;
}

const dayName = (day: number) =>
  new Intl.DateTimeFormat(locale, {
    timeZone: "UTC",
    month: "numeric",
    day: "numeric",
    weekday: "short",
  }).format(day * DAY_MS);

function today(): number {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY_MS;
}

const status = element("p", { id: "status" });
status.setAttribute("role", "status");

/** A refusal in words; the person closing a sheet is no news. */
function explain(error: unknown): void {
  const reason = reasonOf(error);
  if (reason === "CANCELLED") return;
  if (reason === "CONSENT_DENIED") status.textContent = words.denied;
  else if (reason === "POSITION_UNAVAILABLE") status.textContent = words.lost;
  else status.textContent = words.failed;
}

/** The button that sends a card, off where nothing can be posted and while a sheet is open. */
function sendButton(tokuly: MiniApp, label: string, card: () => Promise<Plan>) {
  const button = element("button", { type: "button", className: "main", id: "send" }, label);
  const usable = tokuly.launch.inConversation;
  button.disabled = !usable;
  if (!usable) status.textContent = words.chat;
  button.addEventListener("click", async () => {
    button.disabled = true;
    try {
      const plan = await card();
      const path = planPath(plan);
      if (!path) {
        status.textContent = words.full;
        return;
      }
      const best = bestDays(plan).map(dayName).join(" ");
      await tokuly.shareCard({
        title: `${words.heading}: ${plan.title}`,
        text: best ? `${words.best}: ${best}` : plan.days.map(dayName).join(" "),
        path,
        // Each opens this page at its own path: pressing one fills the answer in, and the person sends it.
        buttons: [
          { label: plan.days.length > 1 ? words.canAll : words.can, path: answerPath(path, 2) },
          {
            label: plan.days.length > 1 ? words.cannotAll : words.cannot,
            path: answerPath(path, 0),
          },
        ],
      });
      status.textContent = words.sent;
    } catch (error) {
      explain(error);
    } finally {
      button.disabled = false;
    }
  });
  return button;
}

/**
 * Puts the day on the person's own plans, at `position` if there is one. The first time, Tokuly asks them
 * whether this page may.
 */
async function makePlan(
  tokuly: MiniApp,
  title: string,
  day: number,
  position?: Position,
): Promise<void> {
  const session = await tokuly.authorize(["plans:write"]);
  const startDate = new Date(day * DAY_MS).toISOString().slice(0, 10);
  await session.client(PlanService).createPlan({
    title,
    emoji: "📅",
    time: { start: { case: "startDate", value: startDate } },
    place: position && {
      name: words.spot,
      location: { lat: position.latitude, lng: position.longitude },
    },
  });
}

function ask(tokuly: MiniApp): void {
  const title = element("input", { id: "title", maxLength: TITLE_CHARS, value: words.example });
  const picked = new Set<number>();
  const send = sendButton(tokuly, words.ask, async () => ({
    title: title.value.trim() || words.example,
    days: [...picked].sort((a, b) => a - b),
    answers: [],
  }));
  const update = () => {
    send.disabled = !tokuly.launch.inConversation || picked.size === 0;
  };
  const days = element("div", { className: "days", id: "days" });
  for (let day = today(); day < today() + 21; day += 1) {
    const button = element("button", { type: "button" }, dayName(day));
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => {
      if (!picked.delete(day) && picked.size < MAX_DAYS) picked.add(day);
      button.setAttribute("aria-pressed", String(picked.has(day)));
      update();
    });
    days.append(button);
  }
  update();
  app.replaceChildren(
    element("h1", {}, `📅 ${words.heading}`),
    element("section", {}, element("label", { htmlFor: "title" }, words.what), title),
    element("section", {}, element("p", { className: "label" }, words.days), days),
    send,
    status,
  );
}

function answer(tokuly: MiniApp, opened: Plan): void {
  let plan = opened;
  const marks: Mark[] = plan.days.map(() => pressedMark(tokuly.launch.path) ?? 0);
  const best = element("p", { id: "best" });
  const table = element("div", { id: "answers" });
  const make = element("button", { type: "button", id: "make" }, words.make);
  // Near me: Tokuly asks the person for where they are, each time, and hands it to this page alone.
  const here = element("button", { type: "button", id: "here" }, words.here);
  const makers = [make, here];
  for (const button of makers)
    button.addEventListener("click", async () => {
      const [day] = bestDays(plan);
      if (day === undefined) return;
      for (const maker of makers) maker.disabled = true;
      try {
        const position = button === here ? await tokuly.getCurrentPosition() : undefined;
        await makePlan(tokuly, plan.title, day, position);
        status.textContent = words.made;
      } catch (error) {
        explain(error);
        for (const maker of makers) maker.disabled = false;
      }
    });
  const show = () => {
    for (const maker of makers) maker.disabled = bestDays(plan).length === 0;
    best.textContent = bestDays(plan).map(dayName).join(" ") || "–";
    table.replaceChildren(
      ...(plan.answers.length === 0 ? [element("p", { className: "label" }, words.nobody)] : []),
      ...plan.answers.map(({ name, marks: given }) =>
        element(
          "p",
          { className: "answer" },
          element("strong", {}, name),
          element("span", {}, given.map((mark) => MARKS[mark]).join(" ")),
        ),
      ),
    );
  };
  const own = element("div", { className: "days", id: "own" });
  plan.days.forEach((day, index) => {
    const button = element("button", { type: "button" });
    const label = () => {
      button.textContent = `${dayName(day)} ${MARKS[marks[index] ?? 0]}`;
    };
    button.addEventListener("click", () => {
      marks[index] = (((marks[index] ?? 0) + 2) % 3) as Mark;
      label();
    });
    label();
    own.append(button);
  });
  show();
  app.replaceChildren(
    element("h1", {}, `📅 ${plan.title}`),
    element("section", {}, element("p", { className: "label" }, words.best), best, make, here),
    element("section", {}, element("p", { className: "label" }, words.everyone), table),
    element("section", {}, element("p", { className: "label" }, words.you), own),
    sendButton(tokuly, words.answer, async () => {
      const me = await tokuly.getProfile();
      const next = withAnswer(plan, { key: answerKey(me.id), name: me.name, marks: [...marks] });
      // What does not fit in a card is not shown as if it had been sent.
      if (planPath(next)) {
        plan = next;
        show();
      }
      return next;
    }),
    status,
    element("a", { href: "/" }, words.fresh),
  );
}

try {
  const tokuly = await connect({ hostOrigins: ORIGINS.split(",") });
  if (tokuly.launch.language === "en") {
    words = WORDS.en;
    locale = "en-US";
    document.documentElement.lang = "en";
  }
  document.title = words.heading;
  const plan = readPlan(tokuly.launch.path);
  if (plan) answer(tokuly, plan);
  else ask(tokuly);
} catch {
  app.replaceChildren(element("p", { id: "status" }, words.outside));
}
