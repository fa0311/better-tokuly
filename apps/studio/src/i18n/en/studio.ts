import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Go live from your desktop!",
    lead: "Run your stream next to OBS and keep an eye on the chat. Sign in with your Tokuly account to start.",
    start: "Sign in with your browser",
    starting: "Getting ready…",
    codeTitle: "Approve this code in your browser",
    codeLead:
      "Your browser opens Tokuly's approval page. If it shows the same code, press “Approve”.",
    codeLabel: "Confirmation code",
    openAgain: "Open the browser again",
    copyLink: "Copy link",
    linkCopied: "Link copied!",
    waiting: "Waiting for your approval…",
    expiresIn: "Expires in {{minutes}} min",
    cancel: "Cancel",
    denied: "The sign-in was denied. If you started it yourself, try again.",
    blocked: "This server doesn't accept sign-ins from here.",
    expired: "The code expired. Please start again.",
    failed: "Could not sign in. Check your connection and try again.",
    notRemembered:
      "Your sign-in could not be put into this computer's keychain, so you will need to sign in again next time.",
    safety: "Never share the code. Only your own browser signs you in.",
  },
  keychain: {
    macTitle: "macOS is asking for your password",
    macLead:
      "It is to take your last sign-in out of this Mac's keychain, and it asks after each update of Tokuly Studio. Enter your Mac's login password and press “Always Allow” to go on where you left off. Tokuly never sees that password.",
    title: "Your computer's keychain is waiting for you",
    lead: "It is to take out your last sign-in. Answer what your computer asks to go on where you left off.",
    macLeaving:
      "It is to end a sign-in you no longer use, which is still in this Mac's keychain. Enter your Mac's login password and press “Allow”, and it is ended and deleted. Tokuly never sees that password.",
    leaving:
      "It is to end a sign-in you no longer use, which is still in the keychain. Answer what your computer asks, and it is ended and deleted.",
    orSignIn: "You can also leave it and sign in again with the button below!",
    answered: "The keychain has answered. If this screen stays, sign in with the button below.",
    macKeeping:
      "macOS is asking for your password, to put your sign-in into this Mac's keychain. With “Always Allow” it won't ask again until the next update.",
    keeping: "Your computer's keychain is waiting for you before it keeps your sign-in.",
  },
  server: {
    title: "Which server?",
    lead: "Anyone can run a Tokuly server. Enter the address of yours (for example tokuly.example).",
    label: "Server address",
    submit: "Connect to this server",
    checking: "Checking the server…",
    change: "Change server",
    back: "Back",
    invalid:
      "That doesn't look like an address. Enter it like tokuly.example or https://tokuly.example.",
    insecure: "Only https servers can be used. Check that the address starts with https://.",
    unreachable:
      "Couldn't reach the server. Check that the address is a Tokuly server's and that you're online.",
    notTokuly: "This doesn't seem to be a Tokuly server. Check the address.",
    notKept: "Couldn't save the server. Restart the app and try again.",
  },
  views: {
    label: "Views",
  },
  overlays: {
    urlHidden: "(hidden — press show to see it)",
    previewLead:
      "Once saved, this shows the widget exactly as OBS will. Test alerts appear here too.",
    previewElsewhere:
      "This widget's URL points somewhere other than the server you chose, so it isn't shown here.",
  },
  notices: {
    title: "Notifications",
    switch: "Tell me while I look at other windows",
    switchHint: "Gifts, raids, new subscribers and followers, as notifications of this computer.",
    refused:
      "This computer does not allow notifications from Tokuly Studio. Allow them in the system settings.",
    gift: "You got a gift!",
    raid: "A raid!",
  },
  account: {
    signOut: "Sign out",
    signedInAs: "Signed in as {{name}}",
  },
  streams: {
    title: "Streams",
    empty: "No streams yet. Start one with “Create stream”!",
    noChannelTitle: "Make a channel first!",
    noChannelBody: "You go live from a channel. It takes 30 seconds on the web.",
    openWeb: "Make one on the web",
    pick: "Pick a stream on the left",
    pickLead: "Its stream key, chat and live numbers show up here.",
  },
  monitor: {
    title: "What viewers get",
    lead: "Played from the media server the way viewers play it. Check that picture and sound arrive, and how far behind they are.",
    connecting: "Waiting for the picture…",
    transport: "Playback",
    webrtc: "Low latency (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Viewers watch in low latency",
    viewersHls: "Viewers watch over HLS",
    viewersHlsForSound: "The sound is not Opus: viewers watch over HLS",
  },
  archive: {
    title: "Archive",
    readyLead: "Watch it on the web, with the chat replayed beside it.",
    watch: "Watch the archive",
    none: 'This stream has no archive ("Keep an archive" was off, or nothing was recorded).',
  },
  create: {
    title: "Create stream",
    titleLabel: "Title",
    schedule: "Schedule for later",
    when: "Starts at",
    submit: "Create stream",
    submitScheduled: "Schedule stream",
  },
  publish: {
    methodLead: "Go live straight from this app, or use OBS or another encoder.",
    app: "From this app",
    denied: "Camera and microphone access is off. Check your computer's privacy settings",
    unsupported: "This system can't broadcast from the app. Use OBS or another encoder",
    keepOpen:
      "Keep this window open. Switching to another stream or closing the app stops sending.",
  },
  stream: {
    goLive: "Go live",
    end: "End stream",
    endConfirm: "End the stream? Viewers are told, and it cannot be resumed.",
    cancel: "Cancel stream",
    cancelConfirm: "Cancel this stream? It leaves the schedule.",
    openPage: "Open the watch page in your browser",
    copyLink: "Copy the stream's link",
  },
  link: {
    copy: "Copy link",
    copied: "Link copied!",
    copyFailed: "Couldn't copy it. Try again",
  },
  clips: {
    notOpen: "Only public and unlisted streams can be clipped.",
    openPage: "Open in the browser",
  },
  stats: {
    label: "Right now",
    viewers: "Watching",
    peak: "Peak",
    likes: "Likes",
    gifts: "Gifts",
    giftCoins: "{{formatted}} coins",
    uptime: "Uptime",
  },
  chat: {
    unpin: "Unpin",
    unpinned: "Unpinned",
    openWindow: "Open the chat in its own window",
    closeWindow: "Close the chat window",
    windowRefused: "The window could not be opened. Please try again.",
  },
  confirm: {
    yes: "Yes",
    no: "Not now",
  },
} satisfies Strings<typeof ja>;
