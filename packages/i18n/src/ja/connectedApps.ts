/** The applications that may use the account (設定 → 連携 → 連携アプリ), in both apps. */
export default {
  title: "連携アプリ",
  lead: "あなたのアカウントにアクセスできるアプリだよ。使っていないものは、解除しておくと安心！",
  empty: "連携しているアプリはないよ",
  emptyBody: "アプリに「Tokulyで連携」すると、ここに表示されるよ。",
  since: "連携した日",
  lastUsed: "最後のアクセス",
  what: "このアプリができること({{count}})",
  revoke: "連携を解除",
  revokeTitle: "「{{name}}」の連携を解除する？",
  revokeBody:
    "このアプリは、すぐにあなたのアカウントにアクセスできなくなるよ。外部への自動送信(Webhook)も止まるよ。",
  revoked: "連携を解除したよ",
  madeBy: "つくった人:",
  sensitive: "要注意",
  includesRead: "読み取りを含む",
  held: {
    title: "外部への自動送信(Webhook)",
    what: "送られること({{count}})",
    nothing: "いまはなにも送られないよ",
  },
  webhookStatus: { 1: "動作中", 2: "一時停止", 3: "自動停止" },
};
