import type { Area } from "react-easy-crop";
import { JPEG_QUALITY } from "#/lib/picture";

/** The longest edge of a cropped picture: the media server makes the smaller renditions. */
export const MAX_EDGE = 4096;

/** The size of a picture turned by `rotation` degrees (a multiple of 90). */
export function rotatedSize(width: number, height: number, rotation: number) {
  return rotation % 180 === 0 ? { width, height } : { width: height, height: width };
}

/** The size of the rendered picture: the region, no larger than `maxEdge` on its longest side. */
export function outputSize(region: Area, maxEdge = MAX_EDGE): { width: number; height: number } {
  const scale = Math.min(1, maxEdge / Math.max(region.width, region.height, 1));
  return {
    width: Math.max(1, Math.round(region.width * scale)),
    height: Math.max(1, Math.round(region.height * scale)),
  };
}

/**
 * Renders `region` of the picture turned by `rotation` degrees (in pixels of the turned picture,
 * as react-easy-crop reports it). A picture with transparency (a cut-out) stays transparent
 * (WebP); others become JPEG, with white behind anything transparent.
 */
export function renderCrop(
  image: CanvasImageSource & { width: number; height: number },
  region: Area,
  rotation: number,
  { transparent = false, maxEdge = MAX_EDGE }: { transparent?: boolean; maxEdge?: number } = {},
): Promise<Blob> {
  const turned = rotatedSize(image.width, image.height, rotation);
  const { width, height } = outputSize(region, maxEdge);
  const scale = width / region.width;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return Promise.reject(new Error("canvas is unavailable"));
  if (!transparent) {
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
  }
  context.imageSmoothingQuality = "high";
  // The turned picture, placed so that the region's corner is the canvas's.
  context.scale(scale, scale);
  context.translate(-region.x, -region.y);
  context.translate(turned.width / 2, turned.height / 2);
  context.rotate((rotation * Math.PI) / 180);
  context.drawImage(image, -image.width / 2, -image.height / 2);
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("the image could not be encoded"))),
      transparent ? "image/webp" : "image/jpeg",
      JPEG_QUALITY,
    );
  });
}
