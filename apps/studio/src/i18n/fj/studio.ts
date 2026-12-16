import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Lako live mai na nomu desktop!",
    lead: "Liutaka na nomu stream ena yasa ni OBS ka raica tiko na veivosaki. Saini mai ena nomu akaude ni Tokuly mo tekivu.",
    start: "Saini mai ena nomu browser",
    starting: "Vakarautaki tiko…",
    codeTitle: "Vakadonui na code oqo ena nomu browser",
    codeLead:
      "Na nomu browser e dolava na tabana ni veivakadonui ni Tokuly. Kevaka e vakaraitaka na code vata ga, tabaka “Vakadonui”.",
    codeLabel: "Code ni vakadeitaki",
    openAgain: "Dolava tale na browser",
    copyLink: "Lavetaka na isema",
    linkCopied: "Sa lavetaki na isema!",
    waiting: "Wawa tiko na nomu veivakadonui…",
    expiresIn: "Oti na gauna ena {{minutes}} min",
    cancel: "Bokoca",
    denied: "A cati na saini mai. Kevaka o tekivutaka, tovolea tale.",
    expired: "Sa oti na gauna ni code. Kerekere tekivutaka tale.",
    failed: "Sega ni rawa ni saini mai. Raica na nomu isema ka tovolea tale.",
    notRemembered:
      "Na keychain ni kompiuta oqo e sega ni rawa, oya o na gadreva mo saini mai tale ena gauna tarava.",
    safety: "Kakua sara ni wasea na code. Na nomu browser duadua e saini mai kina.",
  },
  server: {
    title: "Na server cava?",
    lead: "E dua tale e rawa ni liutaka e dua na server ni Tokuly. Vakalewena na itikotiko ni nomu (me kena ivakaraitaki tokuly.example).",
    label: "iTikotiko ni server",
    submit: "Semata ki na server oqo",
    checking: "Dikeva tiko na server…",
    change: "Veisautaka na server",
    back: "Lesu",
    invalid:
      "Oya e sega ni vaka me itikotiko. Vakalewena me vaka na tokuly.example se https://tokuly.example.",
    insecure: "Na server ni https walega e rawa ni vakayagataki. Raica ni tekivu ena https:// na itikotiko.",
    unreachable:
      "Sega ni rawa ni yacovi na server. Raica ni itikotiko ni server ni Tokuly ka o tiko ena initaneti.",
    notTokuly: "Oqo e sega ni vaka me server ni Tokuly. Raica na itikotiko.",
    notKept: "Sega ni rawa ni maroroya na server. Tekivutaka tale na app ka tovolea tale.",
  },
  views: {
    label: "Raici",
  },
  overlays: {
    urlHidden: "(vuni — tabaka vakaraitaka mo raica)",
    previewLead:
      "Ni sa maroroi, oqo e vakaraitaka na widget ena kena ivakarau dina me vaka ena OBS. Na ivakasala ni tovolea e laurai talega eke.",
    previewElsewhere:
      "Na URL ni widget oqo e dusia ki na dua tale na vanua ka sega ni server o digitaka, oya e sega ni vakaraitaki eke.",
  },
  account: {
    signOut: "Saini tani",
    signedInAs: "Saini mai me vaka o {{name}}",
  },
  streams: {
    title: "Streams",
    empty: "Se bera ni dua na streams. Tekivutaka e dua ena “Cakava na stream”!",
    noChannelTitle: "Cakava taumada e dua na sala!",
    noChannelBody: "O lako live mai na dua na sala. E taura e 30 na sekodi ena web.",
    openWeb: "Cakava e dua ena web",
    reload: "Vakavodoka tale",
    pick: "Digitaka e dua na stream ena imawi",
    pickLead: "Na kena stream key, veivosaki kei na naba live e laurai eke.",
  },
  monitor: {
    title: "Na ka era raica na sarasara",
    lead: "Saravi mai na media server ena sala vata ga era sarava kina na sarasara. Raica ni yaco mai na iyaloyalo kei na rorogo, kei na levu ni kena berabera.",
    connecting: "Wawa tiko na iyaloyalo…",
    transport: "Sarava",
    webrtc: "Berabera lailai (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Era sarava na sarasara ena berabera lailai",
    viewersHls: "Era sarava na sarasara ena HLS",
  },
  archive: {
    title: "iVakatakilakila",
    readyLead: "Sarava ena web, kei na veivosaki e saravi tale ena yasana.",
    watch: "Sarava na ivakatakilakila",
    none: 'Na stream oqo e sega na kena ivakatakilakila ("Maroroya e dua na ivakatakilakila" a bokoci, se sega ni dua na ka a volai).',
  },
  create: {
    title: "Cakava na stream",
    titleLabel: "Ulutaga",
    schedule: "Tuvanaka me baleta na muri",
    when: "Tekivu ena",
    submit: "Cakava na stream",
    submitScheduled: "Tuvanaka na stream",
  },
  edit: {
    audienceOnWeb: "Na matanivola oqo (e dua na circle, itokani voleka) e veisautaki ena web.",
  },
  publish: {
    methodLead: "Lako live vakadodonu mai na app oqo, se vakayagataka na OBS se dua tale na encoder.",
    app: "Mai na app oqo",
    denied: "Sa bokoci na curu ki na kamera kei na maikorofoni. Raica na ituvatuva ni vuni ni nomu kompiuta",
    unsupported: "Na misini oqo e sega ni rawa ni vakasalataki mai na app. Vakayagataka na OBS se dua tale na encoder",
    keepOpen:
      "Maroroya na katuba oqo me dola. Na vukica ki na dua tale na stream se na sogota ni app e tarova na vakau.",
  },
  stream: {
    goLive: "Lako live",
    end: "Vakacavara na stream",
    endConfirm: "Vakacavara na stream? Era tukuni vei ira na sarasara, ka sega ni rawa ni tomani tale.",
    cancel: "Bokoca na stream",
    cancelConfirm: "Bokoca na stream oqo? Ena biu mai na tuvanaki.",
    openPage: "Dolava na tabana ni sarava ena nomu browser",
  },
  stats: {
    label: "Ena gauna oqo",
    viewers: "Sarava tiko",
    peak: "Cecere duadua",
    likes: "Taleitaka",
    gifts: "iSolisoli",
    giftCoins: "{{formatted}} na coins",
    uptime: "Gauna ni cici",
  },
  chat: {
    slowMode: "Slow mode",
    unpin: "Vakayacora tani na pin",
    unpinned: "Sa vakayacori tani",
  },
  confirm: {
    yes: "Io",
    no: "Sega ena gauna oqo",
  },
} satisfies Strings<typeof ja>;