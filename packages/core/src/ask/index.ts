/**
 * Question-box logic every app shares: query keys of the ask domain, query
 * options of the box, the inbox and the Q&A page, cache edits after a move
 * or an answer, what a pushed `AskEvent` changes, the limits and the share
 * links; compliment polls (`./polls`), flames (`./flames`) and prompts
 * (`./prompts`); the picture of a box or an answer to share (`./card`).
 */

/** A text the server sends in both languages (a poll's question), in the app's. */
export { localized } from "../quest/text";
export {
  addToInbox,
  applyAskEvent,
  dropFromInbox,
  refreshAnswers,
  refreshInbox,
  rememberCounts,
} from "./cache";
export {
  type AnswerCard,
  type BoxCard,
  CARD_COLORS,
  CARD_HEIGHT,
  CARD_WIDTH,
  type CardShape,
  cardShapes,
  roughWidth,
  type ShareCard,
} from "./card";
export {
  flameQueries,
  flameWeek,
  hintOnOffer,
  hintShortfall,
  knownFlame,
  rememberFlame,
} from "./flames";
export {
  CONFIRMED_ACTIONS,
  type ConfirmedAction,
  changeQuestion,
  INBOX,
  inboxTabs,
  isGraveAction,
  type QuestionActionKey,
  type QuestionChange,
  questionActions,
  SeenQuestions,
} from "./inbox";
export { askKeys } from "./keys";
export {
  ANSWER_MAX,
  answerShareUrl,
  BOX_PROMPT_MAX,
  boxShareUrl,
  charCount,
  hasEngagement,
  MUTED_WORD_MAX,
  MUTED_WORDS_MAX,
  parseMutedWords,
  QUESTION_MAX,
  questionSubject,
  receivedSubject,
} from "./model";
export { ASK_PAGES, type AskPage, type AskPageRow, askPageRows } from "./pages";
export { ASK_PICTURE, ASK_PICTURE_PURPOSE, editedPicture } from "./picture";
export {
  complimentQueries,
  countdownClock,
  PICK_HOLD_MS,
  roundFinished,
  roundOpensAt,
  STILL_COOLING_MS,
  stillCooling,
} from "./polls";
export {
  dropPrompt,
  PROMPT_DURATIONS,
  PROMPT_MAX,
  type PromptDuration,
  promptQueries,
  promptTimeLeft,
  RESPONSE_FILTERS,
  type ResponseTab,
  refreshPrompt,
  responseTabs,
} from "./prompts";
export { boxQueries, PAGE_SIZE } from "./queries";
export { INBOX_TABS, type InboxTab } from "./tabs";
