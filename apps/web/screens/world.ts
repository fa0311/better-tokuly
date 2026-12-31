import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { join as pathJoin } from "node:path";
import type { APIRequestContext } from "@playwright/test";
import { expect } from "@playwright/test";
import type { Person, World } from "../../../tools/screens/world";
import { askPayment, consentTo, shopApplication } from "../e2e/app-payments";
import { grantCoins } from "../e2e/coins";
import {
  createCommunity,
  createThread,
  firstChannelId,
  inviteCode,
  join,
} from "../e2e/communities";
import { activity, question, startFediverse } from "../e2e/fediverse";
import { linkedSite } from "../e2e/links";
import { promptReached } from "../e2e/moment-prompt";
import { postMoment, postVlog } from "../e2e/moments";
import { discPicture, type Rgb, uploadPicture } from "../e2e/pictures";
import { ALL_WEEKDAYS, createSubject, createTerm, tokyoDate } from "../e2e/school";
import { draftPack, publishedPack } from "../e2e/stamp-packs";
import {
  type Account,
  adminAccount,
  befriend,
  createAccount,
  createHangout,
  mailedVerificationToken,
  PASSWORD,
  RpcError,
  refreshAccount,
  rpc,
  shareLocation,
} from "../e2e/support";
import { makeShort, makeTestVideo, makeVideo, makeVideoChannel } from "../e2e/videos";

/** Shibuya crossing, where the browsers' geolocation puts the device. */
const HOME = { lat: 35.6595, lng: 139.7005 };

/**
 * The world a worker of Playwright opens its screens in. A page follows what happens in its world, so
 * where it matters that nothing moves (`--still`) each worker has one: what another makes again for its
 * screen (`renewals`) would be a new message in a list that is being watched. The first one's is the
 * run's: the pictures of the web and the app are all of it.
 */
export const worldFile = (dir: string, worker = 0) =>
  pathJoin(dir, worker ? `world-${worker}.json` : "world.json");

const person = (account: Account): Person => ({
  userId: account.userId,
  handle: account.handle,
  displayName: account.displayName,
  accessToken: account.accessToken,
});

const offset = (from: { lat: number; lng: number }, east: number, north = 0) => ({
  lat: from.lat + north / 111_320,
  lng: from.lng + east / (111_320 * Math.cos((from.lat * Math.PI) / 180)),
});

const iso = (ms: number) => new Date(ms).toISOString();
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** A picture to post: a disc of one of a few colours. */
const COLOURS: Rgb[] = [
  [255, 92, 157],
  [77, 157, 255],
  [255, 196, 64],
  [96, 200, 120],
  [180, 110, 240],
];

