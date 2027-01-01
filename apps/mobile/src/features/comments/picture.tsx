import type { common } from "@tokuly/api";
import { LookedAtPicture } from "#/features/media/looked-at";

/** The highest a comment's picture is drawn, as on the web. */
const HEIGHT = 240;

/** The room of the picture, known before it loads and kept while it is withheld. */
function pictureBox({ width, height }: common.Image) {
  if (!width || !height) return { width: HEIGHT, aspectRatio: 1 };
  return { width: width * Math.min(1, HEIGHT / height), aspectRatio: width / height };
}

/** A comment's picture in its own shape; tapped, it opens full screen. */
export function CommentPicture({ image, mine }: { image: common.Image; mine: boolean }) {
  return (
    <LookedAtPicture
      testID="comment-picture"
      image={image}
      mine={mine}
      size={HEIGHT}
      className="mt-1.5"
      style={pictureBox(image)}
    />
  );
}
