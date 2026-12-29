/**
 * The world the screenshot gallery photographs: made fresh for each run through the public API,
 * as the browser tests make their state, never from data that happens to exist. One main person
 * (`me`) with a filled profile, friends, and content in every area; the deployment's admin; and
 * whatever the signed-out pages need (invite codes, share tokens). The app's capture reads the
 * same world from `world.json` beside the gallery.
 */
export interface World {
  createdAt: string;
  /** Everyone signs in with this password. */
  password: string;
  me: Person;
  friend: Person;
  /** A friend whose bio has a link to another site. */
  linker: Person;
  admin: Person;
  friendInviteCode: string;
  liveShareToken: string;
  historyDate: string;
  place: string;
  circle: string;
  moment: string;
  /** The main person's vlog of today. */
  vlog: string;
  announcement: string;
  moderationCase: string;
  /** Warnings of the main person: one they may still appeal against, one they did, and one with its answer. */
  decisions: { open: string; sent: string; answered: string };
  /** The appeal that waits, in the staff's queue. */
  appeal: string;
  /** An account that cannot sign in; it only sees why. */
  suspended: Person;
  questBadge: string;
  chat: {
    direct: string;
    group: string;
    /** A group whose messages have a link each, in every state of its card. */
    links: string;
    /** Groups whose messages are the cards of things to come, on and over. */
    states: { upcoming: string; onAir: string; over: string };
    groupInvite: { id: string; code: string };
  };
  notes: {
    withPictures: string;
    list: string;
    antenna: string;
    channel: string;
    collection: string;
    tag: string;
    /** The tag of the notes with a link each, in every state of its card. */
    linksTag: string;
  };
  /**
   * A friend's story, two of theirs with the card of a note (one there, one deleted since), and the
   * main person's own with the highlight it is in.
   */
  stories: {
    friend: string;
    thing: string;
    /** The address of the note in it. */
    thingUrl: string;
    gone: string;
    mine: string;
    highlight: string;
  };
  /** `linkThread`, `linkPlan`: their texts have links to other sites. */
  community: {
    handle: string;
    inviteCode: string;
    thread: string;
    plan: string;
    linkThread: string;
    linkPlan: string;
  };
  plans: { plan: string; linkPlan: string; poll: string; countdown: string; anniversary: string };
  video: {
    channel: string;
    channelHandle: string;
    video: string;
    /** The id in the video's public links (`/embed/watch/<short id>`). */
    videoShortId: string;
    playlist: string;
    partyCode: string;
  };
  live: { stream: string; clip: string; overlayToken: string };
  shorts: { short: string; shortId: string; tag: string; sound: string };
  spaces: { space: string; hangout: string; inviteCode: string };
  school: {
    exam: string;
    room: string;
    subject: string;
    term: string;
    assignment: string;
    examSubject: string;
  };
  wallet: { purchase: string; payout: string };
  stamps: { pack: string; creator: string; draft: string };
  emoji: { name: string; submission: string };
  news: { article: string };
  /** `question` is answered, `unanswered` waits in the inbox. */
  ask: { prompt: string; question: string; unanswered: string };
  /** Accounts on another server the main person follows, by address; one its own server suspended. */
  elsewhere: { known: string; suspended: string };
  /** Live links from the mail: opening one shows its page and changes nothing until a press. */
  mailLinks: { verify: string; reset: string; undo: string };
  dev: {
    app: string;
    clientId: string;
    redirectUri: string;
    bot: string;
    webhook: string;
    miniApp: string;
    /** Somebody else's application that is no mini app, and a payment it asked the main person for (15 minutes long). */
    shop: string;
    payment: string;
  };
  /** Steps that failed, with the error: their screens show what is missing. */
  gaps: { step: string; error: string }[];
}

export interface Person {
  userId: string;
  handle: string;
  displayName: string;
  /** For signing the browser in. */
  accessToken: string;
}

/** A conversation of the world by its shot: a kind of conversation, or the state the things in it are in. */
export const conversationOf = ({ chat, spaces }: World, variant: string): string =>
  ({
    direct: chat.direct,
    group: chat.group,
    groupPage: spaces.hangout,
    links: chat.links,
    ...chat.states,
  })[variant] ?? "";
