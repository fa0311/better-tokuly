// The three servers of compose.yaml as the walk uses them: one way of asking for each, whatever their APIs
// call things. An account has `find`, `follow`, `post`... with the same meaning on Mastodon and Misskey.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import https from "node:https";
import path from "node:path";

const HERE = import.meta.dirname;
const STATE = process.env.FEDIVERSE_STATE;
const PORT = Number(process.env.FEDIVERSE_PORT ?? 443);

export const TOKULY = "xn--w8j2f.test";
export const TOKULY_SHOWN = "ゆき.test";

export function compose(...args) {
  const file = path.join(HERE, "compose.yaml");
  const { status, stdout, stderr } = spawnSync("docker", ["compose", "-f", file, ...args], {
    encoding: "utf8",
    maxBuffer: 1 << 26,
  });
  if (status !== 0)
    throw new Error(`docker compose ${args.slice(0, 4).join(" ")}: ${stderr.slice(0, 600)}`);
  return stdout;
}

let ca;
/** An HTTPS request to one of the three names, which only `gate` answers for. */
export function ask(url, { method = "GET", headers = {}, body } = {}) {
  ca ??= compose("exec", "-T", "gate", "cat", "/ca/root.crt");
  const { hostname, pathname, search } = new URL(url);
  return new Promise((resolve, reject) => {
    const request = https.request(
      {
        host: "127.0.0.1",
        port: PORT,
        servername: hostname,
        path: pathname + search,
        method,
        ca,
        headers: { host: hostname, ...headers },
        timeout: 60_000,
      },
      (response) => {
        const parts = [];
        response.on("data", (part) => parts.push(part));
        response.on("end", () => {
          const bytes = Buffer.concat(parts);
          let json;
          try {
            json = JSON.parse(bytes.toString());
          } catch {}
          resolve({ status: response.statusCode, headers: response.headers, bytes, json });
        });
      },
    );
    request.on("timeout", () => request.destroy(new Error(`${url}: no answer`)));
    request.on("error", reject);
    if (body) request.write(body);
    request.end();
  });
}

async function call(url, options) {
  const answer = await ask(url, options);
  if (answer.status >= 400) {
    const reason = answer.headers["x-tokuly-error"] ?? "";
    const error = new Error(
      `${options?.method ?? "GET"} ${url}: ${answer.status} ${reason} ${answer.bytes.toString().slice(0, 300)}`,
    );
    error.status = answer.status;
    throw error;
  }
  return answer.json;
}

/** A form with files, as both Mastodon and Misskey take uploads. */
async function form(fields) {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) {
    if (value?.bytes) data.set(name, new Blob([value.bytes], { type: value.type }), value.name);
    else if (value !== undefined) data.set(name, String(value));
  }
  const encoded = new Response(data);
  return {
    body: Buffer.from(await encoded.arrayBuffer()),
    headers: { "content-type": encoded.headers.get("content-type") },
  };
}

const FILES = path.join(HERE, "../../../apps/web/e2e/fixtures");
const file = (name, type) => ({ name, type, bytes: readFileSync(path.join(FILES, name)) });
export const PHOTO = file("remote-photo.jpg", "image/jpeg");
export const AVATAR = file("remote-avatar.jpg", "image/jpeg");
export const CLIP = file("remote-clip.mp4", "video/mp4");
export const EMOJI = file("remote-emoji.png", "image/png");

// ── Tokuly ──────────────────────────────────────────────────────────────────

const PASSWORD = "correct horse battery";

