export default {
  title: "アプリとして使うん",
  settingsRow: { title: "アプリとして使うん", hint: "ホーム画面、オフライン、ストレージ" },

  banner: {
    label: "ホーム画面んかい追加すん",
    title: "ホーム画面んかい追加しみそーれー！",
    body: "ワンタップで開ち、通知も届ちゃびーん",
    inAppBody: "Safariで開ち追加しみそーれー",
    install: "追加すん",
    howTo: "やり方",
    dismiss: "あとで",
  },

  install: {
    installedTitle: "アプリとして使とーん！",
    installedBody: "ホーム画面ぬアイコンからいつでも開きらりるさぁ。",
    justInstalledTitle: "ホーム画面んかい追加さびたん！",
    justInstalledBody: "くりからーホーム画面ぬアイコンからTokuly開ちみそーれー。",
    title: "Tokulyをホーム画面んかい追加しみそーれー！",
    perks: {
      fast: "アイコンワンタップですぐ開くん",
      push: "友達ぬ動き通知で届くん",
      calm: "接続弱くても落ち着ちゃ動くん",
    },
    install: "インストール",
    howTo: "追加ぬやり方見るん",
    hints: {
      menu: "ブラウザぬメニューから「アプリをインストール」またー「ホーム画面んかい追加」選びみそーれー。",
      macDock: "Safariぬメニューバーから ファイル → 「Dockに追加」選びみそーれー。",
      none: "くぬブラウザからーアプリインストールなやびらん。iPhoneなーらSafari、AndroidやPCなーらChrome試しみそーれー。",
    },
    installedToast: "ホーム画面んかい追加さびたん！ 🎉",
  },

  guide: {
    title: "Tokulyをホーム画面んかい追加するやり方",
    lead: "3ステップでTokulyアプリみたいんかい使いらりるさぁ！",
    inApp: {
      title: "まずSafariで開ちみそーれー",
      body: "くぬアプリ内からー追加なやびらん。メニューから「Safariで開く」選ぶが、リンクコピーしSafariんかい貼てぃくぃみそーれー。",
      copy: "リンクコピーすん",
      copied: "コピーさびたん！Safariんかい貼てぃくぃみそーれー",
      copyFailed: "コピーなやびらんたん… アドレス長押しでコピーしみそーれー",
    },
    steps: {
      share: {
        title: "共有ボタン押すん",
        safari: "Safariぬバーんかいあいびーん。見ららんだら「…」ぬ中確認しみそーれー。",
        browser: "アドレスバーぬ横んかいあいびーん。",
      },
      add: { title: "「ホーム画面に追加」選ぶん", body: "下んかいスクロールすれば見ちかやびーん。" },
      confirm: { title: "右上ぬ「追加」押すん", body: "くれでTokulyホーム画面んかい入やびーん！" },
    },
    art: {
      copy: "コピー",
      addToHome: "ホーム画面に追加",
      bookmark: "ブックマークを追加",
      cancel: "キャンセル",
      add: "追加",
    },
    done: "わかった！",
  },

  status: {
    title: "今ぬ状態",
    install: {
      label: "インストール",
      yes: "はい",
      no: "まだ",
      yesHint: "インストールさたるアプリ見とーん。",
      noHint: "ブラウザでTokuly見とーん。",
    },
    push: {
      label: "プッシュ通知",
      on: "オン",
      off: "オフ",
      blocked: "ブロック中",
      unsupported: "非対応",
      onHint: "Tokuly閉じとーてもくぬ端末んかい通知届ちゃびーん。",
      offHint: "オンんかいすれば友達ぬ知らせすぐ届ちゃびーん。",
      blockedHint: "ブラウザぬ設定でくぬサイトぬ通知ブロックさりとーん。",
      unsupportedHint: "くぬブラウザープッシュ通知対応しとーらん。",
      needsInstallHint:
        "iPhoneとiPadなーら、Tokulyホーム画面んかい追加しーば通知使いらりるさぁ。",
      open: "通知設定開くん",
    },
    offline: {
      label: "オフライン準備",
      ready: "準備OK",
      preparing: "準備中",
      unsupported: "非対応",
      readyHint:
        "接続切りても待機画面出てぃ、戻いーば自動で戻やびーん。",
      preparingHint: "もう少しで準備でぃきやびーん。",
      unsupportedHint: "接続なーら、くぬブラウザ独自ぬエラーページ出やびーん。",
    },
    version: {
      label: "バージョン",
      latest: "最新",
      update: "更新あり",
      latestHint: "最新ぬTokuly使とーん。",
      updateHint: "みーさるバージョンあいびーん。更新すればくぬ画面読み込み直さびーん。",
      check: "確認すん",
      apply: "更新すん",
      upToDate: "最新バージョンやいびーん！",
    },
  },

  storage: {
    title: "ストレージ",
    lead: "くぬ端末んかいTokulyぬどぅくまで保存しとーるか。",
    used: "使用中",
    of: "{{quota}}まで使いらりる中",
    meter: "使用中ぬストレージ",
    unknown: "くぬブラウザからー使用量わからんさぁ。",
    files: "速く開くたみんかい保存しとーるファイル：{{count}}件",
    clear: "オフラインデータ消すん",
    clearTitle: "オフラインデータ消さびーが？",
    clearBody:
      "速く開くたみんかい保存さたるファイル消してぃ容量空きらりるさぁ。アカウントとメッセージー残やびーん。次ぬ起動だけ少し時間かかるかもしらん。",
    clearConfirm: "消すん",
    cleared: "オフラインデータ消さびたん！",
    clearFailed: "うまくいかんたん… もう一度試しみそーれー",
  },

  update: {
    toast: "みーさるバージョンあいびーん！",
    reload: "更新すん",
    later: "あとで",
  },

  offline: {
    label: "オフラインやいびーん",
  },
} as const;