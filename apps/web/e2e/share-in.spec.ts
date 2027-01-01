import type { Page } from "@playwright/test";
import { holdAnswers } from "./answers";
import { discPicture } from "./pictures";
import { befriend, createAccount, expect, needs, rpc, test } from "./support";

/** Shares with the installed app: what its service worker keeps for the page. */
async function share(
  page: Page,
  text: string,
  files: { name: string; type: string; bytes: string }[] = [],
) {
  needs(page, "heldCache");
  await page.goto("/map");
  await page.evaluate(
    async ([text, files]) => {
      const cache = await caches.open("tokuly-shared-in-v1");
      for (const [index, file] of files.entries()) {
        const bytes = Uint8Array.from(atob(file.bytes), (byte) => byte.charCodeAt(0));
        await cache.put(`/__shared-in/file/${index}`, new Response(bytes));
      }
      const kept = files.map(({ name, type }) => ({ name, type, lastModified: 1 }));
      await cache.put("/__shared-in/meta", new Response(JSON.stringify({ text, files: kept })));
    },
    [text, files] as const,
  );
}

test("what another app shared shows what it is and who shares it, and goes to any talk or friend", async ({
  page,
  request,
  me,
  server,
}) => {
  const [talked, quiet] = [
    await createAccount(request, "Haruto"),
    await createAccount(request, "Mio"),
  ];
  await befriend(request, me, talked);
  await befriend(request, me, quiet);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: talked.userId },
    me,
  );
  await rpc(
    request,
    "tokuly.chat.v1.MessageService/SendMessage",
    { conversationId: conversation.id, text: "やっほー", clientId: crypto.randomUUID() },
    me,
  );
  const picture = discPicture("sora.png");
  const file = {
    name: picture.name,
    type: picture.mimeType,
    bytes: picture.buffer.toString("base64"),
  };
  await share(page, "みてみて", [file]);

  const talks = await holdAnswers(server, "tokuly.chat.v1.ConversationService/ListConversations");
  await page.goto("/share-in");
  const shared = page.getByTestId("shared-in");
  await expect(shared).toContainText("みてみて");
  await expect(shared.locator("img")).toHaveCount(1);
  await expect(page.getByText(`${me.displayName}として送るよ`)).toBeVisible();
  await expect(page.getByRole("link", { name: "アカウントを切りかえる" })).toHaveAttribute(
    "href",
    "/settings/accounts?sharing=true",
  );
  const controls = () =>
    Promise.all(
      ["ノートに書く", "ストーリーにする", "キャンセル", "トーク・ともだちをさがす"].map((name) =>
        page.getByRole("button", { name }).boundingBox(),
      ),
    );
  const before = await controls();
  await expect.poll(talks.held).toBeGreaterThan(0);
  await talks.release();
  // The talks are there at once, and what came late moved nothing.
  await expect(
    page.getByRole("main").getByRole("button", { name: talked.displayName }),
  ).toBeVisible();
  expect(await controls()).toEqual(before);

  // A friend nobody wrote to yet is a search away.
  await page.getByRole("button", { name: "トーク・ともだちをさがす" }).click();
  const picker = page.getByRole("dialog", { name: "送るトークをえらぼう！" });
  await picker.getByRole("searchbox").fill(quiet.displayName);
  await picker.getByRole("button", { name: quiet.displayName }).click();
  await picker.getByRole("button", { name: "このトークで開く" }).click();
  await expect(page).toHaveURL(/\/chat\/[0-9a-f-]{36}$/);
  await expect(page.getByRole("textbox").last()).toHaveValue("みてみて");
});

test("a document is offered to a talk only", async ({ page, me: _ }) => {
  await share(page, "", [{ name: "しおり.pdf", type: "application/pdf", bytes: btoa("%PDF-1.4") }]);
  await page.goto("/share-in");
  await expect(page.getByTestId("shared-in")).toHaveText("ファイル 1件");
  await expect(page.getByRole("button", { name: "トーク・ともだちをさがす" })).toBeVisible();
  await expect(page.getByRole("button", { name: "ノートに書く" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "ストーリーにする" })).toHaveCount(0);
});