function tokuly(procedure, body, token) {
  return call(`https://${TOKULY}/api/tokuly.${procedure}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(token && { authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify(body),
  });
}

class Tokuly {
  constructor({ accessToken: token, refreshToken, me }) {
    const { id, handle } = me.user ?? me;
    Object.assign(this, { token, refreshToken, id, handle });
    this.address = `@${this.handle}@${TOKULY}`;
  }
  async rpc(procedure, body = {}) {
    const { token } = this;
    try {
      return await tokuly(procedure, body, token);
    } catch (error) {
      if (!error.message.includes("TOKEN_EXPIRED")) throw error;
    }
    // A walk is longer than the quarter of an hour a token lasts. Lines side by side renew it once.
    if (this.token === token) this.renewal ??= this.renew();
    await this.renewal;
    return tokuly(procedure, body, this.token);
  }
  async renew() {
    const { refreshToken } = this;
    const renewed = await tokuly("identity.v1.AuthService/RefreshToken", { refreshToken });
    Object.assign(this, { token: renewed.accessToken, refreshToken: renewed.refreshToken });
    this.renewal = undefined;
  }
  federation(method, body) {
    return this.rpc(`federation.v1.FederationService/${method}`, body);
  }
  notes(method, body) {
    return this.rpc(`notes.v1.NoteService/${method}`, body);
  }
  find(address) {
    return this.federation("LookUpRemoteAccount", { address }).then((found) => found.account);
  }
  async following() {
    return (await this.federation("ListRemoteFollowing")).accounts ?? [];
  }
  async followers() {
    return (await this.federation("ListRemoteFollowers")).followers ?? [];
  }
  async upload(purpose, { name, type, bytes }) {
    const started = await this.rpc("media.v1.MediaService/CreateUpload", {
      purpose,
      fileName: name,
      contentType: type,
      sizeBytes: String(bytes.length),
    });
    // The presigned address names the store as the servers reach it: put it from inside.
    const headers = Object.entries(started.putHeaders ?? {}).flatMap(([key, value]) => [
      "-H",
      `${key}: ${value}`,
    ]);
    execFileSync(
      "docker",
      [
        "compose",
        "-f",
        path.join(HERE, "compose.yaml"),
        "exec",
        "-T",
        "misskey",
        "curl",
        "-fsS",
        "-X",
        "PUT",
        ...headers,
        "--data-binary",
        "@-",
        started.putUrl,
      ],
      { input: bytes, stdio: ["pipe", "ignore", "pipe"] },
    );
    await this.rpc("media.v1.MediaService/CompleteUpload", { uploadId: started.uploadId });
    return until(async () => {
      const { asset } = await this.rpc("media.v1.MediaService/GetAsset", {
        assetId: started.assetId,
      });
      return asset.status === "ASSET_STATUS_READY" ? started.assetId : undefined;
    }, 120);
  }
  async post(text, more = {}) {
    return (await this.notes("CreateNote", { text, visibility: "VISIBILITY_PUBLIC", ...more }))
      .note;
  }
  async note(id) {
    return (await this.notes("GetNote", { noteId: id })).note;
  }
  async poll(id) {
    return (await this.notes("GetPoll", { noteId: id })).poll;
  }
  /** Votes as somebody who sees `poll` now. */
  async vote(id, poll, ...choices) {
    const { choicesVersion } = poll;
    return (await this.notes("VotePoll", { noteId: id, choices, choicesVersion })).poll;
  }
  /** What the following timeline shows of accounts elsewhere. */
  async timeline() {
    const { entries = [] } = await this.notes("GetFollowingTimeline");
    return entries.map((entry) => entry.note).filter((note) => note?.remote);
  }
  /** Says that the account at `address` is this one's owner's too. */
  names(address) {
    return this.federation("AddAccountAlias", { account: address });
  }
  moveTo(address) {
    return this.federation("MoveAccount", { account: address, currentPassword: PASSWORD });
  }
  undoMove() {
    return this.federation("UndoAccountMove", { currentPassword: PASSWORD });
  }
  /** Follows somebody here. */
  follow(other) {
    return this.rpc("social.v1.FollowService/Follow", { userId: other.id });
  }
  /** Whether it follows somebody here: `NONE`, `REQUESTED`, `FOLLOWING`. */
  async follows(other) {
    const { summary } = await this.rpc("social.v1.FollowService/GetFollowSummary", {
      userId: other.id,
    });
    return (summary.relation?.following ?? "FOLLOW_STATE_NONE").slice("FOLLOW_STATE_".length);
  }
  async told(kind) {
    const { notifications = [] } = await this.rpc("notify.v1.InboxService/ListNotifications");
    return notifications.filter((entry) => entry.kind === kind);
  }
}

async function tokulyAccount(handle, displayName, email = `${handle}@example.test`) {
  const auth = await tokuly("identity.v1.AuthService/SignUp", {
    email,
    password: PASSWORD,
    handle,
    displayName,
    birthdate: "1990-04-01",
    acceptTerms: true,
  });
  const account = new Tokuly(auth);
  const { version } = await account.notes("GetNoteRules");
  await account.notes("AgreeToNoteRules", { version });
  return account;
}

// ── Mastodon ────────────────────────────────────────────────────────────────

const host = (url) => new URL(url).hostname;

class Mastodon {
  static host = "mastodon.test";
  static title = "Mastodon";
  constructor({ token, id, name }) {
    Object.assign(this, { token, id, name, address: `@${name}@${Mastodon.host}` });
  }
  async api(method, route, body) {
    const sent =
      body && !(body.body instanceof Buffer)
        ? { body: JSON.stringify(body), headers: { "content-type": "application/json" } }
        : body;
    return call(`https://${Mastodon.host}/api/${route}`, {
      method,
      ...sent,
      headers: { ...sent?.headers, authorization: `Bearer ${this.token}` },
    });
  }
  async find(address) {
    const found = await this.api(
      "GET",
      `v2/search?type=accounts&resolve=true&q=${encodeURIComponent(address)}`,
    );
    return found.accounts[0] && this.person(found.accounts[0]);
  }
  person(account) {
    return {
      id: account.id,
      address: `@${account.acct}`,
      name: account.display_name,
      summary: account.note,
      avatar: account.avatar.includes("missing") ? "" : account.avatar,
      header: account.header.includes("missing") ? "" : account.header,
      fields: account.fields,
      followers: account.followers_count,
      following: account.following_count,
      suspended: !!account.suspended,
      url: account.url,
      locked: account.locked,
      movedTo: account.moved?.id,
    };
  }
  async show(id) {
    return this.person(await this.api("GET", `v1/accounts/${id}`));
  }
  follow(id) {
    return this.api("POST", `v1/accounts/${id}/follow`);
  }
  unfollow(id) {
    return this.api("POST", `v1/accounts/${id}/unfollow`);
  }
  async relation(id) {
    const [is] = await this.api("GET", `v1/accounts/relationships?id[]=${id}`);
    return {
      following: is.following,
      asked: is.requested,
      followed: is.followed_by,
      blocking: is.blocking,
    };
  }
  block(id) {
    return this.api("POST", `v1/accounts/${id}/block`);
  }
  unblock(id) {
    return this.api("POST", `v1/accounts/${id}/unblock`);
  }
  async requests() {
    return (await this.api("GET", "v1/follow_requests")).map((account) => this.person(account));
  }
  answer(id, accept) {
    return this.api("POST", `v1/follow_requests/${id}/${accept ? "authorize" : "reject"}`);
  }
  async post(text, { to = "public", warning, files = [], poll, replyTo, quote } = {}) {
    const media_ids = [];
    for (const { file: upload, alt } of files) {
      const made = await this.api(
        "POST",
        "v2/media",
        await form({ file: upload, description: alt }),
      );
      await until(async () => (await this.api("GET", `v1/media/${made.id}`)).url, 60);
      media_ids.push(made.id);
    }
    const visibility = {
      public: "public",
      unlisted: "unlisted",
      followers: "private",
      direct: "direct",
    }[to];
    const status = await this.api("POST", "v1/statuses", {
      status: text,
      visibility,
      spoiler_text: warning,
      media_ids,
      poll: poll && Mastodon.poll(poll),
      in_reply_to_id: replyTo,
      quoted_status_id: quote,
    });
    return this.status(status);
  }
  status(status) {
    return {
      id: status.id,
      uri: status.uri,
      html: status.content,
      warning: status.spoiler_text,
      sensitive: status.sensitive,
      to: status.visibility,
      files: status.media_attachments.map((media) => ({
        kind: media.type,
        alt: media.description,
        url: media.url,
        from: media.remote_url,
      })),
      tags: status.tags.map((tag) => tag.name),
      mentions: status.mentions.map((mention) => mention.acct),
      edited: !!status.edited_at,
      replyTo: status.in_reply_to_id,
      quote: status.quote,
      likes: status.favourites_count,
      boosts: status.reblogs_count,
      replies: status.replies_count,
    };
  }
  async get(id) {
    return this.status(await this.api("GET", `v1/statuses/${id}`));
  }
  static poll({ choices, seconds = 3600, multiple = false, hidden = false }) {
    return { options: choices, expires_in: seconds, multiple, hide_totals: hidden };
  }
  /** The poll of a post as it is kept there: asking for the post makes Mastodon read nothing anew. */
  async poll(id) {
    const { poll } = await this.api("GET", `v1/statuses/${id}`);
    return {
      choices: poll.options.map((option) => option.title),
      votes: poll.options.map((option) => option.votes_count),
      voters: poll.voters_count,
      multiple: poll.multiple,
      over: poll.expired,
      mine: poll.own_votes,
    };
  }
  /** Votes in the poll of a post. */
  async vote(id, ...choices) {
    const { poll } = await this.api("GET", `v1/statuses/${id}`);
    await this.api("POST", `v1/polls/${poll.id}/votes`, { choices });
  }
  /** The post at `uri`, asked for by its address. */
  async open(uri) {
    const found = await this.api(
      "GET",
      `v2/search?type=statuses&resolve=true&q=${encodeURIComponent(uri)}`,
    );
    return found.statuses[0] && this.status(found.statuses[0]);
  }
  async edit(id, text, poll) {
    return this.api("PUT", `v1/statuses/${id}`, {
      status: text,
      poll: poll && Mastodon.poll(poll),
    });
  }
  remove(id) {
    return this.api("DELETE", `v1/statuses/${id}`);
  }
  like(id) {
    return this.api("POST", `v1/statuses/${id}/favourite`);
  }
  unlike(id) {
    return this.api("POST", `v1/statuses/${id}/unfavourite`);
  }
  async boost(id) {
    return (await this.api("POST", `v1/statuses/${id}/reblog`)).id;
  }
  unboost(id) {
    return this.api("POST", `v1/statuses/${id}/unreblog`);
  }
  /** The home timeline's posts from Tokuly. */
  async timeline() {
    const statuses = await this.api("GET", "v1/timelines/home?limit=40");
    return statuses
      .filter((status) => host(status.uri) === TOKULY)
      .map((status) => this.status(status));
  }
  async postsOf(id) {
    return (await this.api("GET", `v1/accounts/${id}/statuses?limit=40`)).map((status) =>
      this.status(status),
    );
  }
  async told(kind) {
    const type = { follow: "follow", mention: "mention", like: "favourite" }[kind];
    return this.api("GET", `v1/notifications?types[]=${type}`);
  }
  async profile({ name, about, avatar, locked, fields }) {
    const sent = { display_name: name, note: about, avatar, locked };
    for (const [at, [key, value]] of (fields ?? []).entries()) {
      sent[`fields_attributes[${at}][name]`] = key;
      sent[`fields_attributes[${at}][value]`] = value;
    }
    return this.api("PATCH", "v1/accounts/update_credentials", await form(sent));
  }
  suspend(id) {
    return this.api("POST", `v1/admin/accounts/${id}/action`, { type: "suspend" });
  }
  unsuspend(id) {
    return this.api("POST", `v1/admin/accounts/${id}/unsuspend`);
  }
  async reports() {
    const reports = await this.api("GET", "v1/admin/reports");
    return reports.map((one) => ({
      comment: one.comment,
      about: one.target_account.username,
      by: one.account.username,
      from: one.account.domain,
    }));
  }
  report(id, comment) {
    return this.api("POST", "v1/reports", { account_id: id, comment, forward: true });
  }
  async server(name) {
    const { id, account } = (
      await this.api("GET", `v2/admin/accounts?origin=remote&by_domain=${name}&limit=1`)
    )[0];
    return { id, uri: account.uri };
  }
  static rails(script) {
    return compose("exec", "-T", "mastodon", "bin/rails", "runner", script);
  }
  /** Runs `script`, which leaves what it has to say in `out`; an `error` in it is thrown. */
  static answer(script) {
    const printed = Mastodon.rails(`${script}\nputs "OUT=#{out.to_json}"`);
    const out = JSON.parse(printed.match(/OUT=(.*)/)[1]);
    if (out?.error) throw new Error(out.error);
    return out;
  }
  /** As its settings page does it: names the account at `address` as its owner's too. What `alsoKnownAs` is then. */
  names(address) {
    return Mastodon.answer(`
      me = Account.find_local('${this.name}')
      named = me.aliases.build(acct: '${address}')
      out = named.save ? me.reload.also_known_as : { error: named.errors.full_messages.join(', ') }
      ActivityPub::UpdateDistributionWorker.perform_async(me.id) if named.persisted?`);
  }
  namesNobody() {
    return Mastodon.answer(`
      me = Account.find_local('${this.name}')
      me.aliases.destroy_all
      ActivityPub::UpdateDistributionWorker.perform_async(me.id)
      out = me.reload.also_known_as`);
  }
  /** As its settings page does it. */
  moveTo(address) {
    return Mastodon.answer(`
      user = Account.find_local('${this.name}').user
      moving = user.account.migrations.build(acct: '${address}', current_password: '${PASSWORD}')
      out = if moving.save_with_challenge(user)
        MoveService.new.call(moving)
        moving.target_account.acct
      else
        { error: moving.errors.full_messages.join(', ') }
      end`);
  }
  /** Its server no longer knows that the account `id` moved, as one that was told nothing. */
  static forgetMove(id) {
    Mastodon.rails(`Account.find(${id}).update_column(:moved_to_account_id, nil)`);
  }
  static rememberMove(id, target) {
    Mastodon.rails(`Account.find(${id}).update_column(:moved_to_account_id, ${target.id})`);
  }
  /** `old` moves to the account here at `address`. */
  static move(old, target) {
    Mastodon.rails(`
      from = Account.find_local('${old.name}'); to = Account.find_local('${target.name}')
      to.update!(also_known_as: [ActivityPub::TagManager.instance.uri_for(from)])
      from.migrations.create!(target_account: to, acct: '${target.name}@${Mastodon.host}')
      from.update!(moved_to_account: to)
      ActivityPub::MoveDistributionWorker.new.perform(from.migrations.last.id)
      ActivityPub::UpdateDistributionWorker.perform_async(from.id)`);
  }
  static erase(account) {
    compose("exec", "-T", "mastodon", "bin/tootctl", "accounts", "delete", account.name);
  }
  static async accounts(names) {
    const printed = Mastodon.rails(`
      app = Doorkeeper::Application.find_or_create_by!(name: 'walk') { |a| a.redirect_uri = 'urn:ietf:wg:oauth:2.0:oob'; a.scopes = 'read write follow admin:read admin:write' }
      made = %w[${names.join(" ")}].map do |name|
        user = User.new(email: "#{name}@example.test", password: '${PASSWORD}', agreement: true, approved: true, confirmed_at: Time.now.utc, account_attributes: { username: name })
        user.role = UserRole.find_by(name: 'Owner') if name.start_with?('admin')
        user.save!(validate: false) # The address has no mail server.
        user.update_columns(approved: true, confirmed_at: Time.now.utc)
        token = Doorkeeper::AccessToken.create!(application_id: app.id, resource_owner_id: user.id, scopes: app.scopes.to_s, expires_in: nil)
        { name: name, id: user.account.id.to_s, token: token.token }
      end
      unless CustomEmoji.find_by(shortcode: 'sunset', domain: nil)
        CustomEmoji.create!(shortcode: 'sunset', image: 'data:image/png;base64,${EMOJI.bytes.toString("base64")}')
      end
      puts "MADE=#{made.to_json}"`);
    return JSON.parse(printed.match(/MADE=(.*)/)[1]).map((made) => new Mastodon(made));
  }
}

