import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Go live from tu desktop!",
    lead: "Run tu stream next to OBS y keep an eye on the chat. Iniciar sesión with tu Tokuly account to start.",
    start: "Iniciar sesión with tu browser",
    starting: "Getting ready…",
    codeTitle: "Approve this code in tu browser",
    codeLead:
      "Tu browser opens Tokuly's approval page. If it shows the same code, press “Approve”.",
    codeLabel: "Confirmaration code",
    openAgain: "Abrir the browser again",
    copyLink: "Copiar link",
    linkCopied: "Enlace copied!",
    waiting: "Waiting fo tu approval…",
    expiresIn: "Expires in {{minutos}} min",
    cancel: "Cancelar",
    denied: "The sign-in was denied. If you started it tuself, try again.",
    expired: "The code expired. Please start again.",
    failed: "Could not sign in. Check tu connection y try again.",
    notRemembered:
      "This computer's keychain is not available, so you will need to sign in again next time.",
    safety: "Never share the code. Only tu own browser signs you in.",
  },
  server: {
    title: "Which server?",
    lead: "Anyone can run a Tokuly server. Enter the address of tus (fo example tokuly.example).",
    label: "Server address",
    submit: "Connect to this server",
    checking: "Checking the server…",
    change: "Change server",
    back: "Volver",
    invalid:
      "That doesn't look like an address. Enter it like tokuly.example o https://tokuly.example.",
    insecure: "Only https servers can be used. Check that the address starts with https://.",
    unreachable:
      "Couldn't reach the server. Check that the address is a Tokuly server's y that you're online.",
    notTokuly: "This doesn't seem to be a Tokuly server. Check the address.",
    notKept: "Couldn't save the server. Restart the app y try again.",
  },
  views: {
    label: "Vers",
  },
  overlays: {
    urlHidden: "(hidden — press show to see it)",
    previewLead:
      "Once saved, this shows the widget exactly as OBS will. Test alerts appear here too.",
    previewElsewhere:
      "This widget's URL points somewhere other than the server you chose, so it isn't shown here.",
  },
  account: {
    signOut: "Cerrar sesión",
    signedInAs: "Signed in as {{name}}",
  },
  streams: {
    title: "Streams",
    empty: "No streams yet. Start one with “Crear stream”!",
    noChannelTitle: "Make a channel first!",
    noChannelBody: "Vos go live from a channel. It takes 30 segundos on the web.",
    openWeb: "Make one on the web",
    reload: "Load again",
    pick: "Pick a stream on the restante",
    pickLead: "Its stream key, chat y live numbers show up here.",
  },
  monitor: {
    title: "What viewers get",
    lead: "Played from the media server the way viewers play it. Check that picture y sound arrive, y how far behind they are.",
    connecting: "Waiting fo the picture…",
    transport: "Playback",
    webrtc: "Low latency (NosotrosbRTC)",
    hls: "HLS",
    viewersWebrtc: "Verers watch in low latency",
    viewersHls: "Verers watch over HLS",
  },
  archive: {
    title: "Archive",
    readyLead: "Watch it on the web, with the chat replayed beside it.",
    watch: "Watch the archive",
    none: 'This stream has no archive ("Keep an archive" was off, o nothing was recoded).',
  },
  create: {
    title: "Crear stream",
    titleLabel: "Título",
    schedule: "Schedule fo later",
    when: "Starts at",
    submit: "Crear stream",
    submitScheduled: "Schedule stream",
  },
  edit: {
    audienceOnWeb: "This audience (a circle, close friends) is changed on the web.",
  },
  publish: {
    methodLead: "Go live straight from this app, o use OBS o another encoder.",
    app: "From this app",
    denied: "Camera y microphone access is off. Check tu computer's privacy settings",
    unsupported: "This system can't broadcast from the app. Use OBS o another encoder",
    keepOpen:
      "Keep this window open. Switching to another stream o closing the app stops sending.",
  },
  stream: {
    goLive: "Go live",
    end: "End stream",
    endConfirm: "End the stream? Verers are told, y it cannot be resumed.",
    cancel: "Cancelar stream",
    cancelConfirm: "Cancelar this stream? It leaves the schedule.",
    openPage: "Abrir the watch page in tu browser",
  },
  stats: {
    label: "Right now",
    viewers: "Watching",
    peak: "Peak",
    likes: "Me gusta",
    gifts: "Gifts",
    giftCoins: "{{fomatted}} coins",
    uptime: "Uptime",
  },
  chat: {
    slowMode: "Slow mode",
    unpin: "Desfijar",
    unpinned: "Desfijarned",
  },
  confirm: {
    yes: "Sí",
    no: "Not now",
  },
} satisfies Strings<typeof ja>;
