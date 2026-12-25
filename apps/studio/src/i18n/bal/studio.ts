import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** The desktop studio's own screens. What it shares with the web's studio is in `live`. */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "ڈیسک ٹاپ ؎ چہ زندہ نشر کن!",
    lead: "OBS ؎ نزد وتی نشر چلا کن ءُ گپ ؎ نگاہ رکھ. شروع کننگ ؎ واستہ Tokuly اکاؤنٹ ؎ سائن اِن کن.",
    start: "براؤزر ؎ سائن اِن کن",
    starting: "تیار بیت…",
    codeTitle: "اے کوڈ وتی براؤزر ؎ منظور کن",
    codeLead:
      "تئی براؤزر Tokuly ؎ منظورگی صفحہ کھولنت. اگر ایک ہی کوڈ دکھاوت، “منظور کن” دب کن.",
    codeLabel: "تصدیق ؎ کوڈ",
    openAgain: "براؤزر دوبارہ کھول کن",
    copyLink: "لنک نقل کن",
    linkCopied: "لنک نقل بوت!",
    waiting: "تئی منظورگی ؎ چار اِنت…",
    expiresIn: "{{minutes}} منٹ ؎ بعد ختم بیت",
    cancel: "منسوخ کن",
    denied: "سائن اِن رد بوت. اگر تو شروع کتگ، دوبارہ کوشش کن.",
    expired: "کوڈ ؎ وقت ختم بوت. دوبارہ شروع کن.",
    failed: "سائن اِن نہ بوت. جڑ چک کن ءُ دوبارہ کوشش کن.",
    notRemembered:
      "اے کمپیوٹر ؎ کی چین دسترس ؎ نہ اِنت، اِس واستہ اگلی وار دوبارہ سائن اِن کنگ پونے گا.",
    safety: "کوڈ کدی شریک نہ کن. صرف تئی براؤزر تہ ؎ سائن اِن کنت.",
  },
  server: {
    title: "کدام سرور؟",
    lead: "ہر کس Tokuly سرور چلا سنت. وتی سرور ؎ پتہ درج کن (مثال tokuly.example).",
    label: "سرور ؎ پتہ",
    submit: "اے سرور ؎ جڑ کن",
    checking: "سرور چک بیت…",
    change: "سرور بدّل کن",
    back: "واپس",
    invalid:
      "اے پتہ نہ لگت اِنت. tokuly.example یا https://tokuly.example ؎ طور درج کن.",
    insecure: "صرف https سرور کارمرز بیت. چک کن کہ پتہ https:// ؎ شروع بیت.",
    unreachable:
      "سرور ؎ چار نہ رسّت. چک کن کہ پتہ Tokuly سرور ؎ اِنت ءُ تو آن لائن اِت.",
    notTokuly: "اے Tokuly سرور نہ لگت اِنت. پتہ چک کن.",
    notKept: "سرور محفوظ نہ بوت. ایپ دوبارہ شروع کن ءُ کوشش کن.",
  },
  views: {
    label: "مناظر",
  },
  overlays: {
    urlHidden: "(چھپا — دکھانے ؎ واستہ دب کن)",
    previewLead:
      "محفوظ کنگ ؎ پد اے ویجٹ بالکل OBS ؎ طور دکھاوت اِنت. ٹیسٹ الرٹ بھی ایدر آنت.",
    previewElsewhere:
      "اے ویجٹ ؎ URL تو چن کتگ سرور ؎ بجائے دگہ جگہ اِنت، اِس واستہ ایدر نہ دکھاوت اِنت.",
  },
  account: {
    signOut: "سائن آؤٹ",
    signedInAs: "{{name}} ؎ طور سائن اِن اِنت",
  },
  streams: {
    title: "نشراں",
    empty: "ہنوز ہچ نشر نہ اِنت. “نشر ساز کن” ؎ شروع کن!",
    noChannelTitle: "اول چینل ساز کن!",
    noChannelBody: "تو چینل ؎ چہ زندہ بیت. اے ویب ؎ 30 سیکنڈ ؎ کم لگت اِنت.",
    openWeb: "ویب ؎ ایکے ساز کن",
    reload: "دوبارہ لوڈ کن",
    pick: "بائیں ؎ چہ ایک نشر چن کن",
    pickLead: "اُنءِ اسٹریمنگ کی، گپ ءُ زندہ اعداد ایدر دکھاوت اِنت.",
  },
  monitor: {
    title: "دیکھنے والوں ؎ کیا رسنت",
    lead: "میڈیا سرور ؎ چہ اُس طور چلاوت اِنت کہ دیکھنے والے چلات اِنت. چک کن کہ تصویر ءُ آواز رسنت ءُ کتنی دیری اِنت.",
    connecting: "تصویر ؎ چار اِنت…",
    transport: "پلے بیک",
    webrtc: "کم تاخیر (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "دیکھنے والے کم تاخیر ؎ گوں دیکھنت",
    viewersHls: "دیکھنے والے HLS ؎ ذریعہ دیکھنت",
  },
  archive: {
    title: "آرکائیو",
    readyLead: "ویب ؎ دیکھو، گپ بھی نزد دوبارہ چلدی.",
    watch: "آرکائیو دیکھو",
    none: 'اے نشر ؎ آرکائیو نہ اِنت ("آرکائیو رکھو" بند اِنت یا کچھ ریکارڈ نہ بوت).',
  },
  create: {
    title: "نشر ساز کن",
    titleLabel: "سرخی",
    schedule: "بعد ؎ واستہ شیڈول کن",
    when: "شروع ؎ وخت",
    submit: "نشر ساز کن",
    submitScheduled: "نشر شیڈول کن",
  },
  edit: {
    audienceOnWeb: "اے مخاطب (دائرہ، نزدیک دوست) ویب ؎ بدّل بیت.",
  },
  publish: {
    methodLead: "اے ایپ ؎ چہ براہِ راست زندہ بیت، یا OBS یا دگہ انکوڈر کارمرز کن.",
    app: "اے ایپ ؎ چہ",
    denied: "کیمرہ ءُ مائیکروفون ؎ اجازت بند اِنت. کمپیوٹر ؎ رازداری ترتیبات چک کن",
    unsupported: "اے سسٹم ایپ ؎ چہ نشر نہ بیت کنت. OBS یا دگہ انکوڈر کارمرز کن",
    keepOpen:
      "اے ونڈو کھلی رکھو. دگہ نشر ؎ طرف چلے گئے یا ایپ بند کیت تو روان کنگ رک بیت.",
  },
  stream: {
    goLive: "زندہ بیت",
    end: "نشر بند کن",
    endConfirm: "نشر بند کناں؟ دیکھنے والوں ؎ خبر بیت ءُ دوبارہ شروع نہ بیت.",
    cancel: "نشر منسوخ کن",
    cancelConfirm: "اے نشر منسوخ کناں؟ شیڈول ؎ چہ چلے جنت.",
    openPage: "براؤزر ؎ دیکھنے ؎ صفحہ کھول کن",
  },
  stats: {
    label: "ہنوز",
    viewers: "دیکھنت",
    peak: "سب سے زیادہ",
    likes: "پسند",
    gifts: "تحفہ",
    giftCoins: "{{formatted}} سکہ",
    uptime: "چلنے ؎ وخت",
  },
  chat: {
    slowMode: "سست موڈ",
    unpin: "پن پچ کن",
    unpinned: "پن پچ بوت",
  },
  confirm: {
    yes: "ہا",
    no: "نون نہ",
  },
} satisfies Strings<typeof ja>;
