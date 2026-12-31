/**
 * Mini-app logic every host app shares (`docs/develop/miniapps.md`): query keys and
 * options, the address of a mini app inside Tokuly and of a card that opens
 * it, what a bridge call needs before it may run, and a person as a mini app
 * sees them, what a command typed in a chat or a thread is and opens, a payment from the call to its answer, and a position
 * handed over. The frame, the bridge's transport and the sheets stay in each app.
 */

export {
  COMMAND_TEXT_MAX,
  type CommandsOf,
  commandHref,
  commandLine,
  commandOf,
  commandsFor,
  type OfferedCommand,
} from "./command";
export { firstMiniAppOf, type MiniAppLink, readMiniAppLink } from "./link";
export {
  type Authorization,
  admit,
  authorizeMiniApp,
  type CardOffer,
  cardOffer,
  grantOf,
  HAND_OVER_TIMEOUT_MS,
  type MiniAppPlace,
  mayAsk,
  miniAppHref,
  miniAppLinkAlone,
  miniAppMessage,
  miniAppPageHref,
  nextStep,
  opening,
  personOf,
  placeOf,
  placeParams,
  postedCard,
  QUIET_AFTER_NO_MS,
  reachesApi,
  type Step,
  threadPlace,
} from "./model";
export { type Asked, pageCalls } from "./page";
export { asksAnother, isOver, OUTCOME_EMOJI, outcomeOf, type PaymentOutcome } from "./pay-page";
export { type Payment, type PaymentHost, type PaymentSheet, startPayment } from "./payment";
export { handPosition, type PositionHost } from "./position";
export { miniAppKeys, miniAppQueries, paymentQuery } from "./queries";
export { type TypedCommand, typedCommand } from "./typed-command";
