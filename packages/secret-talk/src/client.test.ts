import { AssetFailedError } from "@tokuly/core/errors";
import type { HeldUpload } from "@tokuly/core/media";
import { describe, expect, it } from "vitest";
import { type SealedFile, type SendSealed, uploadSealed } from "./client";
import type { StoredBytes } from "./files";

const sealed = () =>
  ({
    about: {},
    file: { part: {}, bytes: "file" },
    preview: { part: {}, bytes: "preview" },
  }) as unknown as SealedFile;
const held = { uploadId: "u1", assetId: "x1" } as HeldUpload;

/** A server that takes everything but the file, which breaks off with `error`. */
const broken =
  (error: Error, log: unknown[]): SendSealed<StoredBytes> =>
  async (bytes, how) => {
    log.push([bytes, how.held?.uploadId]);
    if ((bytes as unknown) === "preview") return { id: "p1" };
    how.save(held);
    throw error;
  };

describe("uploading an encrypted file", () => {
  it("goes on from where the last try broke off", async () => {
    const file = sealed();
    const log: unknown[] = [];
    const send = broken(new Error("offline"), log);
    await expect(uploadSealed(file, send, () => {})).rejects.toThrow("offline");
    await expect(uploadSealed(file, send, () => {})).rejects.toThrow("offline");
    expect(log).toEqual([
      ["preview", undefined],
      ["file", undefined],
      ["file", "u1"],
    ]);
  });

  it("sends anew what the server could not use", async () => {
    const file = sealed();
    const log: unknown[] = [];
    await expect(
      uploadSealed(file, broken(new AssetFailedError("CORRUPT_MEDIA"), log), () => {}),
    ).rejects.toBeInstanceOf(AssetFailedError);
    expect(file.file.held).toBeUndefined();
  });

  it("says how far the file is, not its preview", async () => {
    const said: number[] = [];
    await uploadSealed(
      sealed(),
      async (_bytes, { onProgress }) => {
        onProgress(0.5);
        return { id: "x" };
      },
      (fraction) => said.push(fraction),
    );
    expect(said).toEqual([0.5, 1]);
  });
});
