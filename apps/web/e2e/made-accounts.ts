import { execFileSync } from "node:child_process";
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { BinaryReader } from "@bufbuild/protobuf/wire";

/**
 * The accounts a run of tests makes on the shared development server, deleted when the run ends: the browser tests'
 * (`support.ts` writes them down, `machine-gate.ts` begins and ends the list) and the flows' of the phone app
 * (`tools/dev/flow-accounts.mjs`).
 *
 * A run writes each account down as it is made, in a file of its own under `$TOKULY_DEV_HOME/run/made-accounts`, so
 * one that is killed leaves its list: the next run, of either kind, takes it over and deletes them. Only where that
 * folder's parent exists. Elsewhere (CI) the server goes with the run, and nothing is written.
 */
const run = join(process.env.TOKULY_DEV_HOME ?? join(homedir(), "tokuly-dev"), "run");
const kept = !process.env.CI && existsSync(run);
const dir = join(run, "made-accounts");

const AUTH = "tokuly.identity.v1.AuthService";
const ACCOUNT = "tokuly.identity.v1.AccountService";
export const SIGN_UP = `${AUTH}/SignUp`;

export interface Made {
  /** What the calls go to: everything before `/<service>/<method>`. */
  api: string;
  email: string;
  password: string;
  accessToken?: string;
}
type Line = Made | { password: string; api?: undefined };

/** The list of this run: the runner's workers have it from the environment. */
const LIST = "TOKULY_E2E_ACCOUNTS";

/** When a process began, to tell it from a later one with its number. */
function beganAt(pid: number): string {
  try {
    const began = execFileSync("ps", ["-o", "lstart=", "-p", String(pid)], {
      encoding: "utf8",
      env: { ...process.env, LC_ALL: "C" },
    });
    return String(Date.parse(began.trim()));
  } catch {
    return "";
  }
}

function write(line: Line): void {
  const list = process.env[LIST];
  if (list) appendFileSync(list, `${JSON.stringify(line)}\n`, { mode: 0o600 });
}

/** Writes an account down the moment it is made. */
export const noteAccount = (made: Made): void => write(made);

/** A test gave one of its accounts this password: tried where the first one no longer signs in. */
export const notePassword = (password: string): void => write({ password });

const procedureOf = (url: string) => url.split("?")[0]!.split("/").slice(-2).join("/");
export const isSignUp = (url: string): boolean => procedureOf(url) === SIGN_UP;
export const apiOf = (url: string): string => url.split("?")[0]!.split("/").slice(0, -2).join("/");

/**
 * Begins the run's list, once the accounts of runs that died are deleted. What comes back ends it: every account
 * on it is deleted, whatever became of the run.
 */
export async function beginAccounts(): Promise<() => Promise<void>> {
  // A command inside another that keeps a list (`android.sh use` in itself) adds to that one.
  if (!kept || process.env[LIST]) return async () => {};
  mkdirSync(dir, { recursive: true });
  const mine = join(dir, `${process.pid}-${beganAt(process.pid)}`);
  let taken = 0;
  for (const name of readdirSync(dir)) {
    const [whose, began] = name.split("-");
    // `left-…` is nobody's: whoever comes takes it.
    if (whose !== "left" && beganAt(Number(whose)) === began) continue;
    const list = `${mine}-${++taken}`;
    try {
      // Whoever renames it has it: two runs may begin at once.
      renameSync(join(dir, name), list);
    } catch {
      continue;
    }
    await deleteAll(list, "a run that ended without deleting them");
  }
  const list = `${mine}-0`;
  process.env[LIST] = list;
  return async () => {
    delete process.env[LIST];
    if (existsSync(list)) await deleteAll(list, "this run");
  };
}

/** How long the accounts of a server that does not answer are remembered: it may only be stopped. */
const REMEMBERED_MS = 7 * 24 * 60 * 60_000;
const AT_ONCE = 4;

async function deleteAll(list: string, whose: string): Promise<void> {
  const lines = readFileSync(list, "utf8")
    .split("\n")
    .flatMap((line): (Line & { since?: number })[] => {
      try {
        return [JSON.parse(line)];
      } catch {
        return []; // the end of a file whose writer was killed
      }
    });
  const passwords = [...new Set(lines.map(({ password }) => password))];
  const accounts = lines.filter((line): line is Made & { since?: number } => Boolean(line.api));
  const answers = new Map<string, boolean>();
  for (const { api } of accounts) if (!answers.has(api)) answers.set(api, await isUp(api));

  const left: string[] = [];
  const later: (Made & { since: number })[] = [];
  let deleted = 0;
  const queue = [...accounts];
  const work = async () => {
    for (let made = queue.shift(); made; made = queue.shift()) {
      const since = made.since ?? Date.now();
      if (!answers.get(made.api)) {
        if (Date.now() - since < REMEMBERED_MS) later.push({ ...made, since });
      } else if (await deleteOne(made, passwords)) deleted += 1;
      else left.push(made.email);
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, work));

  // Last, so that a sweep that is stopped is begun again.
  if (later.length) {
    const lines = [...later, ...passwords.map((password) => ({ password }))];
    writeFileSync(
      join(dir, `left-${process.pid}-${Date.now()}`), // no process's: the next run takes it over
      lines.map((line) => `${JSON.stringify(line)}\n`).join(""),
      { mode: 0o600 },
    );
  }
  rmSync(list, { force: true });
  if (!accounts.length) return;
  console.error(
    [
      `test accounts of ${whose}: ${deleted} deleted`,
      later.length &&
        `${later.length} on a server that does not answer, tried again by the next run`,
      left.length && `${left.length} could not be deleted (${left.join(", ")})`,
    ]
      .filter(Boolean)
      .join("; "),
  );
}

const isUp = (api: string) =>
  fetch(api, { signal: AbortSignal.timeout(5000) }).then(
    () => true,
    () => false,
  );

async function call(made: Made, procedure: string, body: object, token?: string) {
  const answer = await fetch(`${made.api}/${procedure}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  return { ok: answer.ok, body: (await answer.json()) as Answer };
}

interface Answer {
  accessToken?: string;
  details?: { type: string; value: string }[];
}

/** What a suspended account has in place of a session (`AccountSuspended.appeal_token`, its first field). */
function appealTokenIn({ details }: Answer): string | undefined {
  const detail = details?.find(({ type }) => type === "tokuly.identity.v1.AccountSuspended");
  if (!detail) return;
  const reader = new BinaryReader(Buffer.from(detail.value, "base64"));
  return reader.tag()[0] === 1 ? reader.string() : undefined;
}

/**
 * Asks for the deletion as its owner would: signed in anew where the first session or password is over, and from the
 * page of a suspended account where a test left it so.
 */
async function deleteOne(made: Made, passwords: string[]): Promise<boolean> {
  const ask = async (currentPassword: string, token?: string) =>
    Boolean(token) &&
    (await call(made, `${ACCOUNT}/RequestAccountDeletion`, { currentPassword }, token)).ok;
  try {
    if (await ask(made.password, made.accessToken)) return true;
    for (const password of [made.password, ...passwords.filter((one) => one !== made.password)]) {
      const signedIn = await call(made, `${AUTH}/SignIn`, { identifier: made.email, password });
      if (signedIn.ok) return await ask(password, signedIn.body.accessToken);
      const appealToken = appealTokenIn(signedIn.body);
      if (appealToken) {
        const asked = { currentPassword: password, appealToken };
        return (await call(made, `${ACCOUNT}/RequestAccountDeletion`, asked)).ok;
      }
    }
  } catch {
    // It stopped answering, or answered with something else: said as not deleted.
  }
  return false;
}
