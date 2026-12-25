/**
 * What the engagement feature shares with every content feature: reactions,
 * saving, sharing and reporting for anything that has a `SubjectRef`.
 *
 *   const subject = { type: common.SubjectType.VIDEO, id: video.id };   // UUID or short ID
 *
 *   <ReactionBar subject={subject} />                 // like (`LikeAction`) + emoji reactions (Unicode and custom), live counts and pops, who reacted
 *   <ReactionEmoji emoji={reaction.emoji} custom={…} />   // one emoji of a reaction, custom ones as their picture
 *   const more = useSubjectMenu(subject, { title, label });   // "send in chat", "copy link", "report" for a menu of your own
 *   const toChat = useShareToChat(subject, title);     // the same "send in chat" for a menu of your own
 *   <ReportDialog subject={subject} open={reporting} onOpenChange={setReporting} label={video.title} />
 *
 *   <TextLinkCard text={comment.text} />              // the card of the first link to one of this app's things
 *   <LinkCard url={url} />                            // the same for one link
 *   <SiteCard preview={note.linkPreview} />           // the card of a link to another site
 *
 *   const { data } = useEngagement(subject);          // counts and the viewer's own state; `null` = not visible
 *   useSubjectLive(subject);                          // keep them live while this component is on screen
 *
 * Actions on content (like, comment, share, save, more) are one set, in a
 * row or a rail, on the page or over a dark stage (`onMedia`):
 *
 *   <ContentActions layout="rail" onMedia>
 *     <LikeAction subject={subject} /> <CommentAction subject={subject} />
 *     <ShareAction subject={subject} title={title} /> <SaveAction subject={subject} />
 *     <MoreAction subject={subject} actions={own} report={!mine} />
 *   </ContentActions>
 *
 * Lists need no batching code: every row asks for its own subject and the
 * requests of one moment travel together (`prefetchEngagement` warms a page
 * ahead of rendering). Saved and reacted-to subjects are drawn on
 * `/bookmarks` by the card each feature registers with `registerSubjectCard`.
 */

export {
  compactCount,
  type Engagement,
  emojiReaction,
  LIKE,
  type ReactionPicture,
  type ReactionRules,
  type Subject,
  subjectTopic,
  type ViewerReaction,
} from "@tokuly/core/engagement";
export { ActionIcon } from "./action-icon";
export {
  ActionRow,
  type ActionRuns,
  ActionTiles,
  linkTo,
  useReason,
  useSlotMenu,
} from "./action-tiles";
export {
  loadEngagement,
  prefetchEngagement,
  useEngagement,
  useReact,
  useShareStats,
  useUnreact,
} from "./api";
export { useBurst } from "./burst";
export { openCollectionChooser } from "./collection-chooser-host";
export {
  ActionButton,
  type ActionButtonProps,
  type ActionLayout,
  CommentAction,
  ContentActions,
  LikeAction,
  MoreAction,
  type OwnLike,
  type OwnSave,
  SaveAction,
  ShareAction,
} from "./content-actions";
export { EmojiPicker, type EmojiPickerProps } from "./emoji-picker";
export type { LinkCardProps } from "./link-card";
export { useLinkTarget } from "./link-target";
export { useSubjectLive, useSubjectTopic } from "./live";
export { useOpenPath } from "./open-path";
export {
  AddReactionButton,
  ReactionBar,
  type ReactionBarProps,
  ReactionChips,
  ReactorsDialog,
} from "./reaction-bar";
export { ReactionEmoji, type ReactionEmojiProps } from "./reaction-emoji";
export { ReportButton, ReportDialog, type ReportDialogProps } from "./report-dialog";
export { ReportsList } from "./reports-list";
export {
  type ShareOptions,
  type ShareWay,
  useCopySubjectLink,
  useShareEntries,
  useShareLink,
  useShareToChat,
} from "./sharing";
export { useOnMap, useShowOnMap } from "./show-on-map";
export { GenericSubjectCard, registerSubjectCard, type SubjectCardProps } from "./subject-card";
export { type SubjectMenuOptions, useSubjectMenu } from "./subject-menu";
export { LinkCard, LinkCardPending, SiteCard, TextLinkCard } from "./text-link-card";
export { useWayThere } from "./way-there";
