import { expect } from "@playwright/test";
import { atRest, holdAnswers, refuseLater } from "../../web/e2e/answers";
import { standIn } from "../../web/e2e/server";
import { createAccount, createChannel, signIn, test } from "./helpers";

const OVERLAYS = "tokuly.live.v1.OverlayService";

test("a question stays, busy, until the answer, is there again after a refusal, and goes once it is done", async ({
  page,
  request,
}, testInfo) => {
  const server = await standIn(page);
  const streamer = await createAccount(request, "asked");
  await createChannel(request, streamer, "きくチャンネル");
  await signIn(page, request, streamer);
  await page.getByRole("button", { name: "OBSオーバーレイ" }).click();
  await page.getByRole("button", { name: "追加", exact: true }).click();
  const create = page.getByRole("dialog");
  await create.getByRole("button", { name: /アラート/ }).click();
  await create.getByRole("button", { name: "追加する" }).click();
  const editor = page.getByTestId("overlay-editor");
  await expect(editor).toBeVisible();
  await expect(create).toHaveCount(0);

  const refuse = await refuseLater(server, `${OVERLAYS}/DeleteOverlay`);
  await editor.getByRole("button", { name: "削除する" }).click();
  const question = page.getByRole("dialog");
  const yes = question.getByRole("button", { name: "削除する" });
  await yes.hover();
  await atRest(page);
  const stood = await yes.boundingBox();
  await yes.click();
  await expect(yes).toHaveAttribute("aria-busy", "true");
  // Nothing closes it meanwhile, and nothing in it moves.
  await page.keyboard.press("Escape");
  await expect(question.getByRole("button", { name: "閉じる" })).toBeDisabled();
  // The keyboard stays at what was pressed.
  await expect(yes).toBeFocused();
  await expect(yes).toBeVisible();
  expect(await yes.boundingBox()).toEqual(stood);
  await page.screenshot({ path: testInfo.outputPath("busy.png") });

  refuse();
  // Said once, over the question, which is still there. What the adding said may still stand behind it.
  const refusal = question.locator("[data-sonner-toast]", { hasText: "うまくいかなかったよ" });
  await expect(refusal).toHaveCount(1);
  await expect(refusal).toBeVisible();
  await expect(yes).toBeEnabled();
  await atRest(page);
  expect(await yes.boundingBox()).toEqual(stood);
  await page.screenshot({ path: testInfo.outputPath("refused.png") });

  await server.unroute(`**/api/${OVERLAYS}/DeleteOverlay`);
  const answer = await holdAnswers(server, `${OVERLAYS}/DeleteOverlay`);
  await yes.click();
  await expect.poll(answer.held).toBe(1);
  await expect(yes).toHaveAttribute("aria-busy", "true");
  await answer.release();
  await expect(question).toHaveCount(0);
  await expect(page.getByText("ウィジェットはまだないよ")).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("done.png") });
});
