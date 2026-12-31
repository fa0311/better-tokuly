/**
 * What a card of this mini app carries: the question, the days, and what
 * everybody answered so far. There is no server: the whole plan is in the
 * card's path, so it has to fit the 500 characters Tokuly allows there.
 */
import { LIMITS } from "@tokuly/miniapp/protocol";

/** One answer per day: 0 cannot, 1 maybe, 2 can. */
export type Mark = 0 | 1 | 2;

export interface Answer {
  /** The start of the person's ID for this mini app: who may change this answer. */
  key: string;
  name: string;
  marks: Mark[];
}

export interface Plan {
  title: string;
  /** Days since 1970-01-01, in order. */
  days: number[];
  answers: Answer[];
}

export const TITLE_CHARS = 20;
export const MAX_DAYS = 6;
const NAME_CHARS = 8;
const KEY_CHARS = 4;

export const answerKey = (personId: string) => personId.slice(0, KEY_CHARS);

const shorten = (text: string, chars: number) =>
  [...text.replace(/\s+/g, " ").trim()].slice(0, chars).join("");

/** What a button of the card adds to the plan's path: one mark for every day. */
const pressed = (mark: Mark) => `&a=${mark}`;

/** The path that opens this plan, or `undefined` when it holds more than a card and its buttons can. */
export function planPath(plan: Plan): string | undefined {
  const lines = [
    shorten(plan.title, TITLE_CHARS),
    plan.days.map((day) => day.toString(36)).join(","),
    ...plan.answers.map(({ key, name, marks }) => `${key}${marks.join("")}${name}`),
  ];
  const bytes = new TextEncoder().encode(lines.join("\n"));
  const text = btoa(String.fromCharCode(...bytes));
  const path = `/?d=${text.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}`;
  return path.length + pressed(2).length <= LIMITS.pathChars ? path : undefined;
}

/** The path of a button that opens the plan with an answer to every day already filled in. */
export const answerPath = (path: string, mark: Mark) => path + pressed(mark);

/** The mark of the button the plan was opened with, if it was one. */
export function pressedMark(path: string): Mark | undefined {
  const mark = new URLSearchParams(path.split("?")[1] ?? "").get("a") ?? "";
  return /^[012]$/.test(mark) ? (Number(mark) as Mark) : undefined;
}

/** Reads a path back. A card can be written by anybody: what does not fit the rules is no plan. */
export function readPlan(path: string): Plan | undefined {
  const text = new URLSearchParams(path.split("?")[1] ?? "").get("d");
  if (!text) return undefined;
  let lines: string[];
  try {
    const bytes = Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (char) =>
      char.charCodeAt(0),
    );
    lines = new TextDecoder("utf-8", { fatal: true }).decode(bytes).split("\n");
  } catch {
    return undefined;
  }
  const [title = "", dayList = "", ...rest] = lines;
  const days = dayList
    .split(",")
    .map((day) => (/^[0-9a-z]{1,4}$/.test(day) ? parseInt(day, 36) : -1));
  if (!title || days.length > MAX_DAYS || days.includes(-1)) return undefined;
  const answers: Answer[] = [];
  for (const line of rest) {
    const marks = line.slice(KEY_CHARS, KEY_CHARS + days.length);
    if (marks.length !== days.length || !/^[012]+$/.test(marks)) return undefined;
    answers.push({
      key: line.slice(0, KEY_CHARS),
      name: shorten(line.slice(KEY_CHARS + days.length), NAME_CHARS),
      marks: [...marks].map((mark) => Number(mark) as Mark),
    });
  }
  return { title: shorten(title, TITLE_CHARS), days, answers };
}

/** The plan with this person's answer in it, in place of the one they gave before. */
export function withAnswer(plan: Plan, answer: Answer): Plan {
  const own = { ...answer, name: shorten(answer.name, NAME_CHARS) };
  const known = plan.answers.some(({ key }) => key === own.key);
  return {
    ...plan,
    answers: known
      ? plan.answers.map((other) => (other.key === own.key ? own : other))
      : [...plan.answers, own],
  };
}

/** The days most people can make (a "maybe" counts half); empty while nobody can make any. */
export function bestDays(plan: Plan): number[] {
  const points = plan.days.map((_, day) =>
    plan.answers.reduce((sum, { marks }) => sum + (marks[day] ?? 0), 0),
  );
  const most = Math.max(0, ...points);
  return most === 0 ? [] : plan.days.filter((_, day) => points[day] === most);
}