// ── Misskey ─────────────────────────────────────────────────────────────────

class Misskey {
  static host = "misskey.test";
  static title = "Misskey";
  constructor({ token, id, name }) {
    Object.assign(this, { token, id, name, address: `@${name}@${Misskey.host}` });
  }
  static async ask(route, body) {
    return call(`https://${Misskey.host}/api/${route}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  }
  api(route, body = {}) {
    return Misskey.ask(route, { i: this.token, ...body });
  }
  async find(address) {
    const [, username, at] = address.match(/^@([^@]+)@(.+)$/);
    return this.person(await this.api("users/show", { username, host: at }));
  }
  person(user) {
    return {
      id: user.id,
      address: `@${user.username}@${user.host ?? Misskey.host}`,
      name: user.name,
      summary: user.description,
      avatar: user.avatarUrl?.includes("identicon") ? "" : user.avatarUrl,
      header: user.bannerUrl,
      fields: user.fields,
      followers: user.followersCount,
      following: user.followingCount,
      suspended: user.isSuspended,
      url: user.url,
      locked: user.isLocked,
      movedTo: user.movedTo ?? undefined,
    };
  }
  async show(id) {
    return this.person(await this.api("users/show", { userId: id }));
  }
  follow(id) {
    return this.api("following/create", { userId: id });
  }
  unfollow(id) {
    return this.api("following/delete", { userId: id });
  }
  async relation(id) {
    const [is] = [await this.api("users/relation", { userId: id })].flat();
    return {
      following: is.isFollowing,
      asked: is.hasPendingFollowRequestFromYou,
      followed: is.isFollowed,
      blocking: is.isBlocking,
    };
  }
  block(id) {
    return this.api("blocking/create", { userId: id });
  }
  unblock(id) {
    return this.api("blocking/delete", { userId: id });
  }
  async requests() {
    return (await this.api("following/requests/list")).map(({ follower }) => this.person(follower));
  }
  answer(id, accept) {
    return this.api(`following/requests/${accept ? "accept" : "reject"}`, { userId: id });
  }
  async upload({ file: upload, alt }) {
    const { id } = await call(`https://${Misskey.host}/api/drive/files/create`, {
      method: "POST",
      ...(await form({
        i: this.token,
        file: upload,
        name: upload.name,
        comment: alt,
        force: true,
      })),
    });
    return id;
  }
  async post(text, { to = "public", warning, files = [], poll, replyTo, quote, direct } = {}) {
    const fileIds = [];
    for (const one of files) fileIds.push(await this.upload(one));
    const { createdNote } = await this.api("notes/create", {
      text,
      visibility: {
        public: "public",
        unlisted: "home",
        followers: "followers",
        direct: "specified",
      }[to],
      visibleUserIds: direct && [direct],
      cw: warning,
      fileIds: fileIds.length ? fileIds : undefined,
      poll: poll && {
        choices: poll.choices,
        multiple: poll.multiple ?? false,
        expiredAfter: (poll.seconds ?? 3600) * 1000,
      },
      replyId: replyTo,
      renoteId: quote,
    });
    return this.status(createdNote);
  }
  status(note) {
    return {
      id: note.id,
      uri: note.uri ?? `https://${Misskey.host}/notes/${note.id}`,
      html: note.text,
      warning: note.cw,
      sensitive: note.cw != null || (note.files ?? []).some((one) => one.isSensitive),
      to: note.visibility,
      files: (note.files ?? []).map((one) => ({ kind: one.type, alt: one.comment, url: one.url })),
      tags: note.tags ?? [],
      mentions: note.mentions ?? [],
      replyTo: note.replyId,
      quote: note.renoteId,
      likes: Object.values(note.reactions ?? {}).reduce((sum, count) => sum + count, 0),
      boosts: note.renoteCount,
      replies: note.repliesCount,
    };
  }
  async get(id) {
    return this.status(await this.api("notes/show", { noteId: id }));
  }
  /** The poll of a post as it is kept there. Misskey does not say how many voted. */
  async poll(id) {
    const { poll } = await this.api("notes/show", { noteId: id });
    return {
      choices: poll.choices.map((choice) => choice.text),
      votes: poll.choices.map((choice) => choice.votes),
      multiple: poll.multiple,
      over: !!poll.expiresAt && Date.parse(poll.expiresAt) <= Date.now(),
      mine: poll.choices.flatMap((choice, at) => (choice.isVoted ? [at] : [])),
    };
  }
  async vote(id, ...choices) {
    for (const choice of choices) await this.api("notes/polls/vote", { noteId: id, choice });
  }
  async open(uri) {
    const { object } = await this.api("ap/show", { uri });
    return this.status(object);
  }
  edit() {
    return undefined; // Misskey has no edits.
  }
  remove(id) {
    return this.api("notes/delete", { noteId: id });
  }
  like(id, reaction = "👍") {
    return this.api("notes/reactions/create", { noteId: id, reaction });
  }
  unlike(id) {
    return this.api("notes/reactions/delete", { noteId: id });
  }
  async boost(id) {
    return (await this.api("notes/create", { renoteId: id })).createdNote.id;
  }
  unboost(id) {
    return this.api("notes/unrenote", { noteId: id });
  }
  async timeline() {
    const notes = await this.api("notes/timeline", { limit: 40 });
    return notes
      .filter((note) => note.uri && host(note.uri) === TOKULY)
      .map((note) => this.status(note));
  }
  async postsOf(id) {
    return (await this.api("users/notes", { userId: id, limit: 40, withReplies: true })).map(
      (note) => this.status(note),
    );
  }
  async told(kind) {
    const type = { follow: "follow", mention: "mention", like: "reaction" }[kind];
    return this.api("i/notifications", { includeTypes: [type] });
  }
  async profile({ name, about, avatar, locked, fields }) {
    return this.api("i/update", {
      name,
      description: about,
      isLocked: locked,
      avatarId: avatar && (await this.upload({ file: avatar })),
      fields: fields?.map(([key, value]) => ({ name: key, value })),
    });
  }
  suspend(id) {
    return this.api("admin/suspend-user", { userId: id });
  }
  unsuspend(id) {
    return this.api("admin/unsuspend-user", { userId: id });
  }
  async reports() {
    const reports = await this.api("admin/abuse-user-reports");
    return reports.map((one) => ({
      comment: one.comment,
      about: one.targetUser.username,
      by: one.reporter.username,
      from: one.reporter.host,
    }));
  }
  async report(id, comment, admin) {
    await this.api("users/report-abuse", { userId: id, comment });
    const [{ id: reportId }] = await admin.api("admin/abuse-user-reports");
    await admin.api("admin/forward-abuse-user-report", { reportId });
  }
  async server(name) {
    const {
      softwareName,
      softwareVersion,
      name: title,
      usersCount,
      notesCount,
    } = await this.api("federation/show-instance", { host: name });
    return { softwareName, softwareVersion, title, usersCount, notesCount };
  }
  /** Names the account at `address` as its owner's too. What `alsoKnownAs` is then. */
  async names(address) {
    await this.api("i/update", { alsoKnownAs: [address] });
    const headers = { accept: "application/activity+json" };
    return (await call(`https://${Misskey.host}/users/${this.id}`, { headers })).alsoKnownAs;
  }
  namesNobody() {
    return this.api("i/update", { alsoKnownAs: [] });
  }
  async moveTo(address) {
    return (await this.api("i/move", { moveToAccount: address })).movedTo;
  }
  /** What waits for a day is done now: the end of the follows of an account that moved. */
  static promoteFollows(admin) {
    return admin.api("admin/queue/promote-jobs", { queue: "relationship" });
  }
  static async move(old, target) {
    await target.api("i/update", { alsoKnownAs: [old.address] });
    await old.api("i/move", { moveToAccount: target.address });
  }
  static erase(account, admin) {
    return admin.api("admin/accounts/delete", { userId: account.id });
  }
  static async accounts(names) {
    const kept = path.join(STATE, "misskey-admin.json");
    let admin;
    if (existsSync(kept)) admin = JSON.parse(readFileSync(kept, "utf8"));
    else {
      const made = await Misskey.ask("admin/accounts/create", {
        username: "admin",
        password: PASSWORD,
        setupPassword: "fediverse",
      });
      admin = { token: made.token, id: made.id, name: "admin" };
      writeFileSync(kept, JSON.stringify(admin));
      const root = new Misskey(admin);
      // A new Misskey federates with nobody until its admin says so.
      await root.api("admin/update-meta", { federation: "all" });
      const fileId = await root.upload({ file: EMOJI });
      await root.api("admin/emoji/add", {
        name: "sunset",
        fileId,
        category: null,
        aliases: [],
        license: null,
        isSensitive: false,
        localOnly: false,
        roleIdsThatCanBeUsedThisEmojiAsReaction: [],
      });
    }
    const accounts = [];
    for (const name of names) {
      if (name.startsWith("admin")) accounts.push(new Misskey(admin));
      else {
        const made = await Misskey.ask("admin/accounts/create", {
          i: admin.token,
          username: name,
          password: PASSWORD,
        });
        accounts.push(new Misskey({ token: made.token, id: made.id, name }));
      }
    }
    return accounts;
  }
}

export const SERVERS = { mastodon: Mastodon, misskey: Misskey };
export { tokulyAccount };

export const pause = (seconds) => new Promise((resolve) => setTimeout(resolve, seconds * 1000));

/**
 * Asks until the answer is not empty, for `seconds`; what it was at last, if it never came. A long wait asks less
 * often: Mastodon lets an account ask 300 times in five minutes.
 */
export async function until(ask, seconds = 30) {
  const end = Date.now() + seconds * 1000;
  for (;;) {
    let failed;
    const answer = await Promise.resolve(ask()).catch((error) => {
      failed = error;
    });
    if (answer) return answer;
    if (Date.now() > end)
      throw new Error(`not within ${seconds} s${failed ? `: ${failed.message}` : ""}`);
    await pause(seconds > 300 ? 12 : seconds > 60 ? 4 : 0.7);
  }
}
