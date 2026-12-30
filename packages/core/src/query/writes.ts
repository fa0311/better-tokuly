import {
  type MutationFunctionContext,
  type MutationOptions,
  notifyManager,
  QueryClient,
  type QueryClientConfig,
  replaceEqualDeep,
} from "@tanstack/query-core";
import { failuresStand } from "./failures-stand";

/** Whose work something is, asked again whenever it goes on. */
export interface Ownership {
  /** It may still be sent: its account is the one in use. */
  maySend(): boolean;
  /** Its answer, or its refusal, may still be told to whoever looks at the app now. */
  mayHear(): boolean;
}

/**
 * One request as the account it belongs to: not sent once another account is in use, and its
 * answer or its refusal told to nobody else (`undefined` then). `send` is called at once.
 */
export async function asOwner<T>(
  { maySend, mayHear }: Ownership,
  send: () => T | Promise<T>,
): Promise<T | undefined> {
  if (!maySend()) return undefined;
  try {
    const answer = await send();
    return mayHear() ? answer : undefined;
  } catch (error) {
    if (mayHear()) throw error;
    return undefined;
  }
}

/**
 * Whose a write is on a page that belongs to one account at a time (the web, the studio). Another
 * account in use loads such a page anew, so what is left to refuse is a page that was signed out
 * and signed in to again, and what waited meanwhile. `accountNow`: whose the page is now, an
 * account, nobody (`null`), or not known yet (`undefined`).
 */
export function pageOwner(accountNow: () => string | null | undefined): Ownership {
  const owner = accountNow();
  return {
    // Asked before the session was known: the request itself waits for it.
    maySend: () => owner === undefined || accountNow() === owner,
    // Signing in and out are writes too: their own answer finds another account, or none.
    mayHear: () => {
      const now = accountNow();
      return !owner || !now || now === owner;
    },
  };
}

/** One tap: whose it is, what it asked for, and what it came to. */
interface Write {
  owner: Ownership;
  variables: unknown;
  /** The tap this one repeats: it is not sent, and comes to the same. */
  repeats?: Write;
  /** It was not sent, or not sent again: its account had left. */
  dropped: boolean;
  settled: boolean;
  /** The screen was drawn since, and shows it: the same thing asked again is meant. */
  shown: boolean;
  /** What `onMutate` handed to the callbacks. */
  result?: unknown;
  outcome: Promise<unknown>;
  succeed(answer: unknown): void;
  fail(error: unknown): void;
}

type AnyMutation = MutationOptions<unknown, Error, unknown, unknown>;

/**
 * The query client of the web, the app and the studio, with what a write (a mutation) is by default:
 *
 * - **Sent now or failed.** Without a network it fails at once and the screen says so. It never
 *   waits for the network to be sent later, when nobody thinks of it any more.
 * - **As the account that tapped.** Whose it is is taken when the write starts (`owner`). Once
 *   another account is in use it is neither sent nor sent again, and `onSuccess` and `onError` are
 *   not called. `onSettled` always is: what a write holds is let go.
 * - **Once per tap.** The same thing asked again before the screen was drawn again (a second tap
 *   that came before the button could show it is busy) is the same write. From then on the screen
 *   knows (`isPending`), and a tap it lets through is meant.
 *
 * And of a read: one that failed with nothing to show has failed until it has an answer (`failuresStand`).
 *
 * A write cannot set another `networkMode`. The few that people expect to go out later (a chat
 * message) are not mutations: each app has its queues, which show what waits, and names them in
 * its README.
 */
export class WriteClient extends QueryClient {
  readonly #owner: () => Ownership;
  /** By the context object TanStack Query makes for each mutation and hands to all its functions. */
  readonly #writes = new WeakMap<MutationFunctionContext, Write>();

  constructor(owner: () => Ownership, config?: QueryClientConfig) {
    super(config);
    this.#owner = owner;
    failuresStand(this.getQueryCache());
  }

  // biome-ignore lint/suspicious/noExplicitAny: the signature of the method it overrides.
  override defaultMutationOptions<T extends MutationOptions<any, any, any, any>>(options?: T): T {
    if (options?._defaulted) return options;
    const asked: AnyMutation = super.defaultMutationOptions<AnyMutation>(options);
    const { mutationFn } = asked;
    const writes = this.#writes;
    /** The newest write of these options (React Compiler may keep them for many drawings). */
    let newest: Write | undefined;
    const heard = (write: Write | undefined) =>
      write !== undefined && !write.repeats && !write.dropped && write.owner.mayHear();
    const bound: AnyMutation = {
      ...asked,
      networkMode: "always",
      // Called within the tap, before anything is awaited.
      onMutate: (variables, context) => {
        const write = newWrite(this.#owner(), variables);
        writes.set(context, write);
        if (newest && !newest.settled && !newest.shown && equal(newest.variables, variables)) {
          write.repeats = newest;
          return newest.result;
        }
        newest = write;
        // Behind the news of this write to the screen, which is drawn before the next task runs.
        notifyManager.schedule(() => {
          write.shown = true;
        });
        write.result = asked.onMutate?.(variables, context);
        return write.result;
      },
      mutationFn:
        mutationFn &&
        (async (variables, context) => {
          const write = writes.get(context);
          if (write?.repeats) return write.repeats.outcome;
          // Asked at every try: a retry does not outlive its account.
          if (!write?.owner.maySend()) {
            if (write) write.dropped = true;
            return undefined;
          }
          return asOwner(write.owner, () => mutationFn(variables, context));
        }),
      onSuccess: (answer, variables, result, context) => {
        const write = writes.get(context);
        write?.succeed(answer);
        return heard(write) ? asked.onSuccess?.(answer, variables, result, context) : undefined;
      },
      onError: (error, variables, result, context) => {
        const write = writes.get(context);
        write?.fail(error);
        return heard(write) ? asked.onError?.(error, variables, result, context) : undefined;
      },
      onSettled: (answer, error, variables, result, context) => {
        const write = writes.get(context);
        if (write) write.settled = true;
        return asked.onSettled?.(answer, error, variables, result, context);
      },
    };
    return bound as T;
  }
}

function newWrite(owner: Ownership, variables: unknown): Write {
  let succeed: Write["succeed"] = () => {};
  let fail: Write["fail"] = () => {};
  const outcome = new Promise<unknown>((resolve, reject) => {
    succeed = resolve;
    fail = reject;
  });
  // Only a repeated tap listens.
  outcome.catch(() => {});
  return { owner, variables, dropped: false, settled: false, shown: false, outcome, succeed, fail };
}

/** Whether two taps asked for the same thing (plain data by value, anything else by identity). */
const equal = (a: unknown, b: unknown) => replaceEqualDeep(a, b) === a;
