/**
 * The team's decisions about somebody (a removal, a warning, a suspension) and the appeal against
 * them: polite, like the notices that announce them (`backend/crates/admin/src/notices.rs`).
 */
export default {
  title: "運営からの判断",
  lead: "投稿の削除、警告、停止など、あなたについての運営の判断です。",
  empty: "運営からの判断はありません",
  emptyBody: "投稿の削除や警告などがあると、ここに理由が表示されます。",
  toList: "判断の一覧を見る",
  kinds: {
    REMOVE_CONTENT: "投稿を削除しました",
    WARN: "警告しました",
    SUSPEND: "アカウントを停止しました",
    BAN: "アカウントを無期限で停止しました",
    HOLD: "画像・動画を確認のため非表示にしています",
    MARK_ADULTS_ONLY: "投稿を大人向けにしました",
    OTHER: "あなたのアカウントについての判断",
  },
  facts: {
    subject: "対象",
    reason: "理由",
    decidedAt: "日時",
    until: "停止が終わる日時",
  },
  held: "自動チェックで、確認が必要と判断されました。運営が確認するまで、ほかの人には表示されません。",
  rules: "コミュニティルールを読む",
  /** One line about where the decision stands. */
  states: {
    appealable: "異議を申し立てられます",
    sent: "異議を受け付けました",
    inReview: "異議を確認しています",
    upheld: "判断は変わりませんでした",
    reversed: "判断を取り消しました",
    changed: "判断を変更しました",
    released: "確認が終わり、表示できるようになりました",
    undone: "この判断は取り消されています",
    tooLate: "異議を申し立てる期限が過ぎました",
    final: "この判断には異議を申し立てられません",
  },
  appeal: {
    title: "異議の申し立て",
    lead: "この判断に納得できない場合は、{{time}} までに1回、異議を申し立てられます。運営の担当者がもう一度確認します。",
    field: "もう一度確認してほしい理由",
    hint: "{{max}}文字まで。送ったあとは変更できません。",
    submit: "異議を申し立てる",
    sent: "異議を受け付けました",
    waiting: "回答が出たら通知でお知らせします。",
    waitingByMail: "回答が出たらメールでお知らせします。この画面でも確認できます。",
    yours: "あなたの申し立て",
    sentAt: "{{time}} に送信",
    answer: "運営からの回答",
    answeredAt: "{{time}} に回答",
    changedToWarning: "代わりに、警告としました。",
    changedToSuspension: "代わりに、{{time}} までの停止としました。",
    content: {
      shownAgain: "削除した内容はもとに戻ります。",
      waitsForQuestion:
        "この内容のもとになった質問・回答も、いまは削除されています。それがもとに戻ったときに、この内容ももとに戻ります。",
      waitsForPost:
        "この内容のもとになった投稿・コメントも、いまは削除されています。それがもとに戻ったときに、この内容ももとに戻ります。",
      waitsForDecision:
        "同じ内容を削除した別の判断が残っています。それも取り消されたときに、もとに戻ります。",
      never: "申し訳ありませんが、削除した内容をもとに戻すことはできません。",
    },
  },
  suspended: {
    title: "アカウントは停止されています",
    lead: "停止中はTokulyを利用できません。理由の確認、異議の申し立て、アカウントの削除はここでできます。",
    none: "この停止について、ここに表示できる記録はありません。",
    others: "ほかの判断",
    back: "ログインにもどる",
  },
  /** The deletion of a suspended account: as `settings:data.deletion`, in this voice. */
  deletion: {
    title: "アカウントの削除",
    lead: "停止中でも、アカウントとすべてのデータを削除できます。30日間は取り消せます。",
    start: "アカウントを削除する",
    scheduled: "{{date}} に削除されます",
    scheduledBody: "あと{{count}}日です。それまでに取り消せば、何も削除されません。",
    cancel: "削除を取り消す",
    dialogTitle: "アカウントを削除しますか？",
    dialogLead: "削除の前に、次のことを確認してください。",
    points: {
      grace:
        "30日後に完全に削除されます。それまでは、もう一度ログインの操作をすると、この画面から取り消せます",
      everything:
        "プロフィール、ともだち、メッセージ、投稿、コイン、異議の申し立てがすべて削除されます。置いたドロップの中で、まだだれも見つけていないコインも削除されます",
      handle: "削除されたあと、もとに戻すことはできません",
      elsewhere:
        "ほかのサーバーとつながっていた場合は、そこにも削除を知らせます。知らせ終わるまで、2日ほどかかることがあります",
    },
    reason: "よろしければ理由をお聞かせください（任意）",
    reasonPlaceholder: "Tokulyの改善のために使います",
    typeHandle: "確認のため、ハンドル「{{handle}}」を入力してください",
    keep: "やめる",
    confirm: "削除を予約する",
  },
  /** What the server refuses with, in this voice. */
  errors: {
    APPEAL_TOKEN_INVALID: "時間が経ったため、もう一度ログインの操作をしてください",
    APPEAL_TEXT_INVALID: "理由を1〜2000文字で入力してください",
    APPEAL_ALREADY_SENT: "この判断には、すでに異議を申し立てています",
    APPEAL_TOO_LATE: "異議を申し立てる期限が過ぎました",
    DECISION_FINAL: "この判断には異議を申し立てられません",
    DECISION_NOT_FOUND: "この判断は見つかりませんでした",
    RATE_LIMITED: "操作の回数が多すぎます。時間をおいてもう一度お試しください",
    INVALID_CREDENTIALS: "パスワードが違います",
  },
};