export async function seedWorld(request: APIRequestContext): Promise<World> {
  const gaps: World["gaps"] = [];
  /** Runs one step; a failure is written down and the world goes on without it. */
  async function step<T>(name: string, fallback: T, run: () => Promise<T>): Promise<T> {
    try {
      return await run();
    } catch (error) {
      const text = error instanceof Error ? error.message : String(error);
      gaps.push({ step: name, error: text.split("\n")[0]?.slice(0, 400) ?? text });
      console.error(`world: ${name} failed: ${text.split("\n")[0]}`);
      return fallback;
    }
  }
  const picture = (as: Account, index: number, purpose: string, size = 256) =>
    uploadPicture(
      request,
      as,
      discPicture(`p${index}.png`, COLOURS[index % COLOURS.length], size),
      purpose,
    );

  // ── People ─────────────────────────────────────────────────────────────
  /** A fresh account with a Japanese display name (the handle is made from the romaji). */
  const named = async (romaji: string, name: string) => {
    const account = await createAccount(request, romaji);
    await rpc(
      request,
      "tokuly.identity.v1.AccountService/UpdateProfile",
      { displayName: name },
      account,
    );
    return { ...account, displayName: name };
  };
  const me = await named("sakura", "さくら");
  const friends = await Promise.all(
    [
      ["aoi", "あおい"],
      ["ren", "れん"],
      ["hina", "ひな"],
      ["kai", "かい"],
      ["yui", "ゆい"],
    ].map(([romaji, name]) => named(romaji ?? "", name ?? "")),
  );
  const [aoi, ren, hina, kai, yui] = friends as [Account, Account, Account, Account, Account];
  const admin = await adminAccount(request);
  for (const friend of friends) await befriend(request, me, friend);
  // Friends of each other too, so mutuals, known followers and polls among friends have rows.
  for (let a = 0; a < friends.length; a++)
    for (let b = a + 1; b < friends.length; b++)
      await befriend(request, friends[a] as Account, friends[b] as Account);
  const stranger = await named("minato", "みなと");
  // A friend request waiting for me, and someone who follows me.
  await step("a friend request", undefined, () =>
    rpc(
      request,
      "tokuly.social.v1.FriendService/SendFriendRequest",
      { userId: me.userId },
      stranger,
    ),
  );

  await step("profiles", undefined, async () => {
    const [avatar, banner] = await Promise.all([
      picture(me, 0, "ASSET_PURPOSE_AVATAR"),
      picture(me, 1, "ASSET_PURPOSE_BANNER"),
    ]);
    await rpc(
      request,
      "tokuly.identity.v1.AccountService/UpdateProfile",
      {
        bio: "渋谷の高校2年生。カフェめぐりと写真が好き📷",
        avatarAssetId: avatar,
        bannerAssetId: banner,
        timeZone: "Asia/Tokyo",
        schoolName: "とくり高校",
      },
      me,
    );
    for (const [index, friend] of friends.entries()) {
      const icon = await picture(friend, index + 2, "ASSET_PURPOSE_AVATAR");
      await rpc(
        request,
        "tokuly.identity.v1.AccountService/UpdateProfile",
        { bio: `${friend.displayName}です。よろしくね！`, avatarAssetId: icon },
        friend,
      );
    }
  });
  await step("follows", undefined, async () => {
    for (const follower of [aoi, ren, stranger])
      await rpc(request, "tokuly.social.v1.FollowService/Follow", { userId: me.userId }, follower);
    for (const followed of [hina, kai])
      await rpc(request, "tokuly.social.v1.FollowService/Follow", { userId: followed.userId }, me);
    // People the main person follows who follow the friend too: the friend's known followers.
    for (const follower of [hina, kai])
      await rpc(request, "tokuly.social.v1.FollowService/Follow", { userId: aoi.userId }, follower);
  });
  const friendInviteCode = await step("friend invite", "", async () => {
    const { invite } = await rpc<{ invite: { code: string } }>(
      request,
      "tokuly.social.v1.FriendService/GetMyInvite",
      {},
      me,
    );
    return invite.code;
  });

  // ── Map, places, history ───────────────────────────────────────────────
  const historyDate = tokyoDate(0);
  await step("a day of history", undefined, async () => {
    // Before where you are now: a position older than the last one adds nothing to the distance
    // travelled. Twenty-eight minutes: at home, a walk east, a stay at the café.
    const start = Date.now() - 40 * 60_000;
    const samples = [];
    const still = (at: { lat: number; lng: number }, t: number) => ({
      position: at,
      accuracyMeters: 10,
      speedMps: 0,
      activity: "ACTIVITY_STILL",
      recordedAt: iso(t),
    });
    for (let i = 0; i <= 16; i++) samples.push(still(HOME, start + i * 30_000));
    const walk = start + 8 * 60_000;
    for (let i = 1; i <= 60; i++)
      samples.push({
        position: offset(HOME, i * 14),
        accuracyMeters: 10,
        speedMps: 1.4,
        activity: "ACTIVITY_WALKING",
        recordedAt: iso(walk + i * 10_000),
      });
    const cafe = offset(HOME, 840);
    for (let i = 1; i <= 16; i++) samples.push(still(cafe, walk + 10 * 60_000 + i * 30_000));
    for (let i = 1; i <= 9; i++)
      samples.push({
        position: offset(cafe, i * 14),
        accuracyMeters: 10,
        speedMps: 1.4,
        activity: "ACTIVITY_WALKING",
        recordedAt: iso(walk + 18 * 60_000 + i * 10_000),
      });
    await rpc(request, "tokuly.geo.v1.LocationService/ReportLocations", { samples }, me);
    await rpc(
      request,
      "tokuly.geo.v1.HistoryService/SetDayMemo",
      {
        date: historyDate,
        text: "あおいとカフェで期末の勉強",
        photoAssetIds: [await picture(me, 3, "ASSET_PURPOSE_DAY_MEMO")],
      },
      me,
    );
  });
  await step("locations", undefined, async () => {
    for (const [index, who] of [me, ...friends].entries()) {
      const at = offset(HOME, (index - 2) * 180, (index % 3) * 120);
      const samples = [0, 1, 2].map((minute) => ({
        position: at,
        accuracyMeters: 10,
        activity: "ACTIVITY_STILL",
        batteryPercent: 80 - index * 7,
        recordedAt: iso(Date.now() - (3 - minute) * 60_000),
      }));
      await rpc(request, "tokuly.geo.v1.LocationService/ReportLocations", { samples }, who);
      // The friends stand on the map; you have yet to choose, which is how everybody starts.
      if (who !== me) await shareLocation(request, who);
    }
  });
  const place = await step("places", "", async () => {
    const created = [];
    for (const [index, [name, emoji, label]] of [
      ["いえ", "🏠", "PLACE_LABEL_HOME"],
      ["とくり高校", "🏫", "PLACE_LABEL_SCHOOL"],
      ["いつものカフェ", "☕", "PLACE_LABEL_CUSTOM"],
    ].entries()) {
      const { place } = await rpc<{ place: { id: string } }>(
        request,
        "tokuly.geo.v1.PlaceService/CreatePlace",
        {
          name,
          emoji,
          label,
          center: offset(HOME, index * 400, index * 150),
          radiusMeters: 80,
          visibility: "VISIBILITY_FRIENDS",
        },
        me,
      );
      created.push(place.id);
    }
    await rpc(
      request,
      "tokuly.geo.v1.PlaceService/CheckIn",
      { placeId: created[2], message: "新作のラテ！", withUserIds: [aoi.userId] },
      me,
    ).catch(() => {});
    return created[2] ?? "";
  });
  const liveShareToken = await step("live share", "", async () => {
    const { share } = await rpc<{ share: { token?: string; url?: string } }>(
      request,
      "tokuly.geo.v1.LocationService/CreateLiveShare",
      { durationSeconds: 3600, label: "帰り道" },
      me,
    );
    return share.token ?? share.url?.split("/").pop() ?? "";
  });

  /** The page a found card shows. */
  const article = async () => {
    const { profile } = await rpc<{ profile: { user: { avatar: { url: string } } } }>(
      request,
      "tokuly.identity.v1.ProfileService/GetProfile",
      { userId: aoi.userId },
      me,
    );
    return {
      title: "駅前に新しいカフェがオープン",
      description: "ラテアートの体験もできるお店を取材しました。",
      // One of this server's own: the only picture that is there without the internet.
      imageUrl: profile.user.avatar.url,
    };
  };
  /** The address of a page the server knows already. */
  const known = async () => {
    const site = linkedSite(`news-${crypto.randomUUID().slice(-8)}`);
    site.answers(await article());
    return site.url;
  };

  /** Texts with a link, one in each state of its card: not looked at yet, nothing found, found; and a player. */
  const linked = async (
    table: "chat_messages" | "notes",
    send: (text: string) => Promise<string>,
  ) => {
    const nothing = linkedSite("www.nothing-here");
    await send(`ここ見て ${nothing.url}`);
    await send("おすすめの動画 https://youtu.be/jNQXAC9IVRw");
    const found = linkedSite("news");
    const id = await send(`これ気になる ${found.url}`);
    await found.notAsked(table, id);
    found.answers(await article());
    found.look(table, id);
    const waiting = linkedSite("slow");
    await waiting.notAsked(table, await send(`あとで読む ${waiting.url}`));
  };

  await step("a bio with a link", undefined, async () =>
    rpc(
      request,
      "tokuly.identity.v1.AccountService/UpdateProfile",
      { bio: `カフェの記事を書きました ${await known()} よんでね` },
      yui,
    ),
  );
  await step("a long bio with a link", undefined, async () =>
    rpc(
      request,
      "tokuly.identity.v1.AccountService/UpdateProfileExtras",
      { longBio: `カフェと写真が好き。取材した記事はここから読めるよ ${await known()}` },
      yui,
    ),
  );

  // ── Chat ───────────────────────────────────────────────────────────────
  const noChat = { direct: "", group: "", links: "", groupInvite: { id: "", code: "" } };
  const chat = await step("chat", noChat, async () => {
    const send = (conversationId: string, from: Account, text: string) =>
      rpc(
        request,
        "tokuly.chat.v1.MessageService/SendMessage",
        { conversationId, clientId: crypto.randomUUID(), text },
        from,
      );
    const directs: string[] = [];
    for (const friend of friends) {
      const { conversation } = await rpc<{ conversation: { id: string } }>(
        request,
        "tokuly.chat.v1.ConversationService/OpenDirect",
        { userId: friend.userId },
        me,
      );
      directs.push(conversation.id);
      await send(conversation.id, friend, `${me.displayName}、今日ひま？`);
    }
    const direct = directs[0] ?? "";
    const lines: [Account, string][] = [
      [aoi, "おはよ〜！"],
      [me, "おはよう☀️ 今日の放課後カフェ行かない？"],
      [aoi, "いいね！新作のラテ気になってた"],
      [me, "じゃあ16時に駅前で！"],
      [aoi, "りょ！"],
      [me, "あ、数学のノート持っていくね"],
      [aoi, "神すぎる🙏"],
    ];
    for (const [from, text] of lines) await send(direct, from, text);
    await rpc(
      request,
      "tokuly.chat.v1.MessageService/SendMessage",
      {
        conversationId: direct,
        clientId: crypto.randomUUID(),
        attachmentAssetIds: [await picture(aoi, 4, "ASSET_PURPOSE_CHAT_IMAGE", 320)],
      },
      aoi,
    );
    const { conversation: group } = await rpc<{ conversation: { id: string } }>(
      request,
      "tokuly.chat.v1.ConversationService/CreateGroup",
      { name: "2年B組なかよし", memberIds: friends.map((friend) => friend.userId) },
      me,
    );
    for (const [from, text] of [
      [ren, "明日の体育、雨だったら体育館らしい"],
      [hina, "やった〜"],
      [kai, "バスケしたい🏀"],
      [me, "みんなで写真撮ろうよ"],
      [yui, "賛成！"],
    ] as [Account, string][])
      await send(group.id, from, text);
    const { invite: groupInvite } = await rpc<{ invite: { id: string; code: string } }>(
      request,
      "tokuly.chat.v1.GroupInviteService/CreateGroupInvite",
      { conversationId: group.id },
      me,
    );
    const { conversation: links } = await rpc<{ conversation: { id: string } }>(
      request,
      "tokuly.chat.v1.ConversationService/CreateGroup",
      { name: "リンク置き場", memberIds: [aoi.userId, ren.userId] },
      me,
    );
    await linked(
      "chat_messages",
      async (text) =>
        (
          await rpc<{ message: { id: string } }>(
            request,
            "tokuly.chat.v1.MessageService/SendMessage",
            { conversationId: links.id, clientId: crypto.randomUUID(), text },
            aoi,
          )
        ).message.id,
    );
    return { direct, group: group.id, links: links.id, groupInvite };
  });
  const circle = await step("circle", "", async () => {
    const { circle } = await rpc<{ circle: { id: string } }>(
      request,
      "tokuly.social.v1.CircleService/CreateCircle",
      { name: "親友", emoji: "💖", color: "CIRCLE_COLOR_PINK" },
      me,
    );
    await rpc(
      request,
      "tokuly.social.v1.CircleService/AddCircleMembers",
      { circleId: circle.id, userIds: [aoi.userId, ren.userId, hina.userId] },
      me,
    );
    return circle.id;
  });

  // ── Notes ──────────────────────────────────────────────────────────────
  const NOTES = "tokuly.notes.v1";
  const tag = `放課後${Date.now().toString(36).slice(-4)}`;
  const linksTag = `リンク${Date.now().toString(36).slice(-4)}`;
  const notes = await step(
    "notes",
    { withPictures: "", list: "", antenna: "", channel: "", collection: "", tag, linksTag },
    async () => {
      for (const who of [me, ...friends]) {
        const rules = await rpc<{ version: number }>(
          request,
          `${NOTES}.NoteService/GetNoteRules`,
          {},
          who,
        );
        await rpc(
          request,
          `${NOTES}.NoteService/AgreeToNoteRules`,
          { version: rules.version },
          who,
        );
      }
      const post = async (as: Account, body: Record<string, unknown>) =>
        (
          await rpc<{ note: { id: string } }>(
            request,
            `${NOTES}.NoteService/CreateNote`,
            { visibility: "VISIBILITY_PUBLIC", ...body },
            as,
          )
        ).note.id;
      const pictures = await Promise.all(
        [0, 1, 2].map((index) => picture(me, index, "ASSET_PURPOSE_NOTE_IMAGE", 480)),
      );
      const withPictures = await post(me, {
        text: `放課後に寄ったカフェ、ラテアートがかわいすぎた☕ #${tag}`,
        assetIds: pictures,
      });
      const texts: [Account, string][] = [
        [aoi, `テスト終わった〜！ #${tag}`],
        [ren, "部活のあとのラーメンは正義🍜"],
        [hina, "新しいイヤホン買った🎧 音がいい"],
        [kai, "明日から修学旅行！"],
        [yui, `今日の空きれいだった #${tag}`],
        [me, "数学の課題、みんな終わった？"],
        [aoi, "駅前のクレープ屋さん、新メニュー出てた🍓"],
      ];
      const ids = [];
      for (const [as, text] of texts) ids.push(await post(as, { text }));
      await post(aoi, { text: "いいね！今度いっしょに行こ", replyToId: withPictures });
      await post(ren, { text: "どの味にする？", replyToId: withPictures });
      await post(me, {
        text: "週末どこ行く？",
        poll: { choices: ["映画", "カラオケ", "ショッピング"], expiresInSeconds: 86_400 },
      }).catch(() => "");
      for (const friend of [aoi, ren, hina])
        await rpc(
          request,
          "tokuly.engagement.v1.ReactionService/SetReaction",
          { subject: { type: "SUBJECT_TYPE_NOTE", id: withPictures }, emoji: "❤️" },
          friend,
        ).catch(() => {});
      await rpc(
        request,
        `${NOTES}.NoteDraftService/SaveDraft`,
        { content: { text: "まだ途中の下書き…", visibility: "VISIBILITY_PUBLIC" } },
        me,
      );
      const { list } = await rpc<{ list: { id: string } }>(
        request,
        `${NOTES}.NoteListService/CreateList`,
        { name: "クラスのみんな", description: "2年B組", public: false },
        me,
      );
      await rpc(
        request,
        `${NOTES}.NoteListService/AddListMembers`,
        { listId: list.id, userIds: friends.map((friend) => friend.userId) },
        me,
      );
      const { antenna } = await rpc<{ antenna: { id: string } }>(
        request,
        `${NOTES}.AntennaService/CreateAntenna`,
        {
          antenna: {
            name: "カフェ情報",
            keywords: [{ words: ["カフェ"] }, { words: ["ラテ"] }],
            source: "ANTENNA_SOURCE_EVERYONE",
          },
        },
        me,
      );
      const { channel } = await rpc<{ channel: { id: string } }>(
        request,
        `${NOTES}.NoteChannelService/CreateChannel`,
        {
          handle: `cafe_${Date.now().toString(36)}`,
          name: "放課後カフェ部",
          description: "おすすめのカフェを教えあうチャンネル",
        },
        me,
      );
      for (const [as, text] of [
        [me, "原宿の新しいお店よかった！"],
        [aoi, "表参道のパンケーキもおすすめ🥞"],
        [ren, "渋谷の地下のカフェ、静かで勉強向き"],
      ] as [Account, string][])
        await post(as, { text, channelId: channel.id });
      const BOOKMARKS = "tokuly.engagement.v1.BookmarkService";
      const { collection } = await rpc<{ collection: { id: string } }>(
        request,
        `${BOOKMARKS}/CreateCollection`,
        { name: "あとで行く", description: "気になるお店", public: true },
        me,
      );
      for (const [noteId, collectionId] of [
        ...[withPictures, ...ids.slice(0, 3)].map((id) => [id, collection.id]),
        [ids[6], ""],
      ])
        await rpc(
          request,
          `${BOOKMARKS}/AddBookmark`,
          { subject: { type: "SUBJECT_TYPE_NOTE", id: noteId }, collectionId },
          me,
        );
      await linked("notes", (text) => post(aoi, { text: `${text} #${linksTag}` }));
      return {
        withPictures,
        list: list.id,
        antenna: antenna.id,
        channel: channel.id,
        collection: collection.id,
        tag,
        linksTag,
      };
    },
  );

  // ── Stories and moments ────────────────────────────────────────────────
  const noStories = { friend: "", thing: "", thingUrl: "", gone: "", mine: "", highlight: "" };
  const stories = await step("stories", noStories, async () => {
    const story = async (as: Account, title: string, captions: string[], first: number) => {
      const items = [];
      for (const [index, caption] of captions.entries())
        items.push({
          assetId: await picture(as, first + index, "ASSET_PURPOSE_STORY", 540),
          caption,
        });
      return (
        await rpc<{ story: { id: string } }>(
          request,
          `${NOTES}.StoryService/CreateStory`,
          { title, items, onMap: true },
          as,
        )
      ).story.id;
    };
    /** A story of `aoi` with the card of a note they wrote, and the note. */
    const thingStory = async (text: string, caption: string) => {
      const { note } = await rpc<{ note: { id: string } }>(
        request,
        `${NOTES}.NoteService/CreateNote`,
        { text, visibility: "VISIBILITY_PUBLIC" },
        aoi,
      );
      const { url } = await rpc<{ url: string }>(
        request,
        "tokuly.engagement.v1.EngagementService/RecordShare",
        {
          subject: { type: "SUBJECT_TYPE_NOTE", id: note.id },
          target: "SHARE_TARGET_STORY",
        },
        aoi,
      );
      const { story } = await rpc<{ story: { id: string } }>(
        request,
        `${NOTES}.StoryService/CreateStory`,
        { items: [{ thingUrl: url, caption }] },
        aoi,
      );
      return { story: story.id, note: note.id, url };
    };
    const thing = await thingStory("駅前のカフェ、新作のラテがすごくおいしかった☕", "これみて！");
    const gone = await thingStory("すぐ消すノート", "消えちゃった");
    await rpc(request, `${NOTES}.NoteService/DeleteNote`, { noteId: gone.note }, aoi);
    const friendStory = await story(aoi, "放課後", ["カフェなう☕", "ラテアート！"], 0);
    await story(ren, "部活", ["練習おわり"], 2);
    const mine = await story(me, "週末", ["海に来た🌊", "夕焼け"], 3);
    const highlight = await rpc<{ highlight?: { id: string } }>(
      request,
      `${NOTES}.StoryService/CreateHighlight`,
      { title: "夏の思い出", storyIds: [mine] },
      me,
    ).catch(() => ({ highlight: undefined }));
    return {
      friend: friendStory,
      thing: thing.story,
      thingUrl: thing.url,
      gone: gone.story,
      mine,
      highlight: highlight.highlight?.id ?? "",
    };
  });
  const moment = await step("moments", "", async () => {
    promptReached([me, ...friends]);
    const mine = await postMoment(request, me, { caption: "放課後の空" });
    for (const [index, friend] of [aoi, ren, hina].entries())
      await postMoment(request, friend, {
        color: COLOURS[index + 1],
        caption: ["いま部活中", "電車なう", "おやつタイム"][index] ?? "",
      });
    return mine;
  });

  // ── Communities ────────────────────────────────────────────────────────
  const community = await step(
    "community",
    { handle: "", inviteCode: "", thread: "", plan: "", linkThread: "", linkPlan: "" },
    async () => {
      const created = await createCommunity(request, me);
      await rpc(
        request,
        "tokuly.community.v1.CommunityService/UpdateCommunity",
        {
          communityId: created.id,
          name: "とくり高校 写真部",
          description: `写真を撮るのが好きな人の集まり。週末は撮影会をしています📷 ${await known()}`,
        },
        me,
      ).catch(() => {});
      for (const friend of friends) await join(request, created, me, friend);
      // Shown on the profile of the main person and of the friend whose page is a screen.
      for (const person of [me, aoi])
        await rpc(
          request,
          "tokuly.community.v1.CommunityService/UpdateMembership",
          { communityId: created.id, showOnProfile: true },
          person,
        );
      const channelId = await firstChannelId(request, created, me);
      const thread = await createThread(
        request,
        channelId,
        me,
        "今週末の撮影会どこにする？",
        "候補：代々木公園、お台場、横浜。意見ください！",
      );
      for (const [as, body] of [
        [aoi, "代々木公園がいいな🌳"],
        [ren, "お台場の夕日も撮りたい"],
        [hina, "横浜の夜景もよさそう"],
      ] as [Account, string][])
        await rpc(
          request,
          "tokuly.community.v1.CommunityBoardService/CreateReply",
          { threadId: thread.id, body },
          as,
        );
      for (const title of ["カメラのおすすめ教えて", "文化祭の展示について", "部費のお知らせ"])
        await createThread(request, channelId, kai, title, "よろしくお願いします");
      const { plan } = await rpc<{ plan: { id: string } }>(
        request,
        "tokuly.plans.v1.PlanService/CreatePlan",
        {
          communityId: created.id,
          title: "代々木公園 撮影会",
          description: "カメラがなくてもスマホでOK！",
          time: { startAt: iso(Date.now() + 3 * DAY), endAt: iso(Date.now() + 3 * DAY + 3 * HOUR) },
          place: { name: "代々木公園", location: offset(HOME, -600, 1500) },
        },
        me,
      );
      const linkThread = await createThread(
        request,
        channelId,
        aoi,
        "撮影会のあとに行くお店",
        `ここはどう？ ${await known()}`,
      );
      for (const body of [
        `いいね！こっちも気になる ${await known()}`,
        `地図はこれ ${linkedSite("www.nothing-here").url}`,
      ])
        await rpc(
          request,
          "tokuly.community.v1.CommunityBoardService/CreateReply",
          { threadId: linkThread.id, body },
          ren,
        );
      const { plan: linkPlan } = await rpc<{ plan: { id: string } }>(
        request,
        "tokuly.plans.v1.PlanService/CreatePlan",
        {
          communityId: created.id,
          title: "カフェめぐり",
          description: `このお店に行きます ${await known()}`,
          time: { startAt: iso(Date.now() + 5 * DAY) },
          place: { name: "駅前のカフェ", location: offset(HOME, 400, 200) },
        },
        me,
      );
      return {
        linkThread: linkThread.shortId || linkThread.id,
        linkPlan: linkPlan.id,
        handle: created.handle,
        inviteCode: await inviteCode(request, created, me),
        thread: thread.shortId || thread.id,
        plan: plan.id,
      };
    },
  );

  // ── Plans ──────────────────────────────────────────────────────────────
  const PLANS = "tokuly.plans.v1";
  const plans = await step(
    "plans",
    { plan: "", linkPlan: "", poll: "", countdown: "", anniversary: "" },
    async () => {
      const { plan } = await rpc<{ plan: { id: string } }>(
        request,
        `${PLANS}.PlanService/CreatePlan`,
        {
          title: "放課後カフェ",
          emoji: "☕",
          description: "新作ラテを飲みに行こう",
          time: { startAt: iso(Date.now() + DAY), endAt: iso(Date.now() + DAY + 2 * HOUR) },
          place: { name: "いつものカフェ", location: offset(HOME, 840) },
          inviteeIds: [aoi.userId, ren.userId, hina.userId],
        },
        me,
      );
      const { plan: linkPlan } = await rpc<{ plan: { id: string } }>(
        request,
        `${PLANS}.PlanService/CreatePlan`,
        {
          title: "カラオケ",
          emoji: "🎤",
          description: `クーポンあるよ ${await known()}`,
          time: { startAt: iso(Date.now() + 4 * DAY), endAt: iso(Date.now() + 4 * DAY + 3 * HOUR) },
          inviteeIds: [kai.userId, yui.userId],
        },
        me,
      );
      await rpc(
        request,
        "tokuly.engagement.v1.CommentService/CreateComment",
        {
          subject: { type: "SUBJECT_TYPE_PLAN", id: linkPlan.id },
          text: `曲のリストつくった ${await known()}`,
        },
        kai,
      );
      await rpc(
        request,
        `${PLANS}.PlanService/CreatePlan`,
        {
          title: "映画の日",
          emoji: "🎬",
          time: { startDate: tokyoDate(9), endDate: tokyoDate(9) },
          inviteeIds: [me.userId],
        },
        aoi,
      ).catch(() => {});
      const { poll } = await rpc<{ poll: { id: string } }>(
        request,
        `${PLANS}.PollService/CreatePoll`,
        {
          title: "打ち上げの日",
          description: `テストおわりにみんなで。お店の候補 ${await known()}`,
          slots: [tokyoDate(6), tokyoDate(7), tokyoDate(8)].map((date) => ({ date })),
          inviteeIds: friends.map((friend) => friend.userId),
          timeZone: "Asia/Tokyo",
        },
        me,
      );
      const { countdown } = await rpc<{ countdown: { id: string } }>(
        request,
        `${PLANS}.AnniversaryService/CreateCountdown`,
        {
          title: "文化祭",
          emoji: "🎪",
          date: tokyoDate(30),
          sharing: "COUNTDOWN_SHARING_PROFILE",
        },
        me,
      );
      const { anniversary } = await rpc<{ anniversary: { id: string } }>(
        request,
        `${PLANS}.AnniversaryService/StartFriendshipCounter`,
        { userId: aoi.userId, startDate: tokyoDate(-400) },
        me,
      );
      await rpc(
        request,
        `${PLANS}.FreeService/SetFreeStatus`,
        { window: "FREE_WINDOW_TODAY", note: "放課後ひま！", audience: "FREE_AUDIENCE_FRIENDS" },
        aoi,
      ).catch(() => {});
      return {
        plan: plan.id,
        linkPlan: linkPlan.id,
        poll: poll.id,
        countdown: countdown.id,
        anniversary: anniversary.id,
      };
    },
  );

  // ── Videos, live, shorts ───────────────────────────────────────────────
  const videoFile = makeTestVideo("screens-video", {
    width: 640,
    height: 360,
    seconds: 12,
  });
  const shortFile = makeTestVideo("screens-short", {
    width: 360,
    height: 640,
    seconds: 6,
  });
  const video = await step(
    "videos",
    {
      channel: "",
      channelHandle: "",
      video: "",
      videoShortId: "",
      playlist: "",
      partyCode: "",
    },
    async () => {
      const channel = await makeVideoChannel(request, me, "さくらの放課後ちゃんねる", "sakura");
      const made = [];
      for (const title of ["カフェめぐりvlog", "テスト勉強ルーティン", "文化祭の準備"])
        made.push(await makeVideo(request, me, videoFile, title));
      await rpc(
        request,
        "tokuly.video.v1.ChannelService/UpdateChannel",
        {
          channelId: channel.id,
          description: `放課後のカフェめぐり。よく行くお店 ${await known()}`,
        },
        me,
      );
      for (const item of made.slice(0, 1))
        await rpc(
          request,
          "tokuly.video.v1.VideoService/UpdateVideo",
          { videoId: item.id, description: `行ったお店はここ ${await known()}` },
          me,
        );
      const other = await makeVideoChannel(request, ren, "れんのゲーム実況", "ren");
      const theirs = await makeVideo(request, ren, videoFile, "初見プレイ！");
      for (const friend of [aoi, ren, hina])
        await rpc(
          request,
          "tokuly.video.v1.ChannelService/Subscribe",
          { channelId: channel.id },
          friend,
        );
      await rpc(request, "tokuly.video.v1.ChannelService/Subscribe", { channelId: other.id }, me);
      const first = made[0] ?? theirs;
      for (const [as, text] of [
        [aoi, "このカフェ行ってみたい！"],
        [ren, "編集うまい"],
      ] as [Account, string][])
        await rpc(
          request,
          "tokuly.engagement.v1.CommentService/CreateComment",
          { subject: { type: "SUBJECT_TYPE_VIDEO", id: first.id }, text },
          as,
        );
      // Watched, so the history has rows.
      for (const watched of [theirs, made[1] ?? first])
        await rpc(
          request,
          "tokuly.video.v1.PlaybackService/StartPlayback",
          { videoId: watched.id },
          me,
        ).catch(() => {});
      // And yours by your friends, past half of it, where a view counts: the analytics have numbers.
      await Promise.all(
        friends.map(async (friend) => {
          const PLAYBACK = "tokuly.video.v1.PlaybackService";
          const { sessionId } = await rpc<{ sessionId: string }>(
            request,
            `${PLAYBACK}/StartPlayback`,
            { videoId: first.id, source: "TRAFFIC_SOURCE_SEARCH" },
            friend,
          );
          for (const positionSeconds of [0, 7]) {
            if (positionSeconds) await new Promise((done) => setTimeout(done, 7_000));
            await rpc(
              request,
              `${PLAYBACK}/ReportPlayback`,
              { sessionId, positionSeconds, playing: true },
              friend,
            );
          }
        }),
      );
      const { playlist } = await rpc<{ playlist: { id: string } }>(
        request,
        "tokuly.video.v1.PlaylistService/CreatePlaylist",
        {
          title: "お気に入り",
          visibility: "VISIBILITY_PUBLIC",
          channelId: channel.id,
          videoId: first.id,
        },
        me,
      );
      for (const item of made.slice(1))
        await rpc(
          request,
          "tokuly.video.v1.PlaylistService/AddPlaylistItem",
          { playlistId: playlist.id, videoId: item.id },
          me,
        );
      const { session } = await rpc<{ session: { party: { code: string } } }>(
        request,
        "tokuly.video.v1.WatchPartyService/CreateParty",
        { videoId: first.id, allowGuests: true },
        me,
      );
      return {
        channel: channel.id,
        channelHandle: channel.handle,
        video: first.id,
        videoShortId: first.shortId,
        playlist: playlist.id,
        partyCode: session.party.code,
      };
    },
  );
  const live = await step("live", { stream: "", clip: "", overlayToken: "" }, async () => {
    const { stream } = await rpc<{ stream: { summary: { id: string } } }>(
      request,
      "tokuly.live.v1.LiveStreamService/CreateStream",
      {
        channelId: video.channel,
        title: "雑談しながら勉強する配信",
        description: `期末テストに向けてみんなで勉強！ ${await known()}`,
        tags: ["勉強", "雑談"],
        scheduledAt: iso(Date.now() + 2 * HOUR),
      },
      me,
    );
    const { clip } = await rpc<{ clip: { id?: string; shortId?: string } }>(
      request,
      "tokuly.live.v1.ClipService/CreateClip",
      { videoId: video.video, title: "ラテアートの瞬間", startSeconds: 2, durationSeconds: 5 },
      me,
    );
    const { overlay } = await rpc<{ overlay: { token?: string; url?: string } }>(
      request,
      "tokuly.live.v1.OverlayService/CreateOverlay",
      { channelId: video.channel, kind: "OVERLAY_KIND_CHAT_BOX", name: "チャット" },
      me,
    );
    return {
      stream: stream.summary.id,
      clip: clip.shortId ?? clip.id ?? "",
      overlayToken: overlay.token ?? overlay.url?.split("/").pop() ?? "",
    };
  });
  const shorts = await step("shorts", { short: "", shortId: "", tag: "", sound: "" }, async () => {
    const shortTag = `ダンス${Date.now().toString(36).slice(-4)}`;
    const mine = await makeShort(request, me, shortFile, `放課後ダンス💃 #${shortTag}`, {
      channelId: video.channel,
    });
    // Shorts are posted to a channel of one's own.
    await makeVideoChannel(request, aoi, "あおいのまいにち", "aoi");
    const theirs = await makeShort(request, aoi, shortFile, `カフェのラテアート #${shortTag}`);
    await makeShort(request, ren, shortFile, "部活の朝練");
    const subject = { type: "SUBJECT_TYPE_SHORT", id: theirs.id };
    await rpc(request, "tokuly.engagement.v1.BookmarkService/AddBookmark", { subject }, me);
    return {
      short: mine.id,
      shortId: mine.shortId,
      tag: shortTag,
      sound: mine.sound?.id ?? theirs.sound?.id ?? "",
    };
  });

  // ── Spaces, school, quest ──────────────────────────────────────────────
  await step("friend's vlogs", undefined, async () => {
    for (const caption of ["おひるごはん🍜", "", "部活おわり！"])
      await postVlog(request, friends[0]!, { caption });
    for (const [index, caption] of ["朝練！", "教室なう", "🍙"].entries())
      await postVlog(request, friends[index]!, { caption, group: chat.group });
  });
  const vlog = await step("vlog", "", () => postVlog(request, me, { caption: "今日の帰り道🚃" }));
  const spaces = await step("spaces", { space: "", hangout: "", inviteCode: "" }, async () => {
    const { space } = await rpc<{ space: { id: string } }>(
      request,
      "tokuly.spaces.v1.SpaceService/ScheduleSpace",
      {
        title: "放課後のおしゃべり",
        tags: ["雑談"],
        audience: "SPACE_AUDIENCE_FRIENDS",
        scheduledAt: iso(Date.now() + 5 * HOUR),
      },
      me,
    );
    const hangout = await createHangout(request, me, {
      name: "いつもの4人",
      emoji: "🛹",
      asked: [aoi, ren, hina],
      joined: [aoi, ren],
    });
    const { invite } = await rpc<{ invite: { code: string } }>(
      request,
      "tokuly.invites.v1.RoomInviteService/CreateRoomInvite",
      { room: { kind: "ROOM_KIND_SPACE", id: space.id } },
      me,
    );
    return { space: space.id, hangout, inviteCode: invite.code };
  });
  // Cards of things that happen at a time, a conversation for each state they are in.
  const states = await step(
    "things in every state",
    { upcoming: "", onAir: "", over: "" },
    async () => {
      const { origin } = new URL(stories.thingUrl);
      const talk = async (name: string, paths: string[]) => {
        const { conversation } = await rpc<{ conversation: { id: string } }>(
          request,
          "tokuly.chat.v1.ConversationService/CreateGroup",
          { name, memberIds: [aoi.userId, ren.userId] },
          me,
        );
        for (const path of paths)
          await rpc(
            request,
            "tokuly.chat.v1.MessageService/SendMessage",
            {
              conversationId: conversation.id,
              clientId: crypto.randomUUID(),
              text: `${origin}${path}`,
            },
            aoi,
          );
        return conversation.id;
      };
      const plan = async (title: string, emoji: string, start: number, hours: number) => {
        const { plan } = await rpc<{ plan: { id: string } }>(
          request,
          `${PLANS}.PlanService/CreatePlan`,
          {
            title,
            emoji,
            time: { startAt: iso(start), endAt: iso(start + hours * HOUR) },
            inviteeIds: [aoi.userId, ren.userId],
          },
          me,
        );
        return `/plans/${plan.id}`;
      };
      const quiet = await createHangout(request, me, { name: "よふかし部", emoji: "🌙" });
      const { space: closed } = await rpc<{ space: { id: string } }>(
        request,
        "tokuly.spaces.v1.SpaceService/ScheduleSpace",
        {
          title: "きのうのおしゃべり",
          audience: "SPACE_AUDIENCE_FRIENDS",
          scheduledAt: iso(Date.now() + HOUR),
        },
        me,
      );
      await rpc(request, "tokuly.spaces.v1.SpaceService/CancelSpace", { spaceId: closed.id }, me);
      return {
        upcoming: await talk("これからのこと", [
          `/live/${live.stream}`,
          `/spaces/${spaces.space}`,
          `/plans/${plans.plan}`,
        ]),
        // Who is inside the hangout, and an open room, are gone in a minute: `renewOnAir` makes them.
        onAir: await talk("いまのこと", [
          await plan("べんきょう会", "📚", Date.now() - HOUR, 12),
          `/hangouts/${spaces.hangout}`,
        ]),
        over: await talk("おわったこと", [
          await plan("お花見", "🌸", Date.now() - 2 * DAY, 2),
          `/spaces/${closed.id}`,
          `/hangouts/${quiet}`,
        ]),
      };
    },
  );
  // The map draws what someone did once a position after it confirms them (docs/domains/geo.md).
  await step("where they are now", undefined, async () => {
    for (const [index, who] of friends.entries())
      await rpc(
        request,
        "tokuly.geo.v1.LocationService/ReportLocations",
        {
          samples: [
            {
              position: offset(HOME, (index - 1) * 180, ((index + 1) % 3) * 120),
              accuracyMeters: 10,
              activity: "ACTIVITY_STILL",
              batteryPercent: 73 - index * 7,
              recordedAt: iso(Date.now()),
            },
          ],
        },
        who,
      );
  });
  const school = await step(
    "school",
    { exam: "", room: "", subject: "", term: "", assignment: "", examSubject: "" },
    async () => {
      const subjects: string[] = [];
      for (const name of ["数学", "英語", "国語", "物理", "日本史", "体育"])
        subjects.push(await createSubject(request, me, name));
      const termId = await createTerm(request, me, {
        name: "2学期",
        subjectId: subjects[0] ?? "",
        periods: [1],
        audience: "TIMETABLE_AUDIENCE_FRIENDS",
      });
      await rpc(
        request,
        "tokuly.school.v1.TimetableService/PutTimetableEntries",
        {
          termId,
          entries: ALL_WEEKDAYS.flatMap((weekday, day) =>
            [1, 2, 3, 4, 5, 6].map((period) => ({
              weekday,
              period,
              subjectId: subjects[(day + period) % subjects.length],
            })),
          ),
        },
        me,
      );
      // A friend's timetable to look at.
      const friendSubject = await createSubject(request, aoi, "化学");
      await createTerm(request, aoi, {
        name: "2学期",
        subjectId: friendSubject,
        periods: [1, 2, 3],
        audience: "TIMETABLE_AUDIENCE_FRIENDS",
      });
      const assignments: string[] = [];
      for (const [title, days] of [
        ["数学の問題集 p.40-45", 2],
        ["英語のエッセイ", 5],
        ["物理のレポート", 9],
      ] as [string, number][])
        assignments.push(
          (
            await rpc<{ assignment: { id: string } }>(
              request,
              "tokuly.school.v1.AssignmentService/CreateAssignment",
              { title, subjectId: subjects[0], dueAt: iso(Date.now() + days * DAY) },
              me,
            )
          ).assignment.id,
        );
      const { exam } = await rpc<{ exam: { id: string } }>(
        request,
        "tokuly.school.v1.ExamService/CreateExam",
        {
          name: "2学期期末テスト",
          startDate: tokyoDate(10),
          endDate: tokyoDate(14),
          memo: "がんばる",
        },
        me,
      );
      const examSubjects: string[] = [];
      for (const [index, subjectId] of subjects.slice(0, 3).entries())
        examSubjects.push(
          (
            await rpc<{ examSubject?: { id: string } }>(
              request,
              "tokuly.school.v1.ExamService/PutExamSubject",
              {
                examId: exam.id,
                subjectId,
                date: tokyoDate(10 + index),
                period: 1,
                scope: "教科書 p.40〜p.88",
              },
              me,
            )
          ).examSubject?.id ?? "",
        );
      // A finished study session, so the study records have something.
      const { session } = await rpc<{ session: { id: string } }>(
        request,
        "tokuly.school.v1.StudyService/StartStudySession",
        { mode: "STUDY_MODE_STOPWATCH", subjectId: subjects[0] },
        me,
      );
      await rpc(
        request,
        "tokuly.school.v1.StudyService/EndStudySession",
        { sessionId: session.id },
        me,
      ).catch(() => {});
      const { room } = await rpc<{ room: { id: string } }>(
        request,
        "tokuly.school.v1.StudyRoomService/CreateStudyRoom",
        {
          title: "期末テスト対策部屋",
          audience: "ROOM_AUDIENCE_FRIENDS",
          mode: "STUDY_MODE_STOPWATCH",
          subjectId: subjects[0],
        },
        me,
      );
      return {
        exam: exam.id,
        room: room.id,
        subject: subjects[0] ?? "",
        term: termId,
        assignment: assignments[0] ?? "",
        examSubject: examSubjects[0] ?? "",
      };
    },
  );
  const questBadge = await step("quest", "", async () => {
    const { families } = await rpc<{ families?: { badges?: { key: string }[] }[] }>(
      request,
      "tokuly.quest.v1.BadgeService/ListBadgeCatalog",
      {},
      me,
    );
    const key = families?.find((family) => family.badges?.length)?.badges?.[0]?.key;
    if (!key) throw new Error("the badge catalogue is empty");
    return key;
  });

  // ── Wallet and stamps ──────────────────────────────────────────────────
  const wallet = await step("wallet", { purchase: "", payout: "" }, async () => {
    await grantCoins(request, me);
    const { purchases } = await rpc<{ purchases?: { id: string }[] }>(
      request,
      "tokuly.wallet.v1.WalletService/ListPurchases",
      {},
      me,
    );
    await rpc(
      request,
      "tokuly.wallet.v1.WalletAdminService/AdjustBalance",
      {
        userId: me.userId,
        account: "LEDGER_ACCOUNT_EARNINGS",
        delta: "5000",
        reason: "screens: earnings to show",
      },
      admin,
    );
    const { payout } = await rpc<{ payout: { id: string } }>(
      request,
      "tokuly.wallet.v1.EarningsService/RequestPayout",
      {
        coins: "3000",
        expectedPrice: "3000",
        expectedCurrency: "JPY",
        method: "PAYOUT_METHOD_PAYPAL",
        destination: `${me.handle}@paypal.example`,
        note: "screens",
      },
      me,
    );
    return { purchase: purchases?.[0]?.id ?? "", payout: payout.id };
  });
  const stamps = await step("stamps", { pack: "", creator: "", draft: "" }, async () => {
    const published = await publishedPack(request, { name: "ねこのきもち", stamps: 4 });
    await publishedPack(request, { name: "まいにちあいさつ", stamps: 3 });
    const draft = await draftPack(request, me, { name: "さくらのスタンプ", stamps: 3 });
    for (const stampId of published.stampIds.slice(0, 2))
      await rpc(request, "tokuly.stamp.v1.StampLibraryService/SaveStamp", { stampId }, me).catch(
        () => {},
      );
    return {
      pack: published.shortId || published.id,
      creator: published.creator.userId,
      draft: draft.id,
    };
  });

  // ── Emoji, news, ask ───────────────────────────────────────────────────
  const emoji = await step("emoji", { name: "", submission: "" }, async () => {
    const name = `sakura_${Date.now().toString(36).slice(-5)}`;
    const assetId = await uploadPicture(request, admin, discPicture(`${name}.png`, COLOURS[0]));
    await rpc(
      request,
      "tokuly.emoji.v1.EmojiAdminService/AddEmoji",
      { name, assetId, aliases: ["さくら"], license: "screens", authorId: aoi.userId },
      admin,
    );
    await rpc(
      request,
      "tokuly.emoji.v1.EmojiAdminService/AddEmoji",
      {
        name: `mikan_${Date.now().toString(36).slice(-5)}`,
        assetId: await uploadPicture(request, admin, discPicture("mikan.png", COLOURS[1])),
        aliases: ["みかん"],
        license: "screens",
        authorId: aoi.userId,
      },
      admin,
    );
    const mineName = `latte_${Date.now().toString(36).slice(-5)}`;
    const mineAsset = await uploadPicture(request, me, discPicture(`${mineName}.png`, COLOURS[2]));
    const { emoji: submitted } = await rpc<{ emoji: { emoji: { id: string } } }>(
      request,
      "tokuly.emoji.v1.EmojiSubmissionService/SubmitEmoji",
      { name: mineName, assetId: mineAsset, aliases: ["らて"], license: "CC0" },
      me,
    );
    await rpc(request, "tokuly.emoji.v1.EmojiService/SetDeck", { emojis: [`:${name}:`] }, me).catch(
      () => {},
    );
    return { name, submission: submitted.emoji.id };
  });
  const news = await step("news", { article: "" }, () => seedNews(request, admin, me));
  const ask = await step("ask", { prompt: "", question: "", unanswered: "" }, async () => {
    const BOX = "tokuly.ask.v1.QuestionBoxService";
    for (const owner of [me, aoi])
      await rpc(
        request,
        `${BOX}/UpdateSettings`,
        { boxOpen: true, audience: "ASKER_AUDIENCE_SIGNED_IN" },
        owner,
      );
    for (const [from, text] of [
      [aoi, "好きなカフェはどこ？"],
      [ren, "最近ハマってることは？"],
      [hina, "おすすめの曲教えて！"],
    ] as [Account, string][])
      await rpc(request, `${BOX}/AskQuestion`, { user: me.userId, text }, from);
    // A worker brings them to the box; the oldest one first.
    let questions: string[] = [];
    await expect
      .poll(async () => {
        const inbox = await rpc<{ questions?: { id: string }[] }>(
          request,
          `${BOX}/ListInbox`,
          {},
          me,
        );
        questions = (inbox.questions ?? []).map((question) => question.id).reverse();
        return questions.length;
      })
      .toBe(3);
    await rpc(
      request,
      `${BOX}/AnswerQuestion`,
      { questionId: questions[0], text: `駅前のいつものカフェ！ラテがおいしい☕ ${await known()}` },
      me,
    );
    await rpc(request, `${BOX}/AskQuestion`, { user: aoi.userId, text: "週末なにしてた？" }, me);
    const { prompt } = await rpc<{ prompt: { id: string } }>(
      request,
      "tokuly.ask.v1.PromptService/CreatePrompt",
      { text: "今日いちばんうれしかったこと", emoji: "😊", durationSeconds: 86_400 },
      me,
    );
    // Friends' prompts, one answered by the main person.
    const PROMPTS = "tokuly.ask.v1.PromptService";
    for (const [owner, text, emoji] of [
      [aoi, "冬休みにやりたいこと", "⛄"],
      [ren, "わたしの第一印象は？", "👀"],
    ] as [Account, string, string][]) {
      const made = await rpc<{ prompt: { id: string } }>(
        request,
        `${PROMPTS}/CreatePrompt`,
        { text, emoji, durationSeconds: 86_400 },
        owner,
      );
      if (owner === ren)
        await rpc(
          request,
          `${PROMPTS}/RespondToPrompt`,
          { promptId: made.prompt.id, text: "やさしそう！" },
          me,
        );
    }
    return { prompt: prompt.id, question: questions[0] ?? "", unanswered: questions[1] ?? "" };
  });

  // Compliment polls answered by the friends, the main person picked where shown: their flames.
  await step("compliment polls", undefined, async () => {
    const COMPLIMENTS = "tokuly.ask.v1.ComplimentService";
    type Round = { poll?: { id: string; choices: { id: string }[] } };
    for (const friend of [aoi, ren, hina, kai]) {
      let { round } = await rpc<{ round: Round }>(request, `${COMPLIMENTS}/GetRound`, {}, friend);
      for (let polls = 0; round.poll && polls < 12; polls++) {
        const { id, choices } = round.poll;
        const pick = choices.find((choice) => choice.id === me.userId) ?? choices[0];
        if (!pick) break;
        ({ round } = await rpc<{ round: Round }>(
          request,
          `${COMPLIMENTS}/Vote`,
          { pollId: id, userId: pick.id },
          friend,
        ));
      }
    }
  });

  // ── Developers ─────────────────────────────────────────────────────────
  const dev = await step(
    "developers",
    {
      app: "",
      clientId: "",
      redirectUri: "",
      bot: "",
      webhook: "",
      miniApp: "",
      shop: "",
      payment: "",
    },
    async () => {
      const DEV = "tokuly.dev.v1";
      const redirectUri = "http://127.0.0.1:9/callback";
      const { app } = await rpc<{ app: { id: string; clientId?: string } }>(
        request,
        `${DEV}.AppService/CreateApp`,
        {
          name: "放課後タイマー",
          description: "勉強時間をはかるアプリ",
          redirectUris: [redirectUri],
          scopes: ["identity:read", "notes:read"],
          clientType: "APP_CLIENT_TYPE_PUBLIC",
        },
        me,
      );
      const { bot } = await rpc<{ bot: { user: { id: string } } }>(
        request,
        `${DEV}.BotService/CreateBot`,
        {
          handle: `bot_${Date.now().toString(36)}`,
          displayName: "おしらせボット",
          bio: "毎朝の天気を教えてくれる",
        },
        me,
      );
      const { webhook } = await rpc<{ webhook: { id: string } }>(
        request,
        `${DEV}.WebhookService/CreateWebhook`,
        {
          url: "https://example.com/tokuly-hook",
          description: "通知を受け取る",
          eventTypes: ["note.created"],
        },
        me,
      ).catch(async (error) => {
        if (!(error instanceof RpcError)) throw error;
        return rpc<{ webhook: { id: string } }>(
          request,
          `${DEV}.WebhookService/CreateWebhook`,
          { url: "https://example.com/tokuly-hook", description: "通知を受け取る" },
          me,
        );
      });
      await rpc(
        request,
        `${DEV}.TokenService/CreateToken`,
        { name: "スクリプト用", scopes: ["notes:read"], expiry: "TOKEN_EXPIRY_NEVER" },
        me,
      ).catch(() => {});
      const { app: mini } = await rpc<{ app: { id: string } }>(
        request,
        `${DEV}.AppService/CreateApp`,
        {
          name: "じゃんけん",
          description: "チャットで遊べるミニアプリ",
          redirectUris: [redirectUri],
          scopes: ["identity:read"],
          clientType: "APP_CLIENT_TYPE_PUBLIC",
        },
        me,
      );
      // A mini app in the directory: its manifest, sent for review, approved by the admin.
      const { review } = await rpc<{ review: { revision: number } }>(
        request,
        `${DEV}.MiniAppService/SetMiniAppManifest`,
        {
          appId: mini.id,
          name: "じゃんけん",
          launchUrl: "https://example.com/",
          scopes: ["profile", "plans:read", "wallet:write"],
          commands: {
            commands: [{ name: "janken", description: "ひと勝負しよう", path: "/" }],
          },
        },
        me,
      );
      await rpc(request, `${DEV}.MiniAppService/SubmitMiniApp`, { appId: mini.id }, me);
      await rpc(
        request,
        `${DEV}.MiniAppReviewService/ReviewMiniApp`,
        { appId: mini.id, revision: review.revision, approve: true },
        admin,
      );
      const shop = await shopApplication(request, stranger, SHOP_SCOPES);
      // What the person sees of an application they allowed: that it has things sent on.
      const hook = await request.post(`/api/${DEV}.WebhookService/CreateWebhook`, {
        data: {
          url: "https://hooks.example.com/tokuly",
          eventTypes: ["friend.added", "chat.message_received"],
        },
        headers: {
          authorization: `Bearer ${await consentTo(request, shop, me, SHOP_SCOPES)}`,
        },
      });
      if (!hook.ok()) throw new Error(await hook.text());
      return {
        app: app.id,
        clientId: app.clientId ?? app.id,
        redirectUri,
        bot: bot.user.id,
        webhook: webhook.id,
        miniApp: mini.id,
        shop,
        payment: await payment(request, shop, me),
      };
    },
  );

  // ── Links from the mail (needs Mailpit) ────────────────────────────────
  const mailLinks = await step("mail links", { verify: "", reset: "", undo: "" }, async () => {
    const AUTH = "tokuly.identity.v1.AuthService";
    const verify = await mailedVerificationToken(request, me.email);
    await rpc(request, `${AUTH}/RequestPasswordReset`, { email: me.email });
    const reset = await mailedVerificationToken(request, me.email, { path: "reset-password" });
    // An undo link goes to a verified address the account moved away from.
    await rpc(request, `${AUTH}/VerifyEmail`, {
      token: await mailedVerificationToken(request, stranger.email),
    });
    const moved = `moved-${stranger.handle}@e2e.tokuly.test`;
    await rpc(
      request,
      "tokuly.identity.v1.AccountService/ChangeEmail",
      { newEmail: moved, currentPassword: PASSWORD },
      stranger,
    );
    await rpc(request, `${AUTH}/VerifyEmail`, {
      token: await mailedVerificationToken(request, moved),
    });
    const undo = await mailedVerificationToken(request, stranger.email, {
      path: "undo-email-change",
    });
    return { verify, reset, undo };
  });

  // ── Staff: announcement, moderation ────────────────────────────────────
  const announcement = await step("announcement", "", async () => {
    const ADMIN = "tokuly.admin.v1.AnnouncementService";
    const { announcement } = await rpc<{ announcement: { id: string } }>(
      request,
      `${ADMIN}/CreateAnnouncement`,
      {
        category: "ANNOUNCEMENT_CATEGORY_UPDATE",
        title: { ja: "新しいスタンプが登場！", en: "New stamps!" },
        summary: { ja: "冬のスタンプを追加したよ", en: "Winter stamps are here" },
        body: {
          ja: "冬休みにぴったりのスタンプを追加しました。チャットで使ってみてね！",
          en: "Winter stamps are here. Try them in chat!",
        },
      },
      admin,
    );
    await rpc(request, `${ADMIN}/PublishAnnouncement`, { id: announcement.id }, admin);
    return announcement.id;
  });
  const adminCase = await step("moderation case", "", async () => {
    await rpc(
      request,
      "tokuly.engagement.v1.ReportService/CreateReport",
      {
        subject: { type: "SUBJECT_TYPE_USER", id: stranger.userId },
        category: "REPORT_CATEGORY_SPAM",
        text: "知らない人から何度もメッセージが来ます",
      },
      me,
    );
    // A worker makes the case of the report.
    let found = "";
    await expect
      .poll(async () => {
        const { cases } = await rpc<{ cases?: { id: string }[] }>(
          request,
          "tokuly.admin.v1.ModerationService/ListCases",
          {},
          admin,
        );
        found = cases?.[0]?.id ?? "";
        return found;
      })
      .not.toBe("");
    return found;
  });

  const decisions = await step(
    "decisions",
    { open: "", sent: "", answered: "", appeal: "" },
    async () => {
      // Not the admin's own decisions: whoever decided does not answer the appeal.
      const moderator = await named("tsubasa", "つばさ");
      await rpc(
        request,
        "tokuly.admin.v1.UserAdminService/SetUserRoles",
        { userId: moderator.userId, roles: ["moderator"] },
        admin,
      );
      const warn = async (reason: string) => {
        const { action } = await rpc<{ action: { id: string } }>(
          request,
          "tokuly.admin.v1.UserAdminService/WarnUser",
          { userId: me.userId, reason },
          moderator,
        );
        return action.id;
      };
      const sent = await warn("コミュニティルール「いやがらせ」にあたるコメントがありました。");
      const open = await warn("コミュニティルール「宣伝」にあたる投稿が続いています。");
      const answered = await warn("コミュニティルール「なりすまし」にあたるプロフィールでした。");
      const appealTo = (decisionId: string, text: string) =>
        rpc(request, "tokuly.admin.v1.DecisionService/AppealDecision", { decisionId, text }, me);
      await appealTo(
        sent,
        "友だちとの冗談のやりとりで、相手もそのことを知っています。もう一度確認してください。",
      );
      await appealTo(answered, "本人のアカウントです。プロフィールの写真も自分のものです。");
      const { appeals } = await rpc<{ appeals?: { id: string; action: { id: string } }[] }>(
        request,
        "tokuly.admin.v1.AppealService/ListAppeals",
        { page: { limit: 100 } },
        admin,
      );
      const appealOf = (decisionId: string) =>
        appeals?.find(({ action }) => action.id === decisionId)?.id ?? "";
      await rpc(
        request,
        "tokuly.admin.v1.AppealService/AnswerAppeal",
        {
          appealId: appealOf(answered),
          outcome: "APPEAL_OUTCOME_REVERSED",
          answer: "ご本人のアカウントであることを確認しました。ご不便をおかけしました。",
        },
        admin,
      );
      return { open, sent, answered, appeal: appealOf(sent) };
    },
  );
  const suspended = await named("nagi", "なぎ");
  await step("suspended account", undefined, async () => {
    await rpc(
      request,
      "tokuly.admin.v1.UserAdminService/SuspendUser",
      {
        userId: suspended.userId,
        reason: "コミュニティルール「宣伝」にあたる投稿を、警告のあとも続けていました。",
        suspensionSeconds: 7 * 86_400,
      },
      admin,
    );
  });

  const elsewhere = await step("accounts elsewhere", { known: "", suspended: "" }, () =>
    seedElsewhere(request, me),
  );

  // ── Notifications: what the friends did above reached me; a few more. ─
  await step("notifications", undefined, async () => {
    await rpc(
      request,
      "tokuly.social.v1.InteractionService/Knock",
      { userId: me.userId },
      hina,
    ).catch(() => {});
  });

  return {
    createdAt: new Date().toISOString(),
    password: PASSWORD,
    me: person(me),
    friend: person(aoi),
    linker: person(yui),
    admin: person(admin),
    friendInviteCode,
    liveShareToken,
    historyDate,
    place,
    circle,
    moment,
    vlog,
    announcement,
    questBadge,
    chat: { ...chat, states },
    notes,
    stories,
    community,
    plans,
    video,
    live,
    shorts,
    spaces,
    school,
    wallet,
    stamps,
    emoji,
    news,
    ask,
    dev,
    elsewhere,
    mailLinks,
    moderationCase: adminCase,
    decisions: { open: decisions.open, sent: decisions.sent, answered: decisions.answered },
    appeal: decisions.appeal,
    suspended: person(suspended),
    gaps,
  };
}

