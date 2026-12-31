/**
 * Chat logic every app shares: query keys, the server's limits, reading
 * conversations and messages (who, which list, what may be done), the
 * message window, its rows and its paging, realtime events applied to the
 * cache, what is unread, text tokens and times, preview sentences, how
 * a message on its way is drawn and queued, what a member does with a
 * conversation, and the live state (typing, read cursors, calls), which each
 * app holds in a store of its own. The uploads of outgoing messages stay in each app.
 */

export {
  type ConversationActionsHost,
  conversationActions,
  MUTE_CHOICES,
  type MuteFor,
} from "./actions";
export { aiMessageUseAnswer, asksAiMessageUse } from "./ai-message-use";
export { isAnswer, isBeingWritten } from "./answer";
export {
  type AgreementHost,
  agreementPoints,
  isNotAgreed,
  NotAgreed,
  REWRITE_TONES,
  repeatAgreed,
  translate,
  translationQuery,
  withAgreement,
  withAgreementTo,
} from "./assist";
export {
  ATTACHMENT_ASSET_KIND,
  ATTACHMENT_PURPOSE,
  type AttachmentKind,
  classifyAttachment,
  isVisual,
  needsConversion,
  TILES_GAP,
  TILES_WIDTH,
  tileColumns,
  visualBox,
} from "./attachments";
export { callToJoin, povWaiting, TALK_BARS, type TalkBar } from "./bars";
export { type Beside, besideOf, readersOf } from "./beside";
export {
  BOT_TOOL_SWITCHES,
  type BotAgreementHost,
  type BotToolSwitch,
  botAgreementPoints,
  botHint,
  enableBot,
  mentionsBot,
} from "./bot";
export { type CallDoorway, type CallWanted, callDoor } from "./call-door";
export { type CallLine, callLine } from "./call-line";
export { type CallPush, callPushOf, RING_FRESH_MS, ringIsFresh } from "./call-push";
export { type CallRoom, type CallTile, callTiles, mainTile } from "./call-tiles";
export {
  type Capabilities,
  capabilitiesOf,
  capabilitiesQuery,
  DEFAULT_CAPABILITIES,
  featureOf,
  memberLimitOf,
  type OptionalFeature,
} from "./capabilities";
export {
  aheadOf,
  dropConversation,
  findInLists,
  type ListData,
  type ListPage,
  listAfter,
  patchConversation,
  putAnswer,
  putConversation,
  readConversation,
} from "./conversation-cache";
export { canSetDisappearing, disappearingTimes } from "./disappearing";
export { applyChatEvent, type ChatSync, type EventContext, resynchronize } from "./events";
export { isGone, stillThere } from "./expiry";
export {
  type GoneRows,
  goneRowsAfter,
  goneRowsNear,
  NO_GONE_ROWS,
} from "./gone-rows";
export {
  canAdd,
  canInvite,
  GROUP_INVITE_REFUSALS,
  groupInviteHref,
  groupInviteQueries,
  groupInviteSubject,
  groupLinks,
  groupSaid,
} from "./invites";
export { chatKeys, type ListFilter } from "./keys";
export { LIST_FILTERS } from "./list-filters";
export {
  EMPTY_LIVE,
  type LiveActions,
  type LiveState,
  liveActions,
  noteLive,
  othersOf,
  typingEndsIn,
  typingNow,
} from "./live";
export {
  readTimeline,
  type Stored,
  storeAnswer,
  storeCreated,
  storePoll,
  storeReaction,
  storeUpdated,
  toggleReaction,
  writeTimeline,
} from "./message-cache";
export {
  abilitiesOf,
  canWrite,
  compareConversations,
  countsAsUnread,
  groupFaces,
  groupPagePath,
  hasLeft,
  hasRooms,
  isGroup,
  isListed,
  isMuted,
  isNamedGroup,
  isOpen,
  isOver,
  isSecret,
  isSilenced,
  isUserContent,
  joinedParticipants,
  laterSeq,
  listOf,
  type MessageAbilities,
  manages,
  matchesQuery,
  mentionsUser,
  missedBy,
  participantState,
  peerOf,
  reachedSeq,
  ringsFor,
  type WhyNotWrite,
  whyNotWrite,
} from "./model";
export {
  type Delivery,
  type Draft,
  type Left,
  Outbox,
  type OutboxHost,
  type OutboxItems,
  type Queued,
} from "./outbox";
export {
  bigEmojiCount,
  type OutgoingMessage,
  type OutgoingPlace,
  type OutgoingPoll,
  pendingId,
  sendMayPass,
  TypingSignal,
  unsentIn,
} from "./outgoing";
export { type FetchPage, MessagePager, type Position } from "./pager";
export { previewMessage } from "./pending";
export {
  accountOf,
  accountPerson,
  personaPerson,
  personId,
  type Shown,
  type Who,
  whoIs,
} from "./person";
export { keepAnswered, keepPersonas, type Personas, personasQuery } from "./personas";
export { pinnedQuery } from "./pins";
export { pollOfMessage, voteInMessage } from "./poll-view";
export {
  afterPosting,
  groupAsSender,
  isSlowed,
  mayPostAsGroup,
  nextPostAt,
  SILENCE_TIMES,
  SLOW_MODE_TIMES,
  shownSender,
  signed,
} from "./posting";
export { type PovActionsHost, povActions } from "./pov";
export { chatSentences, type Reader } from "./preview";
export {
  conversationListQuery,
  conversationQuery,
  fetchConversation,
} from "./queries";
export { type CursorOf, type Cursors, hasRead, withCursor } from "./reads";
export {
  emptyTalk,
  REQUEST_SAID,
  type RequestStep,
  requestAsItIs,
  requestLine,
  requestOf,
  requestSteps,
  secretTalkOffer,
  talksOnce,
} from "./request";
export {
  canSearchAll,
  conversationHits,
  hasMoreHits,
  hitCount,
  searchAllQuery,
} from "./search";
export {
  isAnonymous,
  mentionNameOf,
  seesMembers,
  viewerIdIn,
  viewerIn,
  viewerShown,
  whoById,
  whoIn,
} from "./shown";
export {
  mayAskAgain,
  offersSummary,
  readSummary,
  SUMMARY_BEGUN,
  SUMMARY_FROM,
  type Summary,
  type SummaryInHand,
} from "./summary";
export { chatTimes, playTime, type Token, tokenize, tokenizeMessage } from "./text";
export {
  arrivedAfter,
  buildRows,
  isBubble,
  leavesGap,
  type MessagePage,
  mergeMessage,
  OPENS_BEHIND_MS,
  opensBehind,
  type PendingState,
  type Row,
  reactionsAfter,
  rowKey,
  type Timeline,
  timelineOf,
  withCreated,
  withNewer,
  withOlder,
  withReaction,
  withUpdated,
} from "./timeline";
export { conversationTitle } from "./title";
export {
  isUnread,
  markRead,
  NO_UNREAD,
  noting,
  opened,
  setMarkedUnread,
  type Unread,
  type UnreadIn,
  type UnreadTotals,
  unreadIn,
  unreadOf,
  unreadQuery,
  unreadTotals,
} from "./unread";
export { listRowsQueries } from "./unsent-rows";
export {
  draftsOf,
  mayShowOnce,
  type OnceStatus,
  OnceViews,
  onceStatus,
} from "./view-once";
export { PEAK_COUNT, peaksOf, waveformBars } from "./waveform";
