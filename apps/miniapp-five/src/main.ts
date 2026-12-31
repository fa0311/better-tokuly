/**
 * ぴったり5秒: start the clock, count in your head, stop it at five seconds.
 * The result goes to the chat as a challenge that opens the game with the
 * time to beat.
 */
import { BridgeError, connect, type MiniApp } from "@tokuly/miniapp";

const WORDS = {
  ja: {
    heading: "ぴったり5秒",
    rule: "5秒ちょうどだと思ったら止めてね！",
    start: "スタート",
    stop: "ストップ",
    again: "もう一回",
    challenge: "ともだちに挑戦する",
    off: (seconds: string) => `${seconds}秒ずれ`,
    beat: (name: string, seconds: string) => `${name}の記録は${seconds}秒ずれ。勝てる？`,
    somebody: "ともだち",
    won: "勝ち！",
    lost: "あとちょっと！",
    draw: "ひきわけ！",
    sent: "送ったよ！",
    failed: "うまくいかなかったよ。もう一度ためしてね",
    outside: "Tokulyのチャットやコミュニティから開いてね",
  },
  en: {
    heading: "Five seconds",
    rule: "Stop when you think it has been exactly 5 seconds!",
    start: "Start",
    stop: "Stop",
    again: "Again",
    challenge: "Challenge a friend",
    off: (seconds: string) => `Off by ${seconds} s`,
    beat: (name: string, seconds: string) => `${name} was off by ${seconds} s. Can you beat it?`,
    somebody: "Your friend",
    won: "You win!",
    lost: "So close!",
    draw: "A draw!",
    sent: "Sent!",
    failed: "That did not work. Try again",
    outside: "Open this from a chat or a community in Tokuly",
  },
};
const ORIGINS =
  import.meta.env.VITE_TOKULY_ORIGINS ?? "http://localhost:3000,http://localhost:53000";
const GOAL_MS = 5_000;
const NAME_CHARS = 20;

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const clock = $("clock");
const verdict = $("verdict");
const status = $("status");
const go = $<HTMLButtonElement>("go");
const share = $<HTMLButtonElement>("share");

/** Hundredths of a second, so that what is shown is what is compared. */
const hundredths = (ms: number) => Math.round(ms / 10);
const seconds = (count: number) => (count / 100).toFixed(2);

/** The time to beat a challenge carries. Anybody can write a card: a number, or nothing. */
function challenge(path: string): { off: number; name: string } | undefined {
  const query = new URLSearchParams(path.split("?")[1] ?? "");
  const off = query.get("off") ?? "";
  if (!/^\d{1,5}$/.test(off)) return undefined;
  return { off: Number(off), name: [...(query.get("by") ?? "")].slice(0, NAME_CHARS).join("") };
}

function play(tokuly: MiniApp): void {
  const words = WORDS[tokuly.launch.language];
  const toBeat = challenge(tokuly.launch.path);
  document.documentElement.lang = tokuly.launch.language;
  document.title = words.heading;
  $("heading").textContent = `⏱ ${words.heading}`;
  $("rule").textContent = toBeat
    ? words.beat(toBeat.name || words.somebody, seconds(toBeat.off))
    : words.rule;
  go.textContent = words.start;
  share.textContent = words.challenge;
  go.disabled = false;

  let startedAt: number | undefined;
  let best: number | undefined;
  go.addEventListener("click", () => {
    if (startedAt === undefined) {
      startedAt = performance.now();
      clock.textContent = "?.??";
      verdict.textContent = "";
      go.textContent = words.stop;
      share.disabled = true;
      return;
    }
    const taken = performance.now() - startedAt;
    startedAt = undefined;
    const off = Math.abs(hundredths(taken) - hundredths(GOAL_MS));
    best = Math.min(best ?? off, off);
    clock.textContent = seconds(hundredths(taken));
    const against = !toBeat
      ? ""
      : off < toBeat.off
        ? words.won
        : off > toBeat.off
          ? words.lost
          : words.draw;
    verdict.textContent = `${words.off(seconds(off))} ${against}`.trim();
    go.textContent = words.again;
    share.disabled = !tokuly.launch.inConversation;
  });

  share.addEventListener("click", async () => {
    if (best === undefined) return;
    share.disabled = true;
    try {
      // The game plays without knowing who plays; a challenge without a name is still one.
      const name = await tokuly.getProfile().then(
        (me) => me.name,
        () => "",
      );
      const query = new URLSearchParams({ off: String(best) });
      if (name) query.set("by", [...name].slice(0, NAME_CHARS).join(""));
      await tokuly.shareCard({
        title: words.heading,
        text: words.beat(name || words.somebody, seconds(best)),
        path: `/?${query}`,
      });
      status.textContent = words.sent;
    } catch (error) {
      if (!(error instanceof BridgeError && error.code === "CANCELLED"))
        status.textContent = words.failed;
    } finally {
      share.disabled = false;
    }
  });
}

try {
  play(await connect({ hostOrigins: ORIGINS.split(",") }));
} catch {
  $("rule").textContent = WORDS.ja.outside;
}
