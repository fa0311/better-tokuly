import type { DescMethod } from "@bufbuild/protobuf";
import { Code, ConnectError } from "@connectrpc/connect";
import { after } from "./after.js";

/**
 * How long a call waits for its answer, in every client: this, or what `SLOW_CALLS` says of it. A
 * platform's own requests have no limit: one whose connection went dead under it (a tunnel, a
 * server that vanished) is neither answered nor refused, and what waits for it would wait for good.
 */
export const ANSWER_LIMIT_MS = 30_000;

/** The server lets no call take longer, and a client ask for no more (`TOKULY_API_REQUEST_TIMEOUT_SECONDS`, 120 s). */
const LONGEST_MS = 120_000;
/** One answer of the AI service, tries included: `TOKULY_AI_TIMEOUT_SECONDS`, 45 s. */
const AI_MS = 60_000;
/** One request to another server: `TOKULY_FEDERATION_TIMEOUT_SECONDS`, 10 s; four in a row at most. */
const OTHER_SERVER_MS = 60_000;
/** One request to the payment provider: `TOKULY_WALLET_PAYMENT_PROVIDER_TIMEOUT_SECONDS`, 30 s; three in a row at most. */
const PAYMENT_MS = 100_000;

/** The calls that may rightly take longer, each no shorter than the server gives it. */
export const SLOW_CALLS: Readonly<Record<string, number>> = {
  "tokuly.chat.v1.AssistService/RewriteDraft": AI_MS,
  "tokuly.chat.v1.AssistService/SuggestReplies": AI_MS,
  "tokuly.chat.v1.AssistService/TranslateMessage": AI_MS,
  // The model gets 100 s (`TIMEOUT` of `media/src/cutout.rs`).
  "tokuly.media.v1.MediaService/CutOutSubject": LONGEST_MS,
  // The storage puts a file together and it is checked, for as long as the server lets a call take.
  "tokuly.media.v1.MediaService/CompleteUpload": LONGEST_MS,
  // WebFinger, the account, whether it is still suspended, the account it moved to (`look_up`).
  "tokuly.federation.v1.FederationService/LookUpRemoteAccount": OTHER_SERVER_MS,
  // The account, whether it is still suspended, whether it is still moved (`follow_remote`).
  "tokuly.federation.v1.FederationService/FollowRemoteAccount": OTHER_SERVER_MS,
  // WebFinger, the account, the account as it is now (`successor_named`).
  "tokuly.federation.v1.FederationService/AddAccountAlias": OTHER_SERVER_MS,
  "tokuly.federation.v1.FederationService/CheckMoveTarget": OTHER_SERVER_MS,
  "tokuly.federation.v1.FederationService/MoveAccount": OTHER_SERVER_MS,
  // A checkout looked for, opened, and voided when another was faster (`resume_checkout`).
  "tokuly.wallet.v1.WalletService/StartPurchase": PAYMENT_MS,
  "tokuly.wallet.v1.WalletService/ConfirmPurchase": PAYMENT_MS,
  "tokuly.wallet.v1.WalletService/CancelPurchase": PAYMENT_MS,
  // The numbering of its events at commit, two for each article: 109 s for 200,000 articles.
  "tokuly.feed.v1.NewsAdminService/DeleteNewsSource": LONGEST_MS,
  // The numbering of its events at commit, one for each emoji: 28 s for 50,000 emoji.
  "tokuly.emoji.v1.EmojiAdminService/RenameCategory": LONGEST_MS,
  // The same numbering, one event for each emoji: 29 s for 50,000 emoji.
  "tokuly.emoji.v1.EmojiAdminService/DeleteCategory": LONGEST_MS,
  // The insert that ends each person's consent, at an address that changed: 43 s for 1,000,000 people.
  "tokuly.dev.v1.MiniAppReviewService/ReviewMiniApp": LONGEST_MS,
  // The insert that ends each person's consent: 65 s for 1,000,000 people.
  "tokuly.dev.v1.MiniAppReviewService/TakeDownMiniApp": LONGEST_MS,
  // The insert that ends each person's consent: 68 s for 1,000,000 people.
  "tokuly.dev.v1.MiniAppService/DeleteMiniApp": LONGEST_MS,
};

/** How long a call of `method` waits for its answer. */
export const answerLimitMs = ({ parent, name }: DescMethod): number =>
  SLOW_CALLS[`${parent.typeName}/${name}`] ?? ANSWER_LIMIT_MS;

/**
 * What `work` comes to, or `DeadlineExceeded` after `ms`: then `ending` is aborted too. The wait
 * ends here even under a `fetch` that does not heed its signal.
 */
export async function within<T>(
  ms: number,
  work: (ending: AbortController) => T | Promise<T>,
): Promise<T> {
  const ending = new AbortController();
  let cancel = () => {};
  const tooLong = new Promise<never>((_resolve, reject) => {
    cancel = after(ms, () => {
      const error = new ConnectError("no answer in time", Code.DeadlineExceeded);
      reject(error);
      ending.abort(error);
    });
  });
  try {
    return await Promise.race([work(ending), tooLong]);
  } finally {
    cancel();
  }
}
