import type ja from "../ja/studio";

type Strings<T> = { readonly [K in keyof T]: T[K] extends string ? string : Strings<T[K]> };

/** デスクトップスタジオ独自ぬ画面。webぬスタジオと共有するもぬー `live` んかいあいびーん。 */
export default {
  appName: "Tokuly Studio",
  signIn: {
    title: "デスクトップからライブ配信しよう！",
    lead: "OBSぬ横で配信走らし、チャット見守らりるさぁ。始みるんかいTokulyアカウントでログインしみそーれー。",
    start: "ブラウザでログイン",
    starting: "準備中…",
    codeTitle: "ブラウザでくぬコード承認しみそーれー",
    codeLead:
      "ブラウザでTokulyぬ承認ページ開ちゃびーん。同じコード出とーたら「承認」押しみそーれー。",
    codeLabel: "確認コード",
    openAgain: "もう一度ブラウザ開くん",
    copyLink: "リンクコピーすん",
    linkCopied: "リンクコピーさびたん！",
    waiting: "承認待っとーん…",
    expiresIn: "あと{{minutes}}分で期限切り",
    cancel: "やみるん",
    denied: "ログイン拒否さりびたん。自分で始みたるならもう一度試しみそーれー。",
    expired: "コード期限切りやいびーん。もう一度始みてぃくぃみそーれー。",
    failed: "ログインなやびらんたん。接続確認しもう一度試しみそーれー。",
    notRemembered:
      "くぬコンピュータぬキーチェーン使いらりらんたみ、次ももう一度ログインぬいるさぁ。",
    safety: "コードーだれんかいも見しらんでぃくぃみそーれー。うんぬブラウザだけぬサインインすんさぁ。",
  },
  server: {
    title: "どぅぬサーバー？",
    lead: "Tokulyぬサーバーだれでも動かさりるさぁ。使とーるサーバーぬアドレス入れてぃくぃみそーれー（例：tokuly.example）。",
    label: "サーバーアドレス",
    submit: "くぬサーバーんかい接続すん",
    checking: "サーバー確認中…",
    change: "サーバー変いるん",
    back: "戻るん",
    invalid:
      "アドレスみたいやらんさぁ。tokuly.example や https://tokuly.example ぬ形で入れてぃくぃみそーれー。",
    insecure: "httpsぬサーバーだけ使いらりるさぁ。アドレスぬ https:// 始まっとーるか確認しみそーれー。",
    unreachable:
      "サーバーんかい届かんたん。アドレスぬTokulyサーバーやるくと、オンラインやるくと確認しみそーれー。",
    notTokuly: "くれーTokulyサーバーじゃらんみたい。アドレス確認しみそーれー。",
    notKept: "サーバー保存なやびらんたん。アプリ再起動しもう一度試しみそーれー。",
  },
  views: {
    label: "表示",
  },
  overlays: {
    urlHidden: "(隠しとーん — 表示押せーば見らりるさぁ)",
    previewLead:
      "保存しーば、OBSで見いりるぬと同じ形でウィジェット表示さりびーん。テストアラートもくまんかい出やびーん。",
    previewElsewhere:
      "くぬウィジェットぬURLー選んだるサーバー以外ぬもぬやいびーんさぁ、くまんかいー表示さりらん。",
  },
  account: {
    signOut: "ログアウト",
    signedInAs: "{{name}}でログイン中",
  },
  streams: {
    title: "配信",
    empty: "まだ配信なーん。「配信作るん」で始みみそーれー！",
    noChannelTitle: "まずチャンネル作てぃくぃみそーれー！",
    noChannelBody: "ライブ配信ーチャンネルから行やびーん。Webなら30秒ででぃきやびーん。",
    openWeb: "Webで作るん",
    reload: "読み直すん",
    pick: "左から配信選びみそーれー",
    pickLead: "ストリームキー、チャット、ライブぬ数字くまんかい出やびーん。",
  },
  monitor: {
    title: "視聴者んかい届っとーるもぬ",
    lead: "視聴者ぬ見とーるぬと同じ形でメディアサーバーから再生しとーん。映像と音届っとーるか、どぅく遅りとーるか確認しみそーれー。",
    connecting: "映像待っとーん…",
    transport: "再生",
    webrtc: "低遅延 (WebRTC)",
    hls: "HLS",
    viewersWebrtc: "視聴者ー低遅延で見とーん",
    viewersHls: "視聴者ーHLSで見とーん",
  },
  archive: {
    title: "アーカイブ",
    readyLead: "Webでチャットリプレイと一緒んかい見らりるさぁ。",
    watch: "アーカイブ見るん",
    none: "くぬ配信んかいアーカイブなーん（「アーカイブ残すん」オフやたが、録画さりらんたん）。",
  },
  create: {
    title: "配信作るん",
    titleLabel: "タイトル",
    schedule: "あとで配信予約すん",
    when: "開始時刻",
    submit: "配信作るん",
    submitScheduled: "配信予約すん",
  },
  edit: {
    audienceOnWeb: "くぬ公開範囲（サークル、親しい友達）ーWebで変いらりるさぁ。",
  },
  publish: {
    methodLead: "くぬアプリから直接配信するが、OBSや他ぬエンコーダー使てぃもやいびーん。",
    app: "くぬアプリから",
    denied: "カメラとマイクぬ許可オフやいびーん。コンピュータぬプライバシー設定確認しみそーれー",
    unsupported: "くぬシステムからーアプリ配信対応しとーらん。OBSや他ぬエンコーダー使てぃくぃみそーれー",
    keepOpen:
      "くぬウィンドウ開ちゃたるままんかいしみそーれー。他ぬ配信んかい移るが、アプリ閉じれば送信止まやびーん。",
  },
  stream: {
    goLive: "配信始みるん",
    end: "配信終わらすん",
    endConfirm: "配信終わらさびーが？視聴者んかい知らさり、再開なやびらん。",
    cancel: "配信やみるん",
    cancelConfirm: "くぬ配信やみさびーが？予定から外らりびーん。",
    openPage: "ブラウザで視聴ページ開くん",
  },
  stats: {
    label: "今",
    viewers: "視聴中",
    peak: "ピーク",
    likes: "いいね",
    gifts: "ギフト",
    giftCoins: "{{formatted}}コイン",
    uptime: "配信時間",
  },
  chat: {
    slowMode: "スローモード",
    unpin: "ピン留め外すん",
    unpinned: "ピン留め外さびたん",
  },
  confirm: {
    yes: "はい",
    no: "今ーえーん",
  },
} satisfies Strings<typeof ja>;