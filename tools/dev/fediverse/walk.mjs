// What Tokuly and a real Mastodon and Misskey make of each other, line by line, each with accounts of its own.
//   tools/dev/fediverse.sh walk [mastodon|misskey] [<step>...]     every server and step by default
// A line says who did it, what, and what the other side has of it. The exit code is the number of lines that failed.
import { appendFileSync } from "node:fs";
import path from "node:path";
import {
  AVATAR,
  ask,
  CLIP,
  compose,
  PHOTO,
  pause,
  SERVERS,
  TOKULY,
  TOKULY_SHOWN,
  tokulyAccount,
  until,
} from "./servers.mjs";

const words = process.argv.slice(2);
const servers = words.filter((word) => word in SERVERS);
const steps = words.filter((word) => !(word in SERVERS));
const report = path.join(process.env.FEDIVERSE_STATE, "walk.jsonl");
let failed = 0;

const short = (value) => {
  const text = typeof value === "string" ? value : JSON.stringify(value);
  return text === undefined ? "" : text.length > 420 ? `${text.slice(0, 420)}…` : text;
};

function expect(holds, what, saw) {
  if (!holds) throw new Error(`${what}; it is ${short(saw)}`);
}

/** The walk with one server. `t` is whoever is on Tokuly, `r` whoever is on the other one. */
async function walk(Server) {
  const run = Date.now().toString(36).slice(-5);
  const line = async (step, direction, what, check) => {
    let ok = true;
    let saw;
    try {
      saw = await check();
    } catch (error) {
      ok = false;
      failed += 1;
      saw = error.message;
    }
    console.log(`${ok ? "ok  " : "FAIL"} ${Server.title} ${direction} ${what}: ${short(saw)}`);
    appendFileSync(
      report,
      `${JSON.stringify({ server: Server.title, step, direction, what, ok, saw })}\n`,
    );
  };
  const OUT = "->"; // Tokuly acts, the other server shows.
  const IN = "<-"; // The other server acts, Tokuly shows.

  const yui = await tokulyAccount(`yui${run}`, "ゆい");
  const ren = await tokulyAccount(`ren${run}`, "れん");
  const kai = await tokulyAccount(`kai${run}`, "かい");
  for (const account of [yui, ren, kai])
    await account.federation("UpdateFederationSettings", { enabled: true });
  const [admin, bob, eve, lock, gone, moved, target] = await Server.accounts(
    ["admin", "bob", "eve", "lock", "gone", "moved", "target"].map((name) => `${name}${run}`),
  );
  await lock.profile({ name: "かぎつき", locked: true });
  const actorOf = async (account) => (await yui.find(account.address)).actorUrl;
  const thereOf = async (account, who = bob) => (await who.find(account.address)).id;
  const followedBy = (who, account) =>
    until(
      async () =>
        (await who.following()).find((one) => one.address === account.address)?.followState ===
        "REMOTE_FOLLOW_STATE_FOLLOWING",
    );
  const arrives = (who, text, seconds) =>
    until(
      async () =>
        (await who.timeline()).find((post) => (post.html ?? post.text ?? "").includes(text)),
      seconds,
    );
  /** What is left there of an account here that said its farewell; false while it is still shown. */
  const goneThere = async (id) => {
    const now = await bob.show(id).catch((error) => ({ gone: error.message.slice(-120) }));
    const posts = await bob.postsOf(id).catch(() => []);
    return (
      (now.gone || now.suspended || posts.length === 0) && {
        gone: now.gone,
        suspended: now.suspended,
        posts: posts.length,
      }
    );
  };
  const mark = (name) => `${name}${run}${Math.random().toString(36).slice(2, 6)}`;
  const stays = async (seconds, seen) => {
    await pause(seconds);
    const what = await seen();
    expect(!what, "it was not to arrive", what);
    return `not there after ${seconds} s`;
  };

  const everything = {
    async find() {
      await line("find", OUT, "yui is found by handle", async () => {
        const found = await bob.find(yui.address);
        expect(found.name === "ゆい", "the name is ゆい", found);
        return found;
      });
      await line(
        "find",
        OUT,
        `yui is found as typed in Japanese (@…@${TOKULY_SHOWN})`,
        async () => {
          const found = await bob.find(`@${yui.handle}@${TOKULY_SHOWN}`);
          expect(found?.name === "ゆい", "found", found);
          return found.address;
        },
      );
      await line("find", IN, "bob is found by handle", async () => yui.find(bob.address));
    },

    async follow() {
      await line("follow", OUT, "yui follows bob, and is accepted", async () => {
        await yui.federation("FollowRemoteAccount", { actorUrl: await actorOf(bob) });
        await followedBy(yui, bob);
        const is = await until(async () => {
          const relation = await bob.relation(await thereOf(yui));
          return relation.followed && relation;
        });
        return is;
      });
      await line("follow", IN, "bob follows yui, and is accepted", async () => {
        await bob.follow(await thereOf(yui));
        const is = await until(async () => {
          const relation = await bob.relation(await thereOf(yui));
          return relation.following && relation;
        });
        expect(
          (await yui.followers()).some((one) => one.address === bob.address),
          "bob is among yui's followers",
          await yui.followers(),
        );
        return is;
      });
      await line("follow", OUT, "a locked account is asked, and accepts", async () => {
        await yui.federation("FollowRemoteAccount", { actorUrl: await actorOf(lock) });
        const [asking] = await until(async () => {
          const requests = await lock.requests();
          return requests.length && requests;
        });
        expect(
          (await yui.following()).find((one) => one.address === lock.address)?.followState ===
            "REMOTE_FOLLOW_STATE_PENDING",
          "pending meanwhile",
          await yui.following(),
        );
        await lock.answer(asking.id, true);
        await followedBy(yui, lock);
        return asking.address;
      });
      await line("follow", OUT, "a locked account is asked, and refuses", async () => {
        await ren.federation("FollowRemoteAccount", { actorUrl: await actorOf(lock) });
        const [asking] = await until(async () => {
          const requests = await lock.requests();
          return requests.length && requests;
        });
        await lock.answer(asking.id, false);
        await until(
          async () => !(await ren.following()).some((one) => one.address === lock.address),
        );
        return "the follow is gone from ren's list";
      });
      await line("follow", OUT, "ren follows bob and stops", async () => {
        const actorUrl = await actorOf(bob);
        await ren.federation("FollowRemoteAccount", { actorUrl });
        await followedBy(ren, bob);
        const there = await thereOf(ren);
        await until(async () => (await bob.relation(there)).followed);
        await ren.federation("UnfollowRemoteAccount", { actorUrl });
        await until(async () => !(await bob.relation(there)).followed);
        return "no longer a follower there";
      });
      await line("follow", IN, "bob follows ren and stops", async () => {
        const there = await thereOf(ren);
        await bob.follow(there);
        await until(async () => (await ren.followers()).some((one) => one.address === bob.address));
        await bob.unfollow(there);
        await until(
          async () => !(await ren.followers()).some((one) => one.address === bob.address),
        );
        return "no longer a follower here";
      });
      await line("follow", OUT, "the counts of yui there", async () => {
        const { followers, following } = await bob.show(await thereOf(yui));
        return { followers, following };
      });
    },

    async posts() {
      await line("posts", OUT, "a note with a mention, a hashtag and a link", async () => {
        const word = mark("hello");
        await yui.post(`${word} ${bob.address} #ゆうやけ https://example.org/a?b=1&c=2`);
        const post = await arrives(bob, word);
        expect(post.to === "public", "public", post.to);
        expect(post.tags.includes("ゆうやけ"), "tagged", post);
        expect(post.mentions.length === 1, "names bob", post);
        return post;
      });
      await line("posts", OUT, "bob is told that yui named them", async () =>
        until(async () => (await bob.told("mention")).length),
      );
      await line("posts", IN, "a post with a mention, a hashtag, an emoji and a link", async () => {
        const word = mark("hello");
        await bob.post(`${word} ${yui.address} #ゆうやけ :sunset: https://example.org/a?b=1&c=2`);
        const post = await arrives(yui, word);
        expect(post.author.handle.includes(bob.name), "by bob", post.author);
        return {
          text: post.text,
          body: post.body,
          address: post.remote.address,
          visibility: post.visibility,
        };
      });
      await line("posts", IN, "yui is told that bob named them", async () => {
        const told = await until(async () => (await yui.told("note.remote_mention"))[0]);
        return { title: told.title, body: told.body };
      });
      await line("posts", IN, "markup, emoji and line breaks", async () => {
        const word = mark("lines");
        await bob.post(`${word} <b>&amp;\nsecond line\n\nthird 🌇 ${"$"}[tada x] **bold**`);
        return (await arrives(yui, word)).text;
      });
      await line("posts", OUT, "markup and line breaks", async () => {
        const word = mark("lines");
        await yui.post(`${word} <b>&amp;\nsecond line\n\nthird 🌇 **bold**`);
        return (await arrives(bob, word)).html;
      });
      await line("posts", OUT, "a content warning", async () => {
        const word = mark("secret");
        await yui.post(word, { contentWarningText: "ネタバレ" });
        const post = await arrives(bob, word);
        expect(post.warning === "ネタバレ", "warned", post);
        return post.warning;
      });
      await line("posts", IN, "a content warning", async () => {
        const word = mark("secret");
        await bob.post(word, { warning: "ネタバレ" });
        const post = await arrives(yui, word);
        expect(post.contentWarning && post.contentWarningText === "ネタバレ", "warned", post);
        return post.contentWarningText;
      });
      await line("posts", OUT, "a poll", async () => {
        const word = mark("poll");
        const choices = ["あ", "い 🌇"];
        const own = await yui.post(word, { poll: { choices, durationSeconds: "3600" } });
        const post = await arrives(bob, word);
        expect((await bob.votes(post.id)).join() === "0,0", "a poll there", post);
        await bob.vote(post.id, 1);
        await yui.notes("VotePoll", {
          noteId: own.id,
          choices: [0],
          choicesVersion: own.poll.choicesVersion,
        });
        const counted = await until(async () => {
          const note = await yui.note(own.id);
          return note.poll.voterCount === "2" && note;
        });
        expect(!Number(counted.counters?.replyCount ?? 0), "a vote is no reply", counted);
        // The new counts go three minutes after the first vote. The voter's own is there at once.
        await until(async () => (await bob.votes(post.id)).join() === "1,1", 240);
        return counted.poll;
      });
      await line("posts", OUT, "a poll whose results are shown after voting", async () => {
        const word = mark("poll");
        const own = await yui.post(word, {
          poll: {
            choices: ["あ", "い"],
            durationSeconds: "300",
            resultsVisibility: "POLL_RESULTS_VISIBILITY_AFTER_VOTING",
          },
        });
        const post = await arrives(bob, word);
        await yui.notes("VotePoll", {
          noteId: own.id,
          choices: [0],
          choicesVersion: own.poll.choicesVersion,
        });
        // Longer than counts everybody may see would take; then the poll ends.
        await new Promise((after) => setTimeout(after, 200_000));
        expect((await bob.votes(post.id)).join() === "0,0", "no counts before the end");
        await until(async () => (await bob.votes(post.id)).join() === "1,0", 240);
        return bob.votes(post.id);
      });
      await line("posts", IN, "a poll", async () => {
        const word = mark("poll");
        const asked = await bob.post(word, { poll: ["あ", "い 🌇"] });
        const post = await arrives(yui, word);
        const choices = post.poll.choices.map((choice) => choice.text);
        expect(choices.join() === "あ,い 🌇" && !post.poll.closed, "the choices", post.poll);
        const { poll } = await yui.notes("VotePoll", {
          noteId: post.id,
          choices: [1],
          choicesVersion: post.poll.choicesVersion,
        });
        expect(poll.choices[1].votes === "1", "the vote shows at once", poll);
        await until(async () => (await bob.votes(asked.id)).join() === "0,1");
        expect(
          (await bob.timeline()).every((one) => !one.html?.includes("い 🌇")),
          "a vote is no post there",
        );
        // Mastodon tells the new counts three minutes after a vote, Misskey at once.
        const counted = await until(async () => {
          const now = (await yui.timeline()).find((note) => note.id === post.id)?.poll;
          return now && now.countedAt !== post.poll.countedAt && now;
        }, 240);
        expect(counted.choices[1].votes === "1", "counted once", counted);
        expect(!counted.voteUndelivered, "arrived", counted);
        return counted;
      });
      await line("posts", IN, "a quote", async () => {
        const word = mark("quote");
        const quoted = await bob.post(mark("quoted"));
        await bob.post(word, { quote: quoted.id });
        return (await arrives(yui, word)).text;
      });
    },

    async media() {
      await line("media", OUT, "a picture with its description", async () => {
        const word = mark("photo");
        const assetId = await yui.upload("ASSET_PURPOSE_NOTE_IMAGE", PHOTO);
        await yui.post(word, {
          assetIds: [assetId],
          attachmentDetails: [{ assetId, altText: "海のゆうやけ" }],
        });
        const post = await arrives(bob, word);
        const shown = await until(async () => (await bob.get(post.id)).files[0]);
        expect(shown.alt === "海のゆうやけ", "described", shown);
        const { status, bytes, headers } = await ask(shown.url);
        expect(status === 200 && bytes.length > 500, "the picture opens there", status);
        return { ...shown, type: headers["content-type"], bytes: bytes.length };
      });
      await line("media", OUT, "a video", async () => {
        const word = mark("clip");
        const assetId = await yui.upload("ASSET_PURPOSE_NOTE_VIDEO", CLIP);
        await yui.post(word, { assetIds: [assetId] });
        const post = await arrives(bob, word, 90);
        return until(async () => (await bob.get(post.id)).files[0]);
      });
      await line("media", IN, "a picture with its description", async () => {
        const word = mark("photo");
        await bob.post(word, { files: [{ file: PHOTO, alt: "海のゆうやけ" }] });
        const post = await arrives(yui, word);
        const [image] = post.remote.images;
        expect(image.alt === "海のゆうやけ", "described", image);
        const { status, headers } = await until(async () => {
          const answer = await ask(image.image.url);
          return answer.status === 200 && answer;
        });
        return { alt: image.alt, status, type: headers["content-type"] };
      });
      await line("media", IN, "a video", async () => {
        const word = mark("clip");
        await bob.post(word, { files: [{ file: CLIP, alt: "うみ" }] });
        const post = await arrives(yui, word);
        const [video] = post.remote.media;
        const { status, headers } = await until(async () => {
          const answer = await ask(video.url);
          return answer.status === 200 && answer;
        });
        return { ...video, status, type: headers["content-type"] };
      });
    },

    async audiences() {
      for (const [name, visibility] of [
        ["friends", "VISIBILITY_FRIENDS"],
        ["followers", "VISIBILITY_FOLLOWERS"],
        ["only me", "VISIBILITY_PRIVATE"],
      ]) {
        await line("audiences", OUT, `a note for ${name} does not leave`, async () => {
          const word = mark("mine");
          const note = await yui.post(`${word} ${bob.address}`, { visibility });
          const said = await stays(5, async () =>
            (await bob.postsOf(await thereOf(yui))).find((post) => post.html?.includes(word)),
          );
          const { status } = await ask(`https://${TOKULY}/ap/notes/${note.id}`, {
            headers: { accept: "application/activity+json" },
          });
          expect(status === 404, "its address answers 404", status);
          return said;
        });
      }
      await line("audiences", IN, "an unlisted post", async () => {
        const word = mark("unlisted");
        await bob.post(word, { to: "unlisted" });
        const post = await arrives(yui, word);
        const { entries = [] } = await ren.notes("GetGlobalTimeline");
        expect(
          !entries.some((entry) => entry.note?.text?.includes(word)),
          "in no timeline of everyone's",
          entries,
        );
        expect(
          !(await ren.timeline()).some((one) => one.text.includes(word)),
          "not at ren's, who does not follow",
          word,
        );
        return post.visibility;
      });
      await line(
        "audiences",
        IN,
        "a post for followers does not show, and is told to nobody",
        async () => {
          const word = mark("followers");
          await bob.post(`${word} ${yui.address}`, { to: "followers" });
          return stays(6, async () =>
            [...(await yui.timeline()), ...(await yui.told("note.remote_mention"))].find((one) =>
              JSON.stringify(one).includes(word),
            ),
          );
        },
      );
      await line(
        "audiences",
        IN,
        "a direct post does not show, and is told to nobody",
        async () => {
          const word = mark("direct");
          await bob.post(`${word} ${yui.address}`, { to: "direct", direct: await thereOf(yui) });
          return stays(6, async () =>
            [...(await yui.timeline()), ...(await yui.told("note.remote_mention"))].find((one) =>
              JSON.stringify(one).includes(word),
            ),
          );
        },
      );
    },

    async answers() {
      const word = mark("talk");
      const note = await yui.post(word);
      const there = await arrives(bob, word);
      const counters = async () => (await yui.note(note.id)).counters ?? {};
      await line("answers", IN, "bob likes the note", async () => {
        await bob.like(there.id);
        const counts = await until(async () => {
          const now = await counters();
          return Number(now.likeCount ?? now.likes ?? 0) === 1 && now;
        });
        const told = await until(async () => (await yui.told("note.remote_like"))[0]);
        return { counts, told: told.title };
      });
      await line("answers", IN, "bob takes the like back", async () => {
        await bob.unlike(there.id);
        return until(async () => {
          const now = await counters();
          return Number(now.likeCount ?? now.likes ?? 0) === 0 && "0 likes";
        });
      });
      await line("answers", IN, "bob boosts the note", async () => {
        await bob.boost(there.id);
        const counts = await until(async () => {
          const now = await counters();
          return Number(now.renoteCount ?? 0) === 1 && now;
        });
        const told = await until(async () => (await yui.told("note.remote_boost"))[0]);
        return { counts, told: told.title };
      });
      await line("answers", IN, "bob takes the boost back", async () => {
        await bob.unboost(there.id);
        return until(async () => Number((await counters()).renoteCount ?? 0) === 0 && "0 boosts");
      });
      let reply;
      await line("answers", IN, "bob answers the note", async () => {
        reply = await bob.post(`${yui.address} へんじ${word}`, { replyTo: there.id });
        const counts = await until(async () => {
          const now = await counters();
          return Number(now.remoteReplyCount ?? 0) === 1 && now;
        });
        const told = await until(async () => (await yui.told("note.remote_reply"))[0]);
        return { counts, told: `${told.title} / ${told.body}` };
      });
      await line("answers", IN, "bob deletes the answer", async () => {
        await bob.remove(reply.id);
        await until(async () => Number((await counters()).remoteReplyCount ?? 0) === 0);
        expect(
          (await yui.told("note.remote_reply")).length === 0,
          "the notice went with it",
          await yui.told("note.remote_reply"),
        );
        return "0 answers, no notice";
      });
      await line("answers", OUT, "yui answers their own note", async () => {
        const answer = mark("again");
        await yui.post(answer, { replyToId: note.id });
        const post = await until(async () =>
          (await bob.postsOf(await thereOf(yui))).find((one) => one.html?.includes(answer)),
        );
        expect(post.replyTo === there.id, "an answer to the first", post);
        return "in the thread";
      });
    },

    async edits() {
      await line(
        "edits",
        OUT,
        Server.title === "Misskey"
          ? "yui edits a note (Misskey keeps what it has)"
          : "yui edits a note",
        async () => {
          const word = mark("before");
          const note = await yui.post(word);
          const there = await arrives(bob, word);
          const after = mark("after");
          await yui.notes("EditNote", { noteId: note.id, text: after });
          if (Server.title === "Misskey") {
            await pause(6);
            const { html } = await bob.get(there.id);
            expect(html.includes(word), "as it was", html);
            return html;
          }
          const post = await until(async () => {
            const now = await bob.get(there.id);
            return now.html.includes(after) && now;
          });
          return { html: post.html, edited: post.edited };
        },
      );
      await line("edits", OUT, "yui deletes a note", async () => {
        const word = mark("away");
        const note = await yui.post(word);
        const there = await arrives(bob, word);
        await yui.notes("DeleteNote", { noteId: note.id });
        return until(async () =>
          bob.get(there.id).then(
            () => false,
            (error) => /404|NO_SUCH/.test(error.message) && "gone there",
          ),
        );
      });
      await line("edits", OUT, "yui narrows a note to friends", async () => {
        const word = mark("narrow");
        const note = await yui.post(word);
        const there = await arrives(bob, word);
        await yui.notes("SetNoteVisibility", { noteId: note.id, visibility: "VISIBILITY_FRIENDS" });
        return until(async () =>
          bob.get(there.id).then(
            () => false,
            (error) => /404|NO_SUCH/.test(error.message) && "gone there",
          ),
        );
      });
      if (Server.title === "Mastodon")
        await line("edits", IN, "bob edits a post", async () => {
          const word = mark("before");
          const post = await bob.post(word);
          await arrives(yui, word);
          const after = mark("after");
          await bob.edit(post.id, after);
          const shown = await arrives(yui, after);
          expect(shown.editedAt, "marked as edited", shown);
          return { text: shown.text, editedAt: shown.editedAt };
        });
      await line("edits", IN, "bob deletes a post", async () => {
        const word = mark("away");
        const post = await bob.post(word);
        await arrives(yui, word);
        await bob.remove(post.id);
        return until(
          async () => !(await yui.timeline()).some((one) => one.text.includes(word)) && "gone here",
        );
      });
    },

    async profile() {
      await line("profile", OUT, "yui changes name, bio, picture and header", async () => {
        const [avatarAssetId, bannerAssetId] = [
          await yui.upload("ASSET_PURPOSE_AVATAR", AVATAR),
          await yui.upload("ASSET_PURPOSE_BANNER", PHOTO),
        ];
        await yui.rpc("identity.v1.AccountService/UpdateProfile", {
          displayName: "ゆい☀",
          bio: "うみがすき\nhttps://example.org",
          avatarAssetId,
          bannerAssetId,
        });
        const there = await thereOf(yui);
        return until(async () => {
          const now = await bob.show(there);
          return now.name === "ゆい☀" && now.avatar && now.header && now.summary && now;
        }, 90);
      });
      await line("profile", IN, "bob changes name, text, picture and fields", async () => {
        await bob.profile({
          name: "ボブ :sunset:",
          about: "やまがすき",
          avatar: AVATAR,
          fields: [["サイト", "https://example.org"]],
        });
        return until(async () => {
          const now = await yui.find(bob.address);
          return now.displayName?.startsWith("ボブ") && now.avatar && now.fields?.length && now;
        }, 60);
      });
    },

    async blocks() {
      await line("blocks", OUT, "yui blocks eve", async () => {
        const there = await thereOf(yui, eve);
        await eve.follow(there);
        await until(async () => (await eve.relation(there)).following);
        const actorUrl = await actorOf(eve);
        await yui.federation("BlockRemoteAccount", { actorUrl });
        await until(async () => !(await eve.relation(there)).following);
        await eve.follow(there).catch(() => {});
        await pause(4);
        const is = await eve.relation(there);
        expect(!is.following, "a new follow is refused", is);
        await yui.federation("UnblockRemoteAccount", { actorUrl });
        return is;
      });
      await line("blocks", IN, "eve blocks ren", async () => {
        const actorUrl = await actorOf(eve);
        await ren.federation("FollowRemoteAccount", { actorUrl });
        await followedBy(ren, eve);
        const there = await thereOf(ren, eve);
        await eve.block(there);
        await until(
          async () => !(await ren.following()).some((one) => one.address === eve.address),
        );
        await pause(2); // The end of the follow and the block are two activities.
        const refused = await ren.federation("FollowRemoteAccount", { actorUrl }).then(
          () => "asked again",
          (error) => error.message,
        );
        await eve.unblock(there);
        await pause(3);
        await ren.federation("FollowRemoteAccount", { actorUrl });
        await followedBy(ren, eve);
        return `follow ended; a new one: ${refused.slice(-120)}; after the block follows again`;
      });
    },

    async moves() {
      await line("moves", IN, "an account moves", async () => {
        await yui.federation("FollowRemoteAccount", { actorUrl: await actorOf(moved) });
        await followedBy(yui, moved);
        await Server.move(moved, target);
        await followedBy(yui, target);
        const told = await until(async () => (await yui.told("note.remote_moved"))[0]);
        return {
          told: told.title,
          old: await yui.find(moved.address).then(
            ({ moved: gone, movedTo }) => ({ gone, movedTo }),
            (error) => error.message,
          ),
        };
      });
    },

    async suspensions() {
      await line("suspensions", IN, "the admin suspends an account", async () => {
        const word = mark("mine");
        await yui.federation("FollowRemoteAccount", { actorUrl: await actorOf(gone) });
        await followedBy(yui, gone);
        await gone.post(word);
        await arrives(yui, word);
        await admin.suspend(gone.id);
        await until(async () => !(await yui.timeline()).some((one) => one.text.includes(word)), 60);
        return {
          list:
            (await yui.following()).find((one) => one.address === gone.address) ??
            "no longer in the list",
          find: await yui.find(gone.address).then(
            (one) => one.followRefusal,
            (error) => error.message.slice(-160),
          ),
        };
      });
      await line("suspensions", IN, "the admin ends the suspension", async () => {
        await admin.unsuspend(gone.id);
        if (Server.title === "Misskey") {
          await pause(5);
          return {
            find: await yui.find(gone.address).then(
              (one) => one.followState ?? "not followed",
              (error) => error.message.slice(-160),
            ),
          };
        }
        await until(async () => {
          const one = (await yui.following()).find((other) => other.address === gone.address);
          return one && !one.followRefusal;
        }, 60);
        const word = mark("back");
        const [again] = [await gone.post(word)];
        await arrives(yui, word);
        return `followed as before, posts arrive (${again.uri})`;
      });
      await line("suspensions", OUT, "staff here suspend ren, and end it", async () => {
        const there = await thereOf(ren);
        await bob.follow(there);
        await until(async () => (await bob.relation(there)).following);
        const word = mark("seen");
        await ren.post(word);
        await arrives(bob, word);
        const staff = await tokulyStaff();
        await staff.rpc("admin.v1.UserAdminService/SuspendUser", {
          userId: ren.id,
          reason: "walk",
          permanent: true,
        });
        const during = await until(async () => {
          const now = await bob.show(there);
          const post = (await bob.timeline()).find((one) => one.html?.includes(word));
          return (
            (Server.title === "Misskey" || now.suspended || !post) && {
              suspended: now.suspended,
              post: !!post,
            }
          );
        });
        await staff.rpc("admin.v1.UserAdminService/UnsuspendUser", { userId: ren.id });
        const after = await until(async () => {
          const post = (await bob.timeline()).find((one) => one.html?.includes(word));
          return (
            post && {
              suspended: (await bob.show(there)).suspended,
              post: true,
              following: (await bob.relation(there)).following,
            }
          );
        }, 60);
        return { during, after };
      });
    },

    async locks() {
      await line(
        "locks",
        OUT,
        "kai locks the account: the notes are withdrawn, and nothing new leaves",
        async () => {
          const there = await thereOf(kai);
          await bob.follow(there);
          await until(async () => (await bob.relation(there)).following);
          const word = mark("open");
          await kai.post(word);
          await arrives(bob, word);
          await kai.rpc("social.v1.FollowService/UpdateFollowSettings", {
            settings: { locked: true },
          });
          await until(
            async () => !(await bob.postsOf(there)).some((one) => one.html?.includes(word)),
          );
          const after = mark("closed");
          await kai.post(after);
          await stays(5, async () =>
            (await bob.postsOf(there)).find((one) => one.html?.includes(after)),
          );
          // Who asks now waits; a decline and an approval reach the server that asked.
          const asks = async () => {
            await eve.follow(there);
            await until(async () => (await eve.relation(there)).asked);
            return until(
              async () =>
                (await kai.federation("ListRemoteFollowRequests")).requests?.find(
                  (one) => one.account.address === eve.address,
                )?.id,
            );
          };
          await kai.federation("RespondRemoteFollowRequest", { requestId: await asks() });
          await until(async () => !(await eve.relation(there)).asked);
          await kai.federation("RespondRemoteFollowRequest", {
            requestId: await asks(),
            approve: true,
          });
          const newly = await until(async () => {
            const is = await eve.relation(there);
            return is.following && is;
          });
          const lockedThere = (await bob.show(there)).locked;
          await kai.rpc("social.v1.FollowService/UpdateFollowSettings", {
            settings: { locked: false },
          });
          return { "a new follow, approved": newly, "shown as locked": lockedThere };
        },
      );
    },

    async keys() {
      await line(
        "keys",
        OUT,
        "rei replaces the key and turns federation off while the server is away, and the farewell is believed",
        async () => {
          const rei = await tokulyAccount(`rei${run}`, "れい");
          await rei.federation("UpdateFederationSettings", { enabled: true });
          const there = await thereOf(rei);
          await bob.follow(there);
          await until(async () => (await bob.relation(there)).following);
          const word = mark("farewell");
          await rei.post(word);
          await arrives(bob, word);
          const service = Server.title.toLowerCase();
          compose("stop", service);
          try {
            await rei.federation("RotateFederationKey");
            await rei.federation("UpdateFederationSettings", { enabled: false });
          } finally {
            compose("up", "-d", "--wait", "--no-deps", service);
          }
          return until(() => goneThere(there), 240);
        },
      );
      await line("keys", OUT, "yui replaces the key, and the next note is believed", async () => {
        await yui.federation("RotateFederationKey");
        const began = Date.now();
        const word = mark("newkey");
        await yui.post(word);
        // It waits ten minutes: Misskey says that it has the key before it has.
        await arrives(bob, word, 720);
        return `the next note arrives, after ${Math.round((Date.now() - began) / 1000)} s`;
      });
    },

    async reports() {
      await line("reports", OUT, "yui reports eve, and has it forwarded", async () => {
        const { id } = await yui.find(eve.address);
        const comment = mark("report");
        await yui.rpc("engagement.v1.ReportService/CreateReport", {
          subject: { type: "SUBJECT_TYPE_REMOTE_ACCOUNT", id },
          category: "REPORT_CATEGORY_SPAM",
          text: comment,
          forwardToRemote: true,
        });
        const report = await until(async () =>
          (await admin.reports()).find((one) => one.comment?.includes(comment)),
        );
        return report;
      });
      await line("reports", IN, "bob reports ren, and has it forwarded", async () => {
        await bob.report(await thereOf(ren), mark("report"), admin);
        return "sent; Tokuly takes no reports from other servers (acknowledged and dropped)";
      });
    },

    async away() {
      await line(
        "away",
        IN,
        "a post arrives although Tokuly was away when it was sent",
        async () => {
          const word = mark("late");
          compose("stop", "tokuly");
          try {
            await bob.post(word);
            await pause(5);
          } finally {
            compose("start", "tokuly");
            await until(
              async () => (await ask(`https://${TOKULY}/.well-known/nodeinfo`)).status === 200,
              90,
            );
          }
          await arrives(yui, word, 240);
          return "there after the start";
        },
      );
      await line(
        "away",
        OUT,
        "a note arrives although the server was away when it was sent",
        async () => {
          const service = Server.title.toLowerCase();
          const word = mark("late");
          compose("stop", service);
          try {
            await yui.post(word);
            await pause(12);
          } finally {
            compose("up", "-d", "--wait", "--no-deps", service);
          }
          await arrives(bob, word, 240);
          return "there after the start";
        },
      );
    },

    async server() {
      await line("server", OUT, "what it says the server of yui is", async () =>
        admin.server(TOKULY),
      );
    },

    async secure() {
      if (Server.title !== "Mastodon") return; // Misskey has no such mode.
      process.env.MASTODON_AUTHORIZED_FETCH = "true";
      compose("up", "-d", "--wait", "--no-deps", "mastodon", "mastodon-sidekiq");
      try {
        await line(
          "secure",
          IN,
          "nothing is read unsigned, and Tokuly reads an account nobody here knew",
          async () => {
            const [fresh] = await Server.accounts([`fresh${run}`]);
            const { headers } = await ask(
              `https://${Server.host}/.well-known/webfinger?resource=acct:${fresh.address.slice(1)}`,
            );
            const jrd = await ask(
              `https://${Server.host}/.well-known/webfinger?resource=acct:${fresh.address.slice(1)}`,
            );
            const self = jrd.json.links.find((link) => link.rel === "self").href;
            const unsigned = await ask(self, { headers: { accept: "application/activity+json" } });
            expect(unsigned.status === 401, "401 without a signature", unsigned.status);
            const found = await yui.find(fresh.address);
            await yui.federation("FollowRemoteAccount", { actorUrl: found.actorUrl });
            await followedBy(yui, fresh);
            const word = mark("secure");
            await fresh.post(word);
            await arrives(yui, word);
            return {
              unsigned: unsigned.status,
              type: headers["content-type"],
              found: found.address,
            };
          },
        );
      } finally {
        delete process.env.MASTODON_AUTHORIZED_FETCH;
        compose("up", "-d", "--wait", "--no-deps", "mastodon", "mastodon-sidekiq");
      }
    },

    async farewells() {
      await line("farewells", IN, "an account there is deleted", async () => {
        const word = mark("last");
        await yui
          .federation("FollowRemoteAccount", { actorUrl: await actorOf(eve) })
          .catch(() => {});
        await followedBy(yui, eve);
        await eve.post(word);
        await arrives(yui, word);
        await Server.erase(eve, admin);
        await until(
          async () => !(await yui.following()).some((one) => one.address === eve.address),
          90,
        );
        return {
          posts: (await yui.timeline()).filter((one) => one.text.includes(word)).length,
          find: await yui.find(eve.address).then(
            () => "still found",
            (error) => error.message.slice(-120),
          ),
        };
      });
      await line("farewells", OUT, "kai turns federation off", async () => {
        const there = await thereOf(kai);
        if (!(await bob.relation(there)).following) await bob.follow(there);
        await until(async () => (await bob.relation(there)).following);
        const word = mark("farewell");
        await kai.post(word);
        await arrives(bob, word);
        await kai.federation("UpdateFederationSettings", { enabled: false });
        return until(() => goneThere(there), 60);
      });
    },
  };

  for (const [name, step] of Object.entries(everything)) {
    if (steps.length && !steps.includes(name) && !(name === "follow" && needsFollow(steps)))
      continue;
    await step();
  }
}

/** Every step after the follows needs them. */
const needsFollow = (chosen) => chosen.some((step) => step !== "find");

let staff;
async function tokulyStaff() {
  staff ??= await tokulyAccount(`staff${Date.now().toString(36).slice(-5)}`, "スタッフ");
  compose("exec", "-T", "tokuly", "/tokuly", "promote-admin", staff.handle);
  return staff;
}

for (const [name, Server] of Object.entries(SERVERS)) {
  if (servers.length && !servers.includes(name)) continue;
  await walk(Server);
}
console.log(failed ? `${failed} lines failed` : "every line held");
process.exitCode = Math.min(failed, 100);
