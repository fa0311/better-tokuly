/** Who sees a thing: the one field that asks it, on every screen (`AudienceField`). */
export default {
  title: "見られる人",
  /** Where a page asks it of several things. */
  titleOf: "{{what}}を見られる人",
  who: {
    public: { label: "みんな", hint: "だれでも見られるよ" },
    noFeed: {
      label: "フィードに出さない",
      hint: "だれでも見られるけど、フィードやおすすめには出ないよ",
    },
    unlisted: { label: "リンク限定", hint: "リンクを知っている人だけが見られるよ" },
    followers: { label: "フォロワー", hint: "フォロワーとともだちが見られるよ" },
    friendsOfFriends: { label: "ともだちのともだち", hint: "ともだちと、そのともだちが見られるよ" },
    friends: { label: "ともだち", hint: "ともだちみんなが見られるよ" },
    bestFriends: { label: "親友", hint: "親友だけが見られるよ" },
    closeFriends: {
      label: "親しいともだち",
      hint: "ともだちの画面の「親しいともだち」リストの人だけが見られるよ",
    },
    circle: {
      label: "リスト",
      hint: "えらんだリストの人だけが見られるよ。リストの名前は相手に見えないよ",
    },
    group: { label: "グループチャット", hint: "えらんだグループチャットのメンバーが見られるよ" },
    invited: { label: "招待した人", hint: "招待した人だけが見られるよ" },
    chosen: {
      label: "えらんだともだち",
      hint: "えらんだともだちだけが見られるよ",
    },
    asker: { label: "質問した人", hint: "あなたと、質問した人だけが見られるよ" },
    private: { label: "じぶんだけ", hint: "あなただけが見られるよ" },
  },
  list: {
    pick: "どのリスト？",
    none: "リストがまだないよ。ともだちの画面で作れるよ！",
    missing: "えらんでいたリストはもうないよ。えらびなおしてね",
  },
  people: { pick: "ともだちをえらぶ", count: "えらんだ{{count}}人" },
  locked: "鍵アカだから、「みんな」や「リンク限定」でも、見られるのはフォロワーとともだちだけだよ",
};
