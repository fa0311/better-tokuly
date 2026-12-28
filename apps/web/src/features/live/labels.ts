/** The genres a stream can have, in the order chips and menus list them (`@tokuly/core/live`). */
/** Whether anyone with the link may watch (what a clip can be cut from). */
/** `chatRole.<key>` names a badge next to a chat author; viewers have none. */
/** `endReason.<key>` says why a stream ended. */
export {
  CHAT_ROLE_KEYS as ROLE_KEYS,
  isOpenStreamVisibility as isOpenVisibility,
  STREAM_CATEGORIES as CATEGORIES,
  STREAM_END_REASON_KEYS as END_REASON_KEYS,
  streamCategoryOf as categoryOf,
} from "@tokuly/core/live";
