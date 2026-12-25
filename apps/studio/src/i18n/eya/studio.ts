import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Dii desktop-ch' lah si'lah k'uXdilah!",
    lead: "OBS-ch' dii stream k'uXdilah 'uX chat k'uXdilahdah. Dii Tokuly akuyahdah-ch' k'uXdiyah 'uX k'uXdilah.",
    start: "Browser-ch' k'uXdiyah",
    starting: "Xah lah k'uXdilahdah…",
    codeTitle: "Dii browser-ch' dii kodeh xah lah k'uXdilah",
    codeLead:
      "Dii browser Tokuly xah lah page k'uXdilahdah. Tla' kodeh lah-ch', “Xah lah” k'uXdilah.",
    codeLabel: "K'uXdilah kodeh",
    openAgain: "Browser tla' k'uXdilahdah",
    copyLink: "Link k'uXdilah k'udAGa'",
    linkCopied: "Link k'uXdilah k'udAGa'!",
    waiting: "Dii xah lah-ch' k'uXdilaXdah…",
    expiresIn: "{{minutes}} min-ch' k'uXleh",
    cancel: "K'uXleh",
    denied: "K'uXdiyah k'uXleh. Si' k'uXdilah-ch', tla' k'uXdilah.",
    expired: "Kodeh k'uXleh. Tla' k'uXdilah.",
    failed: "K'uXdiyah k'uXudli'lahsish. K'uXdiyahdah k'uXdilaXdah 'uX tla' k'uXdilah.",
    notRemembered:
      "Dii computer keychain k'uXudli'lahsish, tla' k'uXdiyahdah-ch' tla' k'uXdiyah qa'X.",
    safety: "Kodeh k'uXleh lah k'uXudli'lahsish. Si' browser k'uXah k'uXdiyah.",
  },
  server: {
    title: "Lahdah server?",
    lead: "Xah lah dAXunhyuu Tokuly server k'uXdilah lah. Dii server address k'uXdilch'ah (e.g. tokuly.example).",
    label: "Server address",
    submit: "Dii server-ch' k'uXdiyah",
    checking: "Server k'uXdilaXdah…",
    change: "Server k'udAGudli'lah",
    back: "Guwah",
    invalid:
      "Dii address xah lah k'uXudli'lahsish. tokuly.example k'uXah https://tokuly.example lah k'uXdilch'ah.",
    insecure: "https servers k'uXah k'uXdilahdah lah. Address https://-ch' k'uXdilahdah k'uXdilaXdah.",
    unreachable:
      "Server-ch' k'uXdiyah k'uXudli'lahsish. Address Tokuly server lah 'uX online lah k'uXdilaXdah.",
    notTokuly: "Dii Tokuly server k'uXudli'lahsish. Address k'uXdilaXdah.",
    notKept: "Server k'uXdilXa'X k'uXudli'lahsish. App tla' k'uXdilah 'uX tla' k'uXdilah.",
  },
  views: {
    label: "K'uXdilahdah",
  },
  overlays: {
    urlHidden: "(k'udAGuch'ah — k'uXdilahdah-ch' show k'uXdilah)",
    previewLead:
      "K'uXdilXa'X-ch', dii widget OBS-ch' lah lah k'uXdilahdah. Test alerts dii yah k'uXdilahdah.",
    previewElsewhere:
      "Dii widget URL dii k'uXdilaXdah server-ch' k'uXudli'lahsish, dii yah k'uXdilahdah k'uXudli'lahsish.",
  },
  account: {
    signOut: "K'uXa'lah",
    signedInAs: "{{name}}-ch' k'uXdiyah",
  },
  streams: {
    title: "Streams",
    empty: "Streams k'uXudli'lahsish. “Stream k'uXdilah”-ch' k'uXdilah!",
    noChannelTitle: "Guwah channel k'uXdilah!",
    noChannelBody: "Channel-ch' lah si'lah k'uXdilah. Web-ch' 30 seconds lah.",
    openWeb: "Web-ch' k'uXdilah",
    reload: "Tla' k'uXdilah",
    pick: "Guwah-ch' stream k'uXdilaXdah",
    pickLead: "Stream key, chat 'uX xah lah k'uXdilaXdah dii yah lah.",
  },
  monitor: {
    title: "K'uXdilahdah dAXunhyuu k'uXdilahdah lah",
    lead: "Media server-ch' k'uXdilahdah lah k'uXdilahdah. Sahdah 'uX k'uXdiyahdah k'uXdilahdah, 'uX lahsa guwah lah k'uXdilaXdah.",
    connecting: "Sahdah-ch' k'uXdilaXdah…",
    transport: "K'uXdilahdah",
    webrtc: "K'utl'ah latency (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "K'uXdilahdah dAXunhyuu k'utl'ah latency-ch' k'uXdilahdah",
    viewersHls: "K'uXdilahdah dAXunhyuu HLS-ch' k'uXdilahdah",
  },
  archive: {
    title: "Archive",
    readyLead: "Web-ch' k'uXdilahdah, chat replay-ch' tla'.",
    watch: "Archive k'uXdilahdah",
    none: 'Dii stream archive k\'uXudli\'lahsish ("Archive k\'uXdilXa\'X" k\'uXleh, k\'uXah k\'uXudli\'lahsish k\'uXdilXa\'X).',
  },
  create: {
    title: "Stream k'uXdilah",
    titleLabel: "Sah",
    schedule: "Tla' time-ch' schedule",
    when: "K'uXdilah",
    submit: "Stream k'uXdilah",
    submitScheduled: "Stream schedule",
  },
  edit: {
    audienceOnWeb: "Dii k'uXdilahdah (circle, close friends) web-ch' k'udAGudli'lah.",
  },
  publish: {
    methodLead: "Dii app-ch' xah lah lah si'lah k'uXdilah, k'uXah OBS k'uXah tla' encoder k'uXdilah.",
    app: "Dii app-ch'",
    denied: "Camera 'uX microphone k'uXleh. Computer privacy k'udAGudli'lahdah k'uXdilaXdah",
    unsupported: "Dii system app-ch' broadcast k'uXdilahdah k'uXudli'lahsish. OBS k'uXah tla' encoder k'uXdilah",
    keepOpen:
      "Dii window xah lah k'uXdilah. Tla' stream-ch' k'uXdiyah k'uXah app k'udAGuch'ah-ch' k'uXdiyah k'uXleh.",
  },
  stream: {
    goLive: "Lah si'lah k'uXdilah",
    end: "Stream k'uXleh",
    endConfirm: "Stream k'uXleh? K'uXdilahdah dAXunhyuu k'uXdiyah, 'uX tla' k'uXdilahdah k'uXudli'lahsish.",
    cancel: "Stream k'uXleh",
    cancelConfirm: "Dii stream k'uXleh? Schedule-ch' k'uXleh.",
    openPage: "Browser-ch' k'uXdilahdah page k'uXdilahdah",
  },
  stats: {
    label: "Xah lah",
    viewers: "K'uXdilahdah",
    peak: "Xah lah",
    likes: "Likes",
    gifts: "Gifts",
    giftCoins: "{{formatted}} coins",
    uptime: "Xah lah time",
  },
  chat: {
    slowMode: "Slow mode",
    unpin: "K'uXdilahdah k'uXleh",
    unpinned: "K'uXdilahdah k'uXleh",
  },
  confirm: {
    yes: "Xah",
    no: "Xah lah k'uXudli'lahsish",
  },
} satisfies Strings<typeof ja>;
