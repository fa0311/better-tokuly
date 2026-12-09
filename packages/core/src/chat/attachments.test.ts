import { media } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { ATTACHMENT_PURPOSE, classifyAttachment, needsConversion } from "./attachments";

describe("classifyAttachment", () => {
  it("sends every photo as an image, the ones the server cannot decode too", () => {
    expect(classifyAttachment("image/jpeg")).toBe("image");
    expect(classifyAttachment("image/heic")).toBe("image");
    expect(needsConversion("image/heic")).toBe(true);
    expect(needsConversion("image/png")).toBe(false);
  });

  it("sends a drawing the server does not process as a file", () => {
    expect(classifyAttachment("image/svg+xml")).toBe("file");
  });

  it("names videos, sound and everything else", () => {
    expect(classifyAttachment("video/mp4")).toBe("video");
    expect(classifyAttachment("audio/mp4")).toBe("audio");
    expect(classifyAttachment("application/pdf")).toBe("file");
    expect(classifyAttachment("")).toBe("file");
    expect(ATTACHMENT_PURPOSE.file).toBe(media.AssetPurpose.CHAT_FILE);
  });
});
