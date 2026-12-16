import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "Molai siaran dhâri komputer bâ'na!",
    lead:
      "Jâlânaghi siaran bâ'na è sandhing OBS sareng tèngali obrolan. Maso' kalabân akun Tokuly bâ'na ka'angghuy molai.",
    start: "Maso' kalabân browser bâ'na",
    starting: "Èsiyyapaghi…",
    codeTitle: "Satojuwi kodhe jiyâ è browser bâ'na",
    codeLead:
      "Browser bâ'na mbhuka halaman panyatojuan Tokuly. Mon kodhena padha, tekan “Satojuwi”.",
    codeLabel: "Kodhe pangpastèyan",
    openAgain: "Bukka' browser polè",
    copyLink: "Nyalin tautan",
    linkCopied: "Tautan la ènyalin!",
    waiting: "Ngantos panyatojuan bâ'na…",
    expiresIn: "Èkadhâluwarsa ḍâlâm {{minutes}} menèt",
    cancel: "Batal",
    denied: "Pangmaso'an ètola'. Mon bâ'na dhibi' sè molai, cobha polè.",
    expired: "Kodhe jiyâ la kadhâluwarsa. Mangga molai polè.",
    failed: "Ta' bisa maso'. Parèksa koneksi bâ'na sareng cobha polè.",
    notRemembered:
      "Panyimpen kunci komputer jiyâ ta' èsèdia, daddi bâ'na kodhu maso' polè saterrossa.",
    safety: "Jhâ' pernah baghâ kodhe jiyâ. Namong browser bâ'na dhibi' sè maso'aghi bâ'na.",
  },
  server: {
    title: "Server mana?",
    lead: "Sabhârâng orèng bisa jâlânaghi server Tokuly. Maso'aghi alamat bâ'na (conto tokuly.example).",
    label: "Alamat server",
    submit: "Nyambung ka server jiyâ",
    checking: "Èparèksa server…",
    change: "Ghântè server",
    back: "Bâlik",
    invalid:
      "Jiyâ ta' katon ka'angghuy alamat. Maso'aghi kadhi tokuly.example atawa https://tokuly.example.",
    insecure: "Namong server https sè bisa èangghuy. Pastèaghi alamatna molai dhâri https://.",
    unreachable:
      "Ta' bisa nyambung ka server. Parèksa mon alamat jiyâ alamatna server Tokuly bân bâ'na la nyambung ka internet.",
    notTokuly: "Jiyâ ta' katon server Tokuly. Parèksa alamatna.",
    notKept: "Ta' bisa nyimpen server. Molai polè aplikasina sareng cobha polè.",
  },
  views: {
    label: "Tampilan",
  },
  overlays: {
    urlHidden: "(èsmallaghi — tekan tuduhaghi ka'angghuy tèngali)",
    previewLead:
      "Mon la èsimpen, jiyâ nampilaghi widget padha persis kadhi sè ètampilaghi OBS. Peringatan tès jewâbâ è dinna' ka'angghuy.",
    previewElsewhere:
      "URL widget jiyâ nunjuk ka èngghân laèn dhâri server sè bâ'na pilih, daddi ta' ètampilaghi è dinna'.",
  },
  account: {
    signOut: "Kaloar",
    signedInAs: "Maso' dhâddhi {{name}}",
  },
  streams: {
    title: "Siaran",
    empty: "Bârâ siaran dâ' flagi. Molai satong kalabân “Bhuât siaran”!",
    noChannelTitle: "Bhuât kanal dâ' awwal!",
    noChannelBody: "Bâ'na molai siaran dhâri kanal. È web, parlo 30 detèk.",
    openWeb: "Bhuât satong è web",
    reload: "Muat polè",
    pick: "Pilih siaran è kacèr kèrè",
    pickLead: "Kunci siaran, obrolan bân data langsungna ètampilaghi è dinna'.",
  },
  monitor: {
    title: "Sè ètèrima panonton",
    lead:
      "Èputer dhâri server média kadhi sè èputer panonton. Parèksa gamhâr bân swara la ètèrima, bân sabârâmpa kèlambatna.",
    connecting: "Ngantos gamhâr…",
    transport: "Pamuteran",
    webrtc: "Latensi réndâ (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "Panonton nonton kalabân latensi réndâ",
    viewersHls: "Panonton nonton lèbât HLS",
  },
  archive: {
    title: "Arsip",
    readyLead: "Tèngali è web, kalabân obrolan sè èputer polè è sandhingna.",
    watch: "Tèngali arsip",
    none: 'Siaran jiyâ bâdâ arsipna ("Simpen arsip" matè, atawa bâdâ sè èrèkam).',
  },
  create: {
    title: "Bhuât siaran",
    titleLabel: "Judul",
    schedule: "Jadwalaghi ka saterrossa",
    when: "Waktu molai",
    submit: "Bhuât siaran",
    submitScheduled: "Jadwalaghi siaran",
  },
  edit: {
    audienceOnWeb: "Pamirân (lingkaran, kanca akrab) èghântè è web.",
  },
  publish: {
    methodLead: "Molai siaran langsung dhâri aplikasi arè, atawa ngangghuy OBS atawa encoder laèn.",
    app: "Dhâri aplikasi arè",
    denied: "Aksès kaméra sareng mikrofon matè. Parèksa pangaturan privasi komputer bâ'na",
    unsupported: "Sistem arè ta' bisa nyiaraghi dhâri aplikasi. Ngangghuy OBS atawa encoder laèn",
    keepOpen:
      "Biâr jendhela arè tetap bukka'. Ghântè ka siaran laèn atawa nutup aplikasi bhâkal ngambu pangiriman.",
  },
  stream: {
    goLive: "Molai siaran",
    end: "Akhèri siaran",
    endConfirm: "Akhèri siaran? Panonton èbârè'argahi, bân ta' bisa èsambung polè.",
    cancel: "Batalaghi siaran",
    cancelConfirm: "Batalaghi siaran jiyâ? Siaran jiyâ kaloar dhâri jadwal.",
    openPage: "Bukka' halaman panonton è browser bâ'na",
  },
  stats: {
    label: "Sateya",
    viewers: "Sè nonton",
    peak: "Puncak",
    likes: "Suka",
    gifts: "Hadiah",
    giftCoins: "{{formatted}} koin",
    uptime: "Lama siaran",
  },
  chat: {
    slowMode: "Mode lambat",
    unpin: "Lepas pin",
    unpinned: "Pin la èlepas",
  },
  confirm: {
    yes: "Iya",
    no: "Tâ' sateya",
  },
} satisfies Strings<typeof ja>;