/**
 * News from a feed served here: the API fetches from a loopback address only in development,
 * where it runs on this machine.
 */
async function seedNews(
  request: APIRequestContext,
  admin: Account,
  me: Account,
): Promise<{ article: string }> {
  const titles = [
    "渋谷に新しいカフェがオープン、高校生に人気",
    "今年の文化祭シーズン、各地でにぎわい",
    "冬休みの過ごし方アンケート、1位は「友達と遊ぶ」",
    "話題のスイーツ、いちごの新作が続々",
    "週末は全国的に晴れ、お出かけ日和に",
  ];
  const server = createServer((incoming, response) => {
    const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    if (incoming.url?.startsWith("/feed")) {
      const items = titles
        .map((title, index) => {
          const published = new Date(Date.now() - (index + 1) * 600_000).toUTCString();
          return `<item><title>${title}</title><link>${origin}/articles/${index + 1}</link><guid>${origin}/articles/${index + 1}</guid><pubDate>${published}</pubDate><description>${title}。くわしくは本文で！</description></item>`;
        })
        .join("");
      response.writeHead(200, { "content-type": "application/rss+xml; charset=utf-8" });
      response.end(
        `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>とくりニュース</title><link>${origin}/</link><description>screens</description><language>ja</language>${items}</channel></rss>`,
      );
      return;
    }
    if (incoming.url?.startsWith("/favicon")) {
      response.writeHead(200, { "content-type": "image/png" });
      response.end(discPicture("favicon.png", COLOURS[1], 64).buffer);
      return;
    }
    response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    response.end(`<!doctype html><title>とくりニュース</title><h1>${incoming.url ?? ""}</h1>`);
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const port = (server.address() as AddressInfo).port;
    const { source } = await rpc<{ source: { id: string } }>(
      request,
      "tokuly.feed.v1.NewsAdminService/CreateNewsSource",
      { feedUrl: `http://127.0.0.1:${port}/feed-${Date.now().toString(36)}.xml` },
      admin,
    );
    for (let attempt = 0; attempt < 40; attempt++) {
      const { articles } = await rpc<{ articles?: { id: string }[] }>(
        request,
        "tokuly.feed.v1.NewsService/ListNews",
        { sourceId: source.id, page: { limit: 20 } },
        me,
      );
      if (articles?.length) return { article: articles[0]?.id ?? "" };
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
    throw new Error("the feed's articles did not arrive within a minute");
  } finally {
    // The articles' icons are fetched when a screen first shows them: the feed's site stays up for
    // as long as the run does, without keeping it from ending.
    server.unref();
  }
}

/**
 * Accounts of another server (the browser tests' stand-in) which the main person follows and which
 * follow back; one has asked something in a poll. It is gone when the shots are taken: whoever follows an account sees it as it was last known.
 */
async function seedElsewhere(request: APIRequestContext, me: Account): Promise<World["elsewhere"]> {
  const api = process.env.TOKULY_E2E_API_URL;
  if (!api) throw new Error("needs TOKULY_E2E_API_URL: an API on this machine that federates");
  const call = <T>(method: string, body: object) =>
    rpc<T>(request, `tokuly.federation.v1.FederationService/${method}`, body, me);
  const { settings } = await call<{ settings: { actorUrl: string } }>("UpdateFederationSettings", {
    enabled: true,
  });
  const fediverse = await startFediverse(api, new URL(settings.actorUrl).host);
  const send = async (name: string, type: string, object: unknown) => {
    const status = await fediverse.post(name, activity(fediverse, name, type, object));
    if (status !== 202) throw new Error(`${type} of ${name}: ${status}`);
  };
  try {
    for (const name of ["haruka", "bob", "mei"]) {
      const actorUrl = fediverse.actor(name);
      await call("FollowRemoteAccount", { actorUrl });
      const asked = () =>
        fediverse.received.find(({ type, object }) => type === "Follow" && object === actorUrl);
      for (let attempt = 0; attempt < 40 && !asked(); attempt++)
        await new Promise((resolve) => setTimeout(resolve, 500));
      await send(name, "Accept", asked());
      await send(name, "Follow", settings.actorUrl);
    }
    const poll = question(fediverse, "haruka", "<p>冬休みはどこに行く？</p>", { 海: 4, 雪山: 9 });
    await send("haruka", "Create", poll);
    fediverse.suspend("bob", true);
    await send("bob", "Update", fediverse.document("bob"));
    return { known: `@haruka@${fediverse.host}`, suspended: `@bob@${fediverse.host}` };
  } finally {
    await fediverse.close();
  }
}

/** The world's accounts never sign in through the form; `signInAs` takes this shape. */
export const asAccount = (who: Person): Account => ({
  ...who,
  email: "",
  roles: [],
});

/** A new watch party on the main person's video: one ends a minute after nobody is in it. */
async function renewParty(request: APIRequestContext, world: World): Promise<void> {
  const host = await refreshAccount(request, asAccount(world.me));
  const { session } = await rpc<{ session: { party: { code: string } } }>(
    request,
    "tokuly.video.v1.WatchPartyService/CreateParty",
    { videoId: world.video.video, allowGuests: true },
    host,
  );
  world.video.partyCode = session.party.code;
}

/** What the application of the payments may do besides: be told of friends and messages. */
const SHOP_SCOPES = ["wallet:write", "dev:write", "social:read", "chat:read"];

/** A payment the application asks `person` for; it waits 15 minutes for their answer. */
async function payment(request: APIRequestContext, shop: string, person: Account): Promise<string> {
  const token = await consentTo(request, shop, person);
  return (await askPayment(request, token, `screens-${Date.now()}`)).payment.id;
}

async function renewPayment(request: APIRequestContext, world: World): Promise<void> {
  const person = await refreshAccount(request, asAccount(world.me));
  world.dev.payment = await payment(request, world.dev.shop, person);
}

/** Somebody inside the hangout, and an open room: nobody is connected to either, so both are gone in some minutes. */
async function renewOnAir(request: APIRequestContext, world: World): Promise<void> {
  const [me, friend] = await Promise.all(
    [world.me, world.friend].map((who) => refreshAccount(request, asAccount(who))),
  );
  await rpc(
    request,
    "tokuly.spaces.v1.GroupRoomService/JoinGroupRoom",
    { groupId: world.spaces.hangout },
    friend,
  );
  const { space } = await rpc<{ space: { id: string } }>(
    request,
    "tokuly.spaces.v1.SpaceService/CreateSpace",
    { title: "いまのおしゃべり", audience: "SPACE_AUDIENCE_FRIENDS" },
    me,
  ).catch((error: unknown) => {
    // The one opened for the screen just before is still on, and the chat has its link.
    if (error instanceof RpcError && error.reason === "ALREADY_HOSTING")
      return { space: undefined };
    throw error;
  });
  if (!space) return;
  await rpc(
    request,
    "tokuly.chat.v1.MessageService/SendMessage",
    {
      conversationId: world.chat.states.onAir,
      clientId: crypto.randomUUID(),
      text: `${new URL(world.stories.thingUrl).origin}/spaces/${space.id}`,
    },
    friend,
  );
}

/** What a screen can have made again just before its shot (`renew` in the catalogue). */
export const renewals = {
  party: renewParty,
  payment: renewPayment,
  onAir: renewOnAir,
} satisfies Record<string, (request: APIRequestContext, world: World) => Promise<void>>;
export type Renewal = keyof typeof renewals;
