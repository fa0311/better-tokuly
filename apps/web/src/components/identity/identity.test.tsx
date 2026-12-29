import { renderToStaticMarkup } from "react-dom/server";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it, vi } from "vitest";
import { createI18n } from "#/lib/i18n";
import { type NameOf, UserFace, UserName, UserRow, useHandleOf, useNameOf } from "./index";

// Outside a router a link is drawn as a plain anchor to the page it names.
vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    params,
    ...rest
  }: { to: string; params: { handle: string } } & React.ComponentProps<"a">) => (
    <a href={to.replace("$handle", params.handle)} {...rest} />
  ),
}));

const aoi = {
  id: "u1",
  handle: "aoi",
  displayName: "あおい",
  verified: true,
  bot: false,
  deleted: false,
};
const bot = {
  ...aoi,
  id: "u2",
  handle: "tokuly_bot",
  displayName: "Tokuly Bot",
  verified: false,
  bot: true,
};
const gone = { ...aoi, id: "u3", deleted: true };
const channel = { id: "c1", handle: "aoi_ch", name: "あおいch", verified: true };

const ja = createI18n("ja");
const html = (node: React.ReactNode) =>
  renderToStaticMarkup(<I18nextProvider i18n={ja}>{node}</I18nextProvider>);

/** What the functions a component names people with answer. */
function named(who: Parameters<NameOf>[0]) {
  const said = { name: "", handle: "" };
  function Reads() {
    const nameOf = useNameOf();
    const handleOf = useHandleOf();
    return `${nameOf(who)}|${handleOf(who)}`;
  }
  [said.name = "", said.handle = ""] = renderToStaticMarkup(<Reads />).split("|");
  return said;
}

describe("UserName", () => {
  it("links a person to their profile, with the verified mark", () => {
    const out = html(<UserName user={aoi} />);
    expect(out).toContain('href="/u/aoi"');
    expect(out).toContain("あおい");
    expect(out).toContain('data-testid="verified-mark"');
    expect(out).toContain('aria-label="認証済み"');
    expect(out).not.toContain("bot-badge");
  });

  it("links a channel, and an author that acted as one, to the channel", () => {
    expect(html(<UserName channel={channel} />)).toContain('href="/c/aoi_ch"');
    expect(html(<UserName author={{ user: aoi, channel }} />)).toContain('href="/c/aoi_ch"');
    expect(html(<UserName author={{ user: aoi }} />)).toContain('href="/u/aoi"');
  });

  it("marks a bot", () => {
    expect(html(<UserName user={bot} />)).toContain('data-testid="bot-badge"');
  });

  it("is plain text without link={true}", () => {
    expect(html(<UserName user={aoi} link={false} />)).not.toContain("<a");
  });

  it("shows a deleted account as plain text, never a link", () => {
    const out = html(<UserName user={gone} />);
    expect(out).not.toContain("<a");
    expect(out).toContain("退会したユーザー");
    expect(out).not.toContain("verified-mark");
  });
});

describe("a persona of an anonymous group", () => {
  const persona = {
    ...aoi,
    id: "p1",
    handle: "",
    displayName: "のんびりギツネ",
    verified: false,
    persona: { emoji: "🦊", color: 3 } as never,
  };

  it("is its emoji and name, and links nowhere", () => {
    const out = html(<UserRow user={persona} detail="3日前" />);
    expect(out).toContain("🦊");
    expect(out).toContain("のんびりギツネ");
    expect(out).toContain("3日前");
    expect(out).not.toContain("<a");
    expect(out).not.toContain("@");
  });
});

describe("UserFace and UserRow", () => {
  it("links the face, labelled with the name when it stands alone", () => {
    expect(html(<UserFace user={aoi} />)).toContain('aria-label="あおい"');
  });

  it("leaves a face beside its name out of the keyboard order", () => {
    const out = html(<UserFace user={aoi} besideName />);
    expect(out).toContain('tabindex="-1"');
    expect(out).toContain('aria-hidden="true"');
  });

  it("is one button with no links inside when the row is one control", () => {
    const out = html(<UserRow user={aoi} onClick={() => {}} />);
    expect(out).toMatch(/^<button/);
    expect(out).not.toContain("<a");
    expect(out).toContain("@aoi");
  });

  it("puts the detail after the handle, and the row's controls at its end", () => {
    const out = html(
      <UserRow user={aoi} detail="3分前">
        <button type="button">フォロー</button>
      </UserRow>,
    );
    expect(out).toContain("@aoi · 3分前");
    expect(out).toMatch(/フォロー<\/button><\/div>$/);
  });

  it("shows the handle itself, once, with the note under it", () => {
    const out = html(<UserRow user={aoi} note="おなじ学校" />);
    expect(out.split("@aoi")).toHaveLength(2);
    expect(out).toContain("おなじ学校");
  });

  it("marks a row that is a choice as ticked or not", () => {
    expect(html(<UserRow user={aoi} onClick={() => {}} checked />)).toContain(
      'aria-pressed="true"',
    );
    expect(html(<UserRow user={aoi} onClick={() => {}} />)).not.toContain("aria-pressed");
  });
});

it("names people in plain text, and deleted accounts by the shared label", () => {
  expect(named({ user: aoi }).name).toBe("あおい");
  expect(named({ user: gone }).name).toBe("退会したユーザー");
  expect(named({ author: { channel: { handle: "aoi_ch", name: "あおいch" } } }).name).toBe(
    "あおいch",
  );
});

it("prints a handle in plain text, and nothing for a deleted account", () => {
  expect(named({ user: aoi }).handle).toBe("@aoi");
  expect(named({ channel }).handle).toBe("@aoi_ch");
  expect(named({ user: gone }).handle).toBe("");
  expect(named(undefined).handle).toBe("");
});

describe("people's rows and bylines", () => {
  // A face and a name side by side are `UserRow` (a list), `UserByline` (the head of a post) or
  // `MessageLine`, which takes them (a message).
  // A feature that lays them out itself says why, in a comment of its own.
  const sources = import.meta.glob<string>("../../features/**/*.tsx", {
    query: "?raw",
    import: "default",
    eager: true,
  });

  it("are the shared components, or say why not", () => {
    const unexplained = Object.entries(sources)
      .filter(([, source]) => source.includes("<UserFace") && source.includes("<UserName"))
      .filter(([, source]) => !source.includes("<MessageLine"))
      .filter(([, source]) => !source.includes("Own layout, not UserRow or UserByline:"))
      .map(([path]) => path);
    expect(unexplained).toEqual([]);
  });
});
