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
  /** Seconds until an edit of a note just posted is there: a minute after the note, and some. */
  const AFTER_THE_NOTE = 90;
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
  /** An account there, or how its server says that it has none. Any other failure is one. */
  const shown = (id) =>
    bob.show(id).catch((error) => {
      if (/ 404 | 410 |NO_SUCH_USER/.test(error.message))
        return { gone: error.message.slice(-120) };
      throw error;
    });
  /** Whether a post is still there. */
  const isThere = (post) =>
    bob.get(post.id).then(
      () => true,
      (error) => {
        if (/404|NO_SUCH/.test(error.message)) return false;
        throw error;
      },
    );
  /** What is left there of an account here that said its farewell; false while it is still shown. */
  const goneThere = async (id) => {
    const now = await shown(id);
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

  /** Asks Tokuly's database. */
  const sql = (query) =>
    compose(
      ...["exec", "-T", "postgres", "psql", "-U", "tokuly", "-d", "tokuly", "-Atqc"],
      query,
    ).trim();
  /** What was sent for the account, in order: the kind, how it went, and when. */
  const sent = (account) =>
    sql(
      `SELECT kind || ' ' || status || ' ' || last_error || ' ' || to_char(COALESCE(completed_at, now()), 'HH24:MI:SS')
       FROM federation_deliveries WHERE user_id = '${account.id}' ORDER BY id`,
    ).split("\n");

  /** The same of what was said of one note. */
  const ofNote = (note) =>
    sql(
      `SELECT kind || ' ' || status || ' ' || last_error FROM federation_deliveries
       WHERE note_id = '${note.id}' ORDER BY id`,
    ).split("\n");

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
        // A minute after the follow, which that server may not be done with.
        await until(async () => !(await bob.relation(there)).followed, 90);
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
      await line("posts", IN, "a quote", async () => {
        const word = mark("quote");
        const quoted = await bob.post(mark("quoted"));
        await bob.post(word, { quote: quoted.id });
        return (await arrives(yui, word)).text;
      });
    },

    async polls() {
      const asks = (who, poll) =>
        who.post(mark("poll"), {
          poll: { choices: ["あ", "い 🌇", "う"], durationSeconds: "3600", ...poll },
        });
      const wordOf = (note) => note.text.split(" ")[0];
      const HIDDEN = "POLL_RESULTS_VISIBILITY_AFTER_END";
      const AFTER_VOTING = "POLL_RESULTS_VISIBILITY_AFTER_VOTING";
      const votesHere = (poll) => (poll.choices ?? []).map((choice) => Number(choice.votes ?? 0));
      /** The poll at `id` there once it has these votes, and what it was when it had not in time. */
      const countedThere = async (id, votes, seconds) => {
        let now;
        await until(async () => {
          now = await bob.poll(id);
          return now.votes.join() === votes;
        }, seconds).catch((error) => {
          throw new Error(`${votes} ${error.message}; it is ${short(now)}`);
        });
        return now;
      };
      const closedHere = async (id, seconds) =>
        until(async () => (await yui.poll(id)).closed, seconds);

      // Each waits for minutes, for counts or for an end: they go side by side.
      await Promise.all([
        line("polls", OUT, "one choice: voted in from both sides, counted, over", async () => {
          const own = await asks(yui, { durationSeconds: "300" });
          const post = await arrives(bob, wordOf(own));
          const before = await bob.poll(post.id);
          expect(before.votes.join() === "0,0,0" && !before.multiple, "a poll there", before);
          await bob.vote(post.id, 1);
          await ren.vote(own.id, own.poll, 0);
          const counted = await until(async () => {
            const note = await yui.note(own.id);
            return note.poll.voterCount === "2" && note;
          });
          expect(votesHere(counted.poll).join() === "1,1,0", "one each here", counted.poll);
          expect(!Number(counted.counters?.replyCount ?? 0), "a vote is no reply", counted);
          const twice = await bob.vote(post.id, 0).then(
            () => "taken there",
            (error) => error.message.match(/"code":"(\w+)"/)?.[1] ?? error.message.slice(-70),
          );
          // The new counts go three minutes after the first vote. The voter's own is there at once.
          const told = await countedThere(post.id, "1,1,0", 240);
          await closedHere(own.id, 180);
          const over = await until(async () => {
            const now = await bob.poll(post.id);
            return now.over && now;
          }, 60);
          expect(over.votes.join() === "1,1,0", "the same at the end", over);
          expect((await yui.poll(own.id)).voterCount === "2", "bob counts once", over);
          return { told, over, "a second vote": twice };
        }),
        line("polls", OUT, "several choices: voted in from both sides", async () => {
          const own = await asks(yui, { multiple: true });
          const post = await arrives(bob, wordOf(own));
          expect((await bob.poll(post.id)).multiple, "several may be picked", post);
          await bob.vote(post.id, 0, 2);
          await ren.vote(own.id, own.poll, 1, 2);
          const here = await until(async () => {
            const poll = await yui.poll(own.id);
            return votesHere(poll).join() === "1,1,2" && poll;
          });
          expect(here.voterCount === "2", "two people", here);
          return countedThere(post.id, "1,1,2", 240);
        }),
        ...[
          ["the end", HIDDEN],
          ["voting", AFTER_VOTING],
        ].map(([name, resultsVisibility]) =>
          line("polls", OUT, `results shown after ${name}: none there before the end`, async () => {
            const own = await asks(yui, { durationSeconds: "300", resultsVisibility });
            const post = await arrives(bob, wordOf(own));
            const first = await bob.poll(post.id);
            await ren.vote(own.id, own.poll, 0);
            await eve.vote((await eve.open(`https://${TOKULY}/ap/notes/${own.id}`)).id, 1);
            // Longer than counts everybody may see would take; then the poll ends.
            await pause(200);
            const before = await bob.poll(post.id);
            expect(before.votes[0] === 0, "ren's vote is not told", before);
            const after = await countedThere(post.id, "1,1,0", 240);
            return { first, before, after };
          }),
        ),
        line("polls", OUT, "voted in the moment it is posted", async () => {
          const own = await asks(yui, {});
          await ren.vote(own.id, own.poll, 0);
          return countedThere((await arrives(bob, wordOf(own))).id, "1,0,0", 270);
        }),
        line("polls", OUT, "a note with a poll is deleted", async () => {
          const own = await asks(yui, {});
          const post = await arrives(bob, wordOf(own));
          await bob.vote(post.id, 1);
          await until(async () => (await yui.poll(own.id)).voterCount === "1");
          await yui.notes("DeleteNote", { noteId: own.id });
          await until(() =>
            bob.get(post.id).then(
              () => false,
              (error) => /404|NO_SUCH/.test(error.message),
            ),
          );
          // The counts the vote queued are nobody's any more.
          await pause(200);
          const again = await bob.get(post.id).then(
            () => "back",
            () => undefined,
          );
          expect(!again, "it stays away", again);
          return "gone there, and stays so after its counts were due";
        }),
        line("polls", IN, "one choice: voted in from here, counted, over", async () => {
          const asked = await bob.post(mark("poll"), {
            poll: { choices: ["あ", "い 🌇"], seconds: 300 },
          });
          const post = await arrives(yui, asked.html.replace(/<[^>]*>/g, ""));
          const choices = post.poll.choices.map((choice) => choice.text);
          expect(choices.join() === "あ,い 🌇" && !post.poll.closed, "the choices", post.poll);
          const own = await yui.vote(post.id, post.poll, 1);
          expect(votesHere(own).join() === "0,1", "the vote shows at once", own);
          await countedThere(asked.id, "0,1", 30);
          await eve.vote(asked.id, 0);
          // Misskey answers 500 while another line deletes a post with a poll.
          const [seen] = await until(async () => [await bob.timeline()]);
          expect(
            seen.every((one) => !one.html?.includes("い 🌇")),
            "a vote is no post there",
            seen,
          );
          // Mastodon tells the new counts three minutes after a vote, Misskey at once.
          const told = await until(async () => {
            const now = await yui.poll(post.id);
            return votesHere(now).join() === "1,1" && now;
          }, 240);
          expect(!told.voteUndelivered, "arrived", told);
          await closedHere(post.id, 320);
          const late = await yui.vote(post.id, told, 0).then(
            () => "taken",
            (error) => error.message.match(/POLL_\w+/)?.[0] ?? error.message,
          );
          await pause(20);
          const over = await yui.poll(post.id);
          expect(votesHere(over).join() === "1,1", "the same at the end", over);
          return { told, over, "a vote after the end": late };
        }),
        line("polls", IN, "several choices: voted in from here", async () => {
          const asked = await bob.post(mark("poll"), {
            poll: { choices: ["あ", "い", "う"], multiple: true },
          });
          const post = await arrives(yui, asked.html.replace(/<[^>]*>/g, ""));
          expect(post.poll.multiple, "several may be picked", post.poll);
          await yui.vote(post.id, post.poll, 0, 2);
          const there = await countedThere(asked.id, "1,0,1", 30);
          const told = await until(async () => {
            const now = await yui.poll(post.id);
            return now.countedAt !== post.poll.countedAt && now;
          }, 240);
          expect(votesHere(told).join() === "1,0,1", "counted once", told);
          return { there, told };
        }),
        line("polls", IN, "a post with a poll is deleted", async () => {
          const asked = await bob.post(mark("poll"), { poll: { choices: ["あ", "い"] } });
          const post = await arrives(yui, asked.html.replace(/<[^>]*>/g, ""));
          await yui.vote(post.id, post.poll, 0);
          await countedThere(asked.id, "1,0", 30);
          await bob.remove(asked.id);
          return until(() =>
            yui.poll(post.id).then(
              () => false,
              (error) => error.message.slice(-90),
            ),
          );
        }),
        Server.title === "Mastodon" &&
          line("polls", IN, "results hidden until the end", async () => {
            const asked = await bob.post(mark("poll"), {
              poll: { choices: ["あ", "い"], seconds: 300, hidden: true },
            });
            const post = await arrives(yui, asked.html.replace(/<[^>]*>/g, ""));
            await eve.vote(asked.id, 0);
            const before = await yui.vote(post.id, post.poll, 1);
            expect(!before.resultsVisible, "the results are for later", before);
            await pause(200);
            const still = await yui.poll(post.id);
            expect(!still.resultsVisible, "still for later", still);
            const after = await until(async () => {
              const now = await yui.poll(post.id);
              return votesHere(now).join() === "1,1" && now;
            }, 240);
            return { before, after };
          }),
      ]);

      const service = Server.title.toLowerCase();
      if (Server.title === "Mastodon") {
        // Misskey has no edits.
        await line("polls", IN, "the choices change before the vote", async () => {
          const word = mark("poll");
          const asked = await bob.post(word, { poll: { choices: ["あ", "い"] } });
          const post = await arrives(yui, word);
          await bob.edit(asked.id, word, { choices: ["い", "あ"] });
          const now = await until(async () => {
            const poll = await yui.poll(post.id);
            return poll.choices[0].text === "い" && poll;
          });
          const refused = await yui.vote(post.id, post.poll, 0).then(
            () => "taken",
            (error) => error.message,
          );
          expect(refused.includes("POLL_CHANGED"), "refused", refused);
          await yui.vote(post.id, now, 0);
          return { refused: "POLL_CHANGED", again: await countedThere(asked.id, "1,0", 30) };
        });
        await line("polls", IN, "the choices change while the vote is on its way", async () => {
          const word = mark("poll");
          const asked = await bob.post(word, { poll: { choices: ["あ", "い"] } });
          const post = await arrives(yui, word);
          compose("stop", service);
          try {
            await yui.vote(post.id, post.poll, 0);
            await pause(30); // Tried after 5 and 25 s; the next time is after 105.
          } finally {
            compose("up", "-d", "--wait", "--no-deps", service);
          }
          await bob.edit(asked.id, word, { choices: ["う", "え"] });
          const changed = await until(async () => {
            const poll = await yui.poll(post.id);
            return poll.choices[0].text === "う" && poll;
          }, 60);
          expect(!changed.myChoices?.length, "the vote is forgotten here", changed);
          await pause(110);
          const there = await bob.poll(asked.id);
          expect(there.votes.join() === "0,0", "nothing arrived for the old choice", there);
          await yui.vote(post.id, changed, 1);
          return { there, again: await countedThere(asked.id, "0,1", 30) };
        });
      }
      await line(
        "polls",
        OUT,
        "the server was away when it was asked, and hears the counts before the poll",
        async () => {
          compose("stop", service);
          let own;
          try {
            own = await asks(yui, { durationSeconds: "300" });
            await ren.vote(own.id, own.poll, 0);
            await pause(110); // Tried after 5, 25 and 105 s; the next time is after 425.
          } finally {
            compose("up", "-d", "--wait", "--no-deps", service);
          }
          const find = async () =>
            (await bob.postsOf(await thereOf(yui))).find((one) => one.html?.includes(wordOf(own)));
          await closedHere(own.id, 300);
          await pause(20);
          const early = await find();
          const atTheEnd = early ? await bob.poll(early.id) : "not there yet";
          const post = await until(find, 240);
          const first = await bob.poll(post.id);
          // The counts wait for the poll, and a minute more. What is right must stay so when the poll comes late.
          if (early) await pause(130);
          return { atTheEnd, first, finally: await countedThere(post.id, "1,0,0", 100) };
        },
      );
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
            await pause(AFTER_THE_NOTE);
            const { html } = await bob.get(there.id);
            expect(html.includes(word), "as it was", html);
            return html;
          }
          const post = await until(async () => {
            const now = await bob.get(there.id);
            return now.html.includes(after) && now;
          }, AFTER_THE_NOTE);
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
      await line("edits", OUT, "yui deletes a note as soon as it was sent", async () => {
        const word = mark("slip");
        const note = await yui.post(word);
        const log = (kind) =>
          sql(
            `SELECT to_char(sent_at, 'HH24:MI:SS') || ' ' || status FROM federation_deliveries
             WHERE note_id = '${note.id}' AND kind = '${kind}' AND sent_at IS NOT NULL`,
          );
        const left = async () =>
          (await bob.postsOf(await thereOf(yui))).some((one) => one.html?.includes(word));
        const create = await until(() => log("create"));
        await yui.notes("DeleteNote", { noteId: note.id });
        const first = await until(() => log("delete"));
        await pause(5);
        const between = await left();
        // Once more when the server is done with the note, three minutes after it.
        const second = await until(() => /delivered/.test(log("delete")) && log("delete"), 240);
        await pause(10);
        expect(!(await left()), "not there", { create, first, second });
        return { create, first, "there after the first": between, second };
      });
      await line("edits", OUT, "yui makes a note for friends public", async () => {
        const word = mark("opened");
        const note = await yui.post(word, { visibility: "VISIBILITY_FRIENDS" });
        const has = async () =>
          (await bob.postsOf(await thereOf(yui))).filter((one) => one.html?.includes(word));
        await pause(10);
        expect((await has()).length === 0, "not there while it is for friends", await has());
        await yui.notes("SetNoteVisibility", { noteId: note.id, visibility: "VISIBILITY_PUBLIC" });
        await until(async () => (await has()).length > 0);
        await pause(10);
        const posts = await has();
        expect(posts.length === 1, "there once", posts);
        return posts[0].html;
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
      await line("edits", OUT, "yui narrows a note and opens it again: another post", async () => {
        const word = mark("back");
        const note = await yui.post(word);
        const first = await arrives(bob, word);
        const show = (visibility) =>
          yui.notes("SetNoteVisibility", { noteId: note.id, visibility });
        await show("VISIBILITY_FRIENDS");
        await until(async () => !(await isThere(first)));
        await show("VISIBILITY_PUBLIC");
        const again = await arrives(bob, word);
        expect(again.id !== first.id, "another one", again);
        // The first is told once more that it is gone, and that does not end the second.
        await until(() => ofNote(note).every((one) => !/ (pending|retrying)\b/.test(one)), 290);
        await pause(10);
        expect(!(await isThere(first)) && (await isThere(again)), "the second alone", again);
        await bob.like(again.id);
        const liked = await until(async () => {
          const now = (await yui.note(note.id)).counters ?? {};
          return Number(now.likeCount ?? now.likes ?? 0) === 1 && "1 like here";
        });
        return { uri: again.uri, liked, sent: ofNote(note) };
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

      // An account moves once: every line has its own (Mastodon passes over a second move of one for a week, Tokuly
      // allows one in thirty days).
      const names = ["new", "shy", "fickle", "leaver", "lost", "heir"];
      const [fresh, shy, fickle, leaver, lost, heir] = await Server.accounts(
        names.map((name) => `${name}${run}`),
      );
      await shy.profile({ name: "しずか", locked: true });
      const mover = async (name, displayName) => {
        const account = await tokulyAccount(`${name}${run}`, displayName);
        await account.federation("UpdateFederationSettings", { enabled: true });
        return account;
      };
      /** As its address is typed in Japanese. */
      const typed = (account) => `@${account.handle}@${TOKULY_SHOWN}`;
      const refusal = (asking) =>
        asking.then(
          () => {
            throw new Error("it was not refused");
          },
          (error) =>
            error.message
              .match(/"code":"([A-Z_]+)"|: 4\d\d ([A-Z_]{4,}) /)
              ?.slice(1)
              .find(Boolean) ?? error.message.slice(-200),
        );
      const follows = async (who, id) => {
        await who.follow(id);
        await until(async () => (await who.relation(id)).following);
      };
      const goesTo = async (id, to, seconds) =>
        until(async () => (await bob.show(id)).movedTo === to, seconds);

      // From here to there. The account of the first line is the one of the lines after it.
      const ume = await mover("ume", "うめ");
      const umeThere = await thereOf(ume);
      const words = { before: mark("before"), away: mark("away") };
      let edited;
      let deleted;
      await line("moves", OUT, "ume moves once the account there names ume", async () => {
        await follows(bob, umeThere);
        await ren.follow(ume);
        edited = await ume.post(words.before);
        deleted = await ume.post(words.away);
        await arrives(bob, words.away);
        const refused = [];
        const { actorUrl } = await yui.find(fresh.address);
        for (const address of [fresh.address, actorUrl])
          refused.push(await refusal(ume.moveTo(address)));
        expect(
          refused.every((why) => /NOT_LINKED/.test(why)),
          "not linked",
          refused,
        );
        const alias = await fresh.names(typed(ume));
        const actor = sql(`SELECT actor_id FROM federation_accounts WHERE user_id = '${ume.id}'`);
        expect(
          [alias].flat().some((uri) => uri.endsWith(actor) && uri.includes(TOKULY)),
          "it names ume's actor",
          alias,
        );
        // Mastodon goes on serving an account as it was last read for three minutes (`render_with_cache`).
        const named = Date.now();
        await until(
          () => ume.federation("CheckMoveTarget", { account: fresh.address }).then(() => true),
          240,
        );
        const after = `${Math.round((Date.now() - named) / 1000)} s after it was named`;
        const { settings } = await ume.moveTo(actorUrl);
        return { refused, alias, movedTo: settings.movedTo.address, after };
      });
      await line(
        "moves",
        OUT,
        "the account there names the one here by its actor's URL",
        async () => {
          const url = `https://${TOKULY}/ap/users/${sql(
            `SELECT actor_id FROM federation_accounts WHERE user_id = '${ume.id}'`,
          )}`;
          // Their servers take an address alone: what each says to a URL is all there is to see.
          return Promise.resolve()
            .then(() => lost.names(url))
            .then(
              (alias) => ({ taken: alias }),
              (error) => ({ "not taken there": error.message.slice(-200) }),
            );
        },
      );
      await line("moves", OUT, "ume's profile there says where ume went", async () => {
        await goesTo(umeThere, fresh.id, 60);
        return { movedTo: fresh.address, sent: sent(ume) };
      });
      await line("moves", OUT, "bob there follows the new account by himself", async () => {
        await until(async () => (await bob.relation(fresh.id)).following, 60);
        if (Server.title === "Mastodon")
          await until(async () => !(await bob.relation(umeThere)).following, 60);
        else {
          await Server.promoteFollows(admin);
          await pause(10);
        }
        return {
          new: (await bob.relation(fresh.id)).following,
          old: (await bob.relation(umeThere)).following,
          "ume's followers here": (await ume.followers()).map((one) => one.address),
        };
      });
      await line("moves", OUT, "ren here follows the new account in ume's place", async () => {
        await followedBy(ren, fresh);
        await until(async () => (await ren.follows(ume)) === "NONE");
        return (await ren.told("note.remote_moved"))[0]?.title;
      });
      await line("moves", OUT, "eve there cannot follow ume any more", async () => {
        const first = await eve.follow(umeThere).then(
          () => "asked",
          (error) => error.message.slice(-160),
        );
        // Mastodon does not even ask. A server that has not heard of the move does.
        if (Server.title === "Mastodon") {
          Server.forgetMove(umeThere);
          await eve.follow(umeThere);
        }
        await until(() => sent(ume).some((one) => one.startsWith("reject delivered")), 60);
        const now = await until(async () => {
          const is = await eve.relation(umeThere);
          return !is.asked && is;
        }, 60);
        expect(!now.following, "not followed", now);
        if (Server.title === "Mastodon") {
          Server.rememberMove(umeThere, fresh);
        }
        return { first, now };
      });
      await line("moves", OUT, "ume's notes after the move", async () => {
        const quiet = mark("friends");
        await ume.post(quiet, { visibility: "VISIBILITY_FRIENDS" });
        const open = await refusal(ume.post(mark("open")));
        expect(/ACCOUNT_MOVED/.test(open), "nothing new for everyone", open);
        const after = mark("after");
        await ume.notes("EditNote", { noteId: edited.id, text: after });
        await ume.notes("DeleteNote", { noteId: deleted.id });
        const posts = await until(async () => {
          const now = (await bob.postsOf(umeThere)).map((post) => post.html);
          return (
            !now.some((html) => html.includes(words.away)) &&
            (Server.title === "Misskey" || now.some((html) => html.includes(after))) &&
            now
          );
        }, 120);
        await pause(10);
        expect(!JSON.stringify(await bob.postsOf(umeThere)).includes(quiet), "nothing new", posts);
        return { open, posts };
      });
      // With Mastodon nobody there follows ume any more: every server that knows the account is told, not only followers'.
      await line("moves", OUT, "ume takes the move back", async () => {
        await ume.undoMove();
        await goesTo(umeThere, undefined, 60);
        const is = await bob.relation(fresh.id);
        expect(is.following, "bob stays with the new account", is);
        await follows(eve, umeThere);
        return { "bob follows the new one": is.following, "eve can follow ume": true };
      });

      await line("moves", OUT, "kiku moves to a locked account", async () => {
        const kiku = await mover("kiku", "きく");
        const there = await thereOf(kiku);
        await follows(bob, there);
        await ren.follow(kiku);
        await shy.names(typed(kiku));
        await kiku.moveTo(shy.address);
        const waiting = await until(async () =>
          (await ren.following()).find(
            (one) =>
              one.address === shy.address && one.followState === "REMOTE_FOLLOW_STATE_PENDING",
          ),
        );
        await until(async () => (await ren.follows(kiku)) === "NONE");
        const asking = await until(async () => {
          const all = (await shy.requests()).map((one) => one.address);
          return all.some((address) => address.startsWith(`@${ren.handle}@`)) && all;
        });
        await until(async () => {
          const is = await bob.relation(shy.id);
          return is.asked || is.following;
        }, 60);
        return {
          "ren here": waiting.followState,
          "asking there": asking,
          "bob there": { new: await bob.relation(shy.id), old: await bob.relation(there) },
        };
      });

      await line(
        "moves",
        OUT,
        "the account there names nobody any more before the move is sent",
        async () => {
          const ran = await mover("ran", "らん");
          const there = await thereOf(ran);
          await follows(bob, there);
          await fickle.names(typed(ran));
          // The job that sends it is on time as a rule. Here it is late, by more than the three minutes in which
          // Mastodon serves what it said before.
          const late = Server.title === "Mastodon" ? 200 : 60;
          sql(`
            CREATE OR REPLACE FUNCTION walk_hold() RETURNS trigger LANGUAGE plpgsql AS
              $$ BEGIN NEW.run_at := now() + interval '${late} seconds'; RETURN NEW; END $$;
            CREATE TRIGGER walk_hold BEFORE INSERT ON graphile_worker._private_jobs
              FOR EACH ROW WHEN (NEW.key = 'federation.send_move:${ran.id}') EXECUTE FUNCTION walk_hold()`);
          try {
            await ran.moveTo(fickle.address);
          } finally {
            sql(
              "DROP TRIGGER walk_hold ON graphile_worker._private_jobs; DROP FUNCTION walk_hold()",
            );
          }
          await goesTo(there, fickle.id, 40);
          await fickle.namesNobody();
          const told = await until(
            async () => (await ran.told("federation.move_failed"))[0],
            late + 60,
          ).catch((error) => {
            throw new Error(`${error.message}; sent: ${sent(ran).join(", ")}`);
          });
          await goesTo(there, undefined, 60);
          await pause(10);
          const log = sent(ran);
          expect(!log.some((one) => one.startsWith("move ")), "no Move was sent", log);
          return {
            told: told.title,
            sent: log,
            bob: { new: await bob.relation(fickle.id), old: await bob.relation(there) },
          };
        },
      );

      await line(
        "moves",
        OUT,
        "the server was away when fuji moved to ume's neighbour here",
        async () => {
          const fuji = await mover("fuji", "ふじ");
          const sumi = await mover("sumi", "すみ");
          const there = await thereOf(fuji);
          await follows(bob, there);
          await sumi.names(fuji.address);
          const service = Server.title.toLowerCase();
          compose("stop", service);
          try {
            await fuji.moveTo(`@${sumi.handle}@${TOKULY_SHOWN}`);
            await until(() => sent(fuji).some((one) => /^update_actor retrying/.test(one)));
          } finally {
            compose("up", "-d", "--wait", "--no-deps", service);
          }
          const sumiThere = await until(() => thereOf(sumi));
          await until(async () => (await bob.relation(sumiThere)).following, 400);
          // Misskey goes by the Update alone; the Move comes a minute after it.
          await until(() => sent(fuji).some((one) => one.startsWith("move delivered")), 240);
          await goesTo(there, sumiThere, 60);
          const [update, move] = sql(
            `SELECT kind || ' ' || to_char(completed_at, 'HH24:MI:SS') || ' after ' || attempt_count
           FROM federation_deliveries WHERE user_id = '${fuji.id}' AND status = 'delivered'
             AND (kind = 'move' OR activity ->> 'type' = 'Update' AND attempt_count > 1)
           ORDER BY completed_at`,
          ).split("\n");
          expect(
            update.startsWith("update_actor") && move?.startsWith("move"),
            "the Update came first",
            sent(fuji),
          );
          return { update, move };
        },
      );

      await line("moves", OUT, "kei replaces the key and moves at once", async () => {
        const kei = await mover("kei", "けい");
        const there = await thereOf(kei);
        await follows(bob, there);
        await heir.names(typed(kei));
        const began = Date.now();
        const since = () => `${Math.round((Date.now() - began) / 1000)} s`;
        const saw = {};
        try {
          await kei.federation("RotateFederationKey");
          await kei.moveTo(heir.address);
          // The key goes ahead at once; what is signed with it waits ten minutes, the move as well.
          await goesTo(there, heir.id, 780);
          saw["moved there"] = since();
          await until(async () => (await bob.relation(heir.id)).following, 120);
          saw["bob follows the new one"] = since();
        } catch (error) {
          throw new Error(
            `${error.message}; saw ${JSON.stringify(saw)}; sent: ${sent(kei).join(", ")}`,
          );
        }
        return { ...saw, sent: sent(kei) };
      });

      // From there to here.
      await line("moves", IN, "an account there moves here once ayu names it", async () => {
        const ayu = await mover("ayu", "あゆ");
        const { actorUrl, profileUrl } = await yui.find(leaver.address);
        await thereOf(ayu); // Its server knows ayu as naming nobody.
        await yui.federation("FollowRemoteAccount", { actorUrl });
        await followedBy(yui, leaver);
        await follows(bob, leaver.id);
        const yuiThere = await thereOf(yui, leaver);
        await follows(leaver, yuiThere);
        const refused = await refusal(Promise.resolve().then(() => leaver.moveTo(typed(ayu))));
        for (const name of [leaver.address, actorUrl, profileUrl]) await ayu.names(name);
        const { settings } = await ayu.federation("GetMoveSettings", {});
        expect(settings.aliases?.length === 1, "one account, however it is named", settings);
        await leaver.moveTo(typed(ayu));
        const followers = await until(async () => {
          const all = (await ayu.followers()).map((one) => one.address);
          return all.includes(bob.address) && all;
        }, 90);
        await until(async () => (await yui.follows(ayu)) === "FOLLOWING", 90);
        await until(
          async () => !(await yui.following()).some((one) => one.address === leaver.address),
        );
        // Not in yui's list at once: an account that moved is nobody's follower.
        const fell = () =>
          sql(`SELECT count(*) FROM federation_followers
               WHERE user_id = '${yui.id}' AND actor_uri = '${actorUrl}'`) === "1";
        const own = { "at once": fell() };
        if (Server.title === "Misskey") {
          await Server.promoteFollows(admin);
          await until(() => !fell(), 60);
          own["after what waits a day was done"] = fell();
        }
        return {
          refused,
          followers,
          bob: {
            new: await bob.relation(await thereOf(ayu)),
            old: await bob.relation(leaver.id),
          },
          "yui was told": (await yui.told("note.remote_moved")).map((one) => one.title),
          "the old account follows yui": own,
        };
      });
      await line("moves", IN, "an account there moves to a locked one here", async () => {
        const tae = await mover("tae", "たえ");
        await tae.rpc("social.v1.FollowService/UpdateFollowSettings", {
          settings: { locked: true },
        });
        await ren.federation("FollowRemoteAccount", { actorUrl: await actorOf(lost) });
        await followedBy(ren, lost);
        await follows(bob, lost.id);
        await tae.names(lost.address);
        await lost.moveTo(typed(tae));
        const asking = await until(async () => {
          const { requests = [] } = await tae.federation("ListRemoteFollowRequests", {});
          return requests.length && requests.map((one) => one.account.address);
        }, 90);
        await until(async () => (await ren.follows(tae)) === "REQUESTED", 90);
        const [ofBob] = (await tae.federation("ListRemoteFollowRequests", {})).requests;
        expect(ofBob.account.address === bob.address, "bob asks", asking);
        return {
          "asking from there": asking,
          "ren here": await ren.follows(tae),
          "bob there": await bob.relation(await thereOf(tae)),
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

    /** What was told to a server that has nothing of the account but the account itself, and so its key. */
    async known() {
      /** An account here that bob followed and stopped following before it wrote anything. */
      const leftBehind = async (name, shown) => {
        const account = await tokulyAccount(`${name}${run}`, shown);
        await account.federation("UpdateFederationSettings", { enabled: true });
        const there = await thereOf(account);
        await bob.follow(there);
        await until(async () => (await bob.relation(there)).following);
        await bob.unfollow(there);
        await until(async () => !(await account.followers()).length);
        return { account, there };
      };
      /** The farewell is believed there. It waits like a note. */
      const isGone = (there) =>
        until(async () => {
          const now = await shown(there);
          return (now.gone || now.suspended) && now;
        }, 780);
      /** A note that names bob is believed there. It waits ten minutes after a replaced key. */
      const believed = async (account) => {
        const word = mark("named");
        const began = Date.now();
        await account.post(`${word} ${bob.address}`);
        await until(
          async () =>
            (await bob.postsOf(await thereOf(account))).find((one) => one.html?.includes(word)),
          780,
        ).catch((error) => {
          throw new Error(`${error.message}; sent: ${sent(account).join(", ")}`);
        });
        return `after ${Math.round((Date.now() - began) / 1000)} s`;
      };

      const service = Server.title.toLowerCase();
      let isBack;
      const back = new Promise((resolve) => {
        isBack = resolve;
      });
      await Promise.all([
        line(
          "known",
          OUT,
          "sora, no longer followed, replaces the key and turns federation off and on while the server is away",
          async () => {
            try {
              const { account } = await leftBehind("sora", "そら");
              compose("stop", service);
              try {
                await account.federation("RotateFederationKey");
                await account.federation("UpdateFederationSettings", { enabled: false });
                await account.federation("UpdateFederationSettings", { enabled: true });
              } finally {
                compose("up", "-d", "--wait", "--no-deps", service);
              }
              isBack();
              return { "a note arrives": await believed(account), sent: sent(account) };
            } finally {
              isBack();
            }
          },
        ),
        line("known", OUT, "mio, no longer followed, replaces the key and names bob", async () => {
          await back;
          const { account, there } = await leftBehind("mio", "みお");
          await account.federation("RotateFederationKey");
          const arrived = await believed(account);
          await account.federation("UpdateFederationSettings", { enabled: false });
          const farewell = await isGone(there);
          return { "a note arrives": arrived, farewell, sent: sent(account) };
        }),
        line(
          "known",
          OUT,
          "nao, no longer followed, replaces the key and turns federation off",
          async () => {
            await back;
            const { account, there } = await leftBehind("nao", "なお");
            await account.federation("RotateFederationKey");
            await until(async () => sent(account).some((one) => one.startsWith("update_actor d")));
            await account.federation("UpdateFederationSettings", { enabled: false });
            return { farewell: await isGone(there), sent: sent(account) };
          },
        ),
        line("known", OUT, "staff here suspend haru, who is no longer followed", async () => {
          await back;
          const { account, there } = await leftBehind("haru", "はる");
          const admins = await tokulyStaff();
          await admins.rpc("admin.v1.UserAdminService/SuspendUser", {
            userId: account.id,
            reason: "walk",
            permanent: true,
          });
          await until(async () => sent(account).some((one) => one.startsWith("update_actor d")));
          if (Server.title === "Mastodon")
            await until(async () => (await bob.show(there)).suspended);
          // Misskey does not know the word.
          return { suspended: (await bob.show(there)).suspended, sent: sent(account) };
        }),
      ]);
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
      await line(
        "away",
        OUT,
        "yui narrows, edits and opens a note while the server is away: another post",
        async () => {
          const before = mark("before");
          const note = await yui.post(before);
          const there = await arrives(bob, before);
          const after = mark("after");
          const service = Server.title.toLowerCase();
          compose("stop", service);
          try {
            const show = (visibility) =>
              yui.notes("SetNoteVisibility", { noteId: note.id, visibility });
            await show("VISIBILITY_FRIENDS");
            await until(() => ofNote(note).some((one) => one.startsWith("delete ")));
            await yui.notes("EditNote", { noteId: note.id, text: after });
            await show("VISIBILITY_PUBLIC");
            await until(() => ofNote(note).filter((one) => one.startsWith("create ")).length === 2);
          } finally {
            compose("up", "-d", "--wait", "--no-deps", service);
          }
          await until(() => ofNote(note).every((one) => !/ (pending|retrying)\b/.test(one)), 290);
          const { html } = await arrives(bob, after);
          await until(async () => !(await isThere(there)));
          return { html, sent: ofNote(note) };
        },
      );
      await line(
        "away",
        OUT,
        "ren stops following bob and follows again while the server is away",
        async () => {
          const actorUrl = await actorOf(bob);
          const there = await thereOf(ren);
          await ren.federation("FollowRemoteAccount", { actorUrl });
          await followedBy(ren, bob);
          await until(async () => (await bob.relation(there)).followed);
          const service = Server.title.toLowerCase();
          compose("stop", service);
          try {
            await ren.federation("UnfollowRemoteAccount", { actorUrl });
            await pause(5);
            await ren.federation("FollowRemoteAccount", { actorUrl });
          } finally {
            compose("up", "-d", "--wait", "--no-deps", service);
          }
          await until(() => sent(ren).every((one) => !/ (pending|retrying)\b/.test(one)), 290);
          await followedBy(ren, bob);
          await pause(10);
          const relation = await bob.relation(there);
          expect(relation.followed, "ren follows bob there", relation);
          return sent(ren).slice(-3);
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

    /** The last step: it ends every follow between the two servers. */
    async suspended() {
      const federates = async (name, shown) => {
        const account = await tokulyAccount(`${name}${run}`, shown);
        await account.federation("UpdateFederationSettings", { enabled: true });
        const there = await thereOf(account);
        await bob.follow(there);
        await until(async () => (await bob.relation(there)).following);
        const word = mark(name);
        const note = await account.post(word);
        return { account, there, note, shown: await arrives(bob, word) };
      };
      const aki = await federates("aki", "あき");
      const nagi = await federates("nagi", "なぎ");
      const before = mark("before");
      const kept = await aki.account.post(before);
      const keptThere = await arrives(bob, before);
      const after = mark("after");
      const admins = await tokulyStaff();
      const decide = (policy) =>
        admins.rpc("federation.v1.FederationAdminService/SetInstancePolicy", {
          host: Server.host,
          policy: `INSTANCE_POLICY_${policy}`,
          reason: "walk",
        });
      await decide("SUSPEND");
      try {
        await line(
          "suspended",
          OUT,
          "staff here suspend the server, and nagi turns federation off",
          async () => {
            await nagi.account.federation("UpdateFederationSettings", { enabled: false });
            return { ...(await until(() => goneThere(nagi.there), 60)), sent: sent(nagi.account) };
          },
        );
        await line(
          "suspended",
          OUT,
          "aki replaces the key meanwhile and deletes a note, which that server cannot check yet",
          async () => {
            await aki.account.federation("RotateFederationKey");
            await until(() => sent(aki.account).some((one) => one.startsWith("update_actor c")));
            await aki.account.notes("DeleteNote", { noteId: aki.note.id });
            await until(() => ofNote(aki.note).some((one) => one.startsWith("delete owed")));
            await pause(10);
            return { "still there": await isThere(aki.shown), sent: sent(aki.account) };
          },
        );
        await line(
          "suspended",
          OUT,
          "aki edits another note meanwhile, and nothing goes",
          async () => {
            await aki.account.notes("EditNote", { noteId: kept.id, text: after });
            await until(() => ofNote(kept).some((one) => one.startsWith("update owed")));
            return ofNote(kept);
          },
        );
      } finally {
        await decide("UNSPECIFIED");
      }
      // What tells it runs once an hour.
      sql(
        `SELECT graphile_worker.add_job('federation.housekeeping', '{}'::json,
           queue_name := 'federation.housekeeping', job_key := 'federation.housekeeping')`,
      );
      await Promise.all([
        line(
          "suspended",
          OUT,
          "the server is let back, hears of aki's key, and the note is gone",
          async () => {
            const began = Date.now();
            await until(async () => !(await isThere(aki.shown)), 780).catch((error) => {
              throw new Error(`${error.message}; sent: ${sent(aki.account).join(", ")}`);
            });
            return {
              after: `${Math.round((Date.now() - began) / 1000)} s`,
              sent: sent(aki.account),
            };
          },
        ),
        line(
          "suspended",
          OUT,
          Server.title === "Misskey"
            ? "the server is told of the edit it missed (Misskey keeps the text it has)"
            : "the server is told of the edit it missed",
          async () => {
            await until(() => ofNote(kept).some((one) => one.startsWith("update delivered")), 780);
            const reads = Server.title === "Misskey" ? before : after;
            const { html } = await until(async () => {
              const now = await bob.get(keptThere.id);
              return now.html.includes(reads) && now;
            });
            return { html, sent: ofNote(kept) };
          },
        ),
        line("suspended", OUT, "bob follows aki again, and the next note is believed", async () => {
          await until(() => sent(aki.account).some((one) => one.startsWith("update_actor d")), 90);
          await bob.unfollow(aki.there);
          await until(async () => !(await bob.relation(aki.there)).following);
          await bob.follow(aki.there);
          // The answer waits like a note, and Mastodon takes no note of somebody it knows no follower of (#2976).
          await until(async () => (await bob.relation(aki.there)).following, 780);
          const word = mark("again");
          await aki.account.post(word);
          await arrives(bob, word);
          return sent(aki.account);
        }),
      ]);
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
/** Someone of the staff here, made once however many lines ask at a time. */
function tokulyStaff() {
  staff ??= tokulyAccount(`staff${Date.now().toString(36).slice(-5)}`, "スタッフ").then(
    (account) => {
      compose("exec", "-T", "tokuly", "/tokuly", "promote-admin", account.handle);
      return account;
    },
  );
  return staff;
}

for (const [name, Server] of Object.entries(SERVERS)) {
  if (servers.length && !servers.includes(name)) continue;
  await walk(Server);
}
console.log(failed ? `${failed} lines failed` : "every line held");
process.exitCode = Math.min(failed, 100);
