import type { common } from "@tokuly/api";
import {
  BADGE_POINTS,
  BUBBLE_POINTS,
  badgeLook,
  type Drawn,
  type Happening,
} from "@tokuly/core/happenings";
import { faceTint } from "@tokuly/core/identity";
import { nameAsGiven } from "#/components/identity";
import { pictureUrl } from "#/lib/picture";

/** The look the layer is drawn in, read from the page's tokens. */
export interface Look {
  surface: string;
  ink: string;
  shadow: string;
  brand: string;
  onBrand: string;
  pink: string;
  sun: string;
  lime: string;
  sky: string;
  coral: string;
  mint: string;
  danger: string;
  font: string;
  /** How much larger than usual the reader's text is, up to one and a half. */
  text: number;
}

export function readLook(): Look {
  const root = getComputedStyle(document.documentElement);
  const token = (name: string) => root.getPropertyValue(`--${name}`).trim();
  return {
    surface: token("surface"),
    ink: token("ink"),
    shadow: token("shadow"),
    brand: token("brand"),
    onBrand: token("on-brand"),
    pink: token("pink"),
    sun: token("sun"),
    lime: token("lime"),
    sky: token("sky"),
    coral: token("coral"),
    mint: token("mint"),
    danger: token("danger"),
    font: getComputedStyle(document.body).fontFamily,
    text: Math.min(1.5, Math.max(1, Number.parseFloat(root.fontSize) / 16)),
  };
}

/** A picture drawn once and stamped on every frame. `x`, `y` is what sits on the thing's point. */
export interface Sprite {
  image: HTMLCanvasElement;
  width: number;
  height: number;
  x: number;
  y: number;
}

const DARK = "#17122b";
/** Room around a shape for its outline, shadow, tail and chips. */
export const EDGE = 16;

/**
 * Draws the layer's stickers and keeps them: a frame then only stamps them.
 * What is no longer on the layer is thrown away with its pictures (`keep`),
 * so nothing of a person outlives their part of the layer.
 */
export class Sprites {
  private readonly made = new Map<string, Sprite & { owner: string }>();
  private readonly pictures = new Map<string, { image: HTMLImageElement; owner: string }>();

  constructor(
    private look: Look,
    private readonly density: number,
    private readonly onPicture: () => void,
  ) {}

  setLook(look: Look): void {
    this.look = look;
    this.made.clear();
  }

  /** Forgets everything made for things not in `ids`; what shows several needs all of them. */
  keep(ids: ReadonlySet<string>): void {
    for (const [key, { owner }] of this.made)
      if (!owner.split(" ").every((id) => ids.has(id))) this.made.delete(key);
    for (const [key, { owner }] of this.pictures) if (!ids.has(owner)) this.pictures.delete(key);
  }

  private picture(url: string | undefined, owner: string): HTMLImageElement | undefined {
    if (!url) return undefined;
    let entry = this.pictures.get(`${owner} ${url}`);
    if (!entry) {
      const image = new Image();
      image.decoding = "async";
      image.onload = () => this.onPicture();
      image.src = url;
      entry = { image, owner };
      this.pictures.set(`${owner} ${url}`, entry);
    }
    return entry.image.complete && entry.image.naturalWidth > 0 ? entry.image : undefined;
  }

  private make(
    key: string,
    owner: string,
    width: number,
    height: number,
    x: number,
    y: number,
    draw: (context: CanvasRenderingContext2D) => void,
  ): Sprite {
    const known = this.made.get(key);
    if (known) return known;
    const image = document.createElement("canvas");
    image.width = Math.ceil(width * this.density);
    image.height = Math.ceil(height * this.density);
    const context = image.getContext("2d") as CanvasRenderingContext2D;
    context.scale(this.density, this.density);
    context.textAlign = "center";
    context.textBaseline = "middle";
    draw(context);
    const sprite = { image, width, height, x, y, owner };
    this.made.set(key, sprite);
    return sprite;
  }

  /**
   * A bubble with its picture or glyph, whose it is where no pin says so, and how many more there
   * are. A plan says how long until it begins (`until`).
   */
  bubble({ top, more, faces: [user] }: Drawn, until = ""): Sprite {
    const picture = this.picture(top.picture, top.id);
    const face = user && this.face(user, top.id);
    const size = BUBBLE_POINTS;
    const key = `bubble ${top.id} ${top.emoji} ${more} ${user?.id} ${until} ${picture ? 1 : 0}${face?.picture ? 1 : 0}`;
    const { look } = this;
    return this.make(
      key,
      top.id,
      size + EDGE * 2,
      size + EDGE * 2,
      EDGE + size / 2,
      EDGE + size / 2,
      (context) => {
        context.translate(EDGE, EDGE);
        const live = top.kind === "live";
        this.sticker(context, 0, 0, size, size, 17, live ? look.danger : look.surface, 0);
        const inset = live ? 4 : 3.5;
        if (picture) cover(context, picture, inset, inset, size - inset * 2, size - inset * 2, 13);
        else {
          if (!live) {
            context.fillStyle = tint(top.id, look);
            rounded(context, inset, inset, size - inset * 2, size - inset * 2, 13);
            context.fill();
          }
          context.font = `27px ${look.font}`;
          context.fillText(badgeLook(top).glyph, size / 2, size / 2 + 2);
        }
        if (picture && !live && top.kind !== "story") {
          // What it is: a picture alone could be anything.
          context.font = `15px ${look.font}`;
          context.fillText(top.emoji, 4, 4);
        }
        if (live) this.chip(context, size / 2, -2, "LIVE", look.danger, "#ffffff", look.ink);
        if (until) this.chip(context, size / 2, -2, until, look.lime, DARK, look.ink);
        if (face) this.drawFace(context, face, 1, size - 1);
        if (more > 0)
          this.chip(context, size - 1, size - 2, `+${more}`, look.brand, look.onBrand, look.ink);
      },
    );
  }

  /**
   * What several people did at one spot: their faces on a card with another one below it, what the
   * most urgent is, and how many things there are.
   */
  stack({ top, things, faces }: Drawn, until = ""): Sprite {
    const people = faces.map((user) => {
      const theirs = things.find((thing) => thing.user?.id === user.id)?.id ?? top.id;
      return { theirs, ...this.face(user, theirs, 24) };
    });
    const size = BUBBLE_POINTS;
    const { look } = this;
    const seen = people.map(({ theirs, picture }) => `${theirs} ${picture ? 1 : 0}`);
    return this.make(
      `stack ${top.id} ${things.length} ${until} ${seen.join()}`,
      [...new Set([top.id, ...people.map(({ theirs }) => theirs)])].join(" "),
      size + EDGE * 2,
      size + EDGE * 2,
      EDGE + size / 2,
      EDGE + size / 2,
      (context) => {
        context.translate(EDGE, EDGE);
        context.save();
        context.translate(size / 2, size / 2);
        context.rotate(0.16);
        this.sticker(context, 1 - size / 2, -2 - size / 2, size, size - 2, 17, look.sun, null);
        context.restore();
        const live = top.kind === "live";
        this.sticker(context, 0, 0, size, size, 17, live ? look.danger : look.surface, 0);
        // Two side by side, a third below them.
        const spots = [
          [15.5, people.length > 2 ? 18 : 26],
          [36.5, people.length > 2 ? 18 : 26],
          [26, 37],
        ] as const;
        for (const [index, face] of people.entries()) {
          const [x, y] = spots[index] as (typeof spots)[number];
          this.drawFace(context, face, x, y, people.length > 2 ? 20 : 22);
        }
        if (live) this.chip(context, size / 2, -2, "LIVE", look.danger, "#ffffff", look.ink);
        else if (until) this.chip(context, size / 2, -2, until, look.lime, DARK, look.ink);
        else {
          context.font = `15px ${look.font}`;
          context.fillText(top.emoji, 3, 2);
        }
        const count = String(things.length);
        this.chip(context, size - 1, size - 2, count, look.brand, look.onBrand, look.ink);
      },
    );
  }

  badge({ top, more, host }: Drawn): Sprite {
    const size = BADGE_POINTS;
    const { look } = this;
    // No pin says whose it is at a place.
    const face = host === "place" && top.user ? this.face(top.user, top.id) : undefined;
    const { tone, shape, glyph, picture: url } = badgeLook(top);
    const picture = this.picture(url, top.id);
    return this.make(
      `badge ${top.id} ${glyph} ${more > 0} ${host} ${picture ? 1 : 0}${face?.picture ? 1 : 0}`,
      top.id,
      size + EDGE,
      size + EDGE,
      (size + EDGE) / 2,
      (size + EDGE) / 2,
      (context) => {
        const middle = (size + EDGE) / 2;
        const radius = shape === "round" ? size / 2 : 8;
        this.sticker(context, EDGE / 2, EDGE / 2, size, size, radius, look[tone], null);
        if (picture) {
          // The colour stays as its frame.
          cover(context, picture, EDGE / 2 + 2, EDGE / 2 + 2, size - 4, size - 4, radius - 2);
          context.font = `12px ${look.font}`;
          context.fillText(glyph, middle + size / 2 - 3, middle + size / 2 - 3);
        } else {
          context.font = `15px ${look.font}`;
          context.fillText(glyph, middle, middle + 1);
        }
        if (face) this.drawFace(context, face, EDGE / 2 + 1, EDGE / 2 + size - 1, 16);
        if (more > 0) {
          context.fillStyle = look.brand;
          context.strokeStyle = look.ink;
          context.lineWidth = 1.5;
          context.beginPath();
          context.arc(middle + size / 2 - 3, middle - size / 2 + 3, 5, 0, Math.PI * 2);
          context.fill();
          context.stroke();
        }
      },
    );
  }

  /**
   * What was said, for the moment it is said: a card with up to two lines. Its tail points at who
   * said it, `aside` points from the card's middle; where no pin says who that is, their face is on it.
   * `ago`, over the words: how long ago it was said, of an echo.
   */
  speech({ top, faces: [user] }: Pick<Drawn, "top" | "faces">, aside = 0, ago = ""): Sprite {
    const { look } = this;
    const px = 13 * look.text;
    const line = px * 1.3;
    const picture = this.picture(top.picture, top.id);
    const face = user && this.face(user, top.id);
    const pad = 10;
    const side = picture ? 44 : 26;
    const most = 170 * look.text;
    const measure = document.createElement("canvas").getContext("2d") as CanvasRenderingContext2D;
    measure.font = `800 ${px}px ${look.font}`;
    const words = top.title && wrap(measure, top.title, most, 2);
    const lines = [...(ago ? [ago] : []), ...(words || [])];
    const text = Math.max(...lines.map((entry) => measure.measureText(entry).width));
    const width = pad * 2 + side + 6 + text;
    const height = Math.max(BUBBLE_POINTS, lines.length * line + 16);
    return this.make(
      `speech ${top.id} ${picture ? 1 : 0} ${user?.id}${face?.picture ? 1 : 0} ${aside} ${ago}`,
      top.id,
      width + EDGE * 2,
      height + EDGE * 2,
      EDGE + width / 2,
      EDGE + height - BUBBLE_POINTS / 2,
      (context) => {
        context.translate(EDGE, EDGE);
        const reach = width / 2 - 26;
        const tail = Math.max(-reach, Math.min(reach, aside));
        this.sticker(context, 0, 0, width, height, 18, look.surface, tail);
        if (picture) cover(context, picture, 5, height / 2 - 21, 42, 42, 12);
        else {
          context.font = `22px ${look.font}`;
          context.fillText(top.emoji, pad + side / 2 - 1, height / 2 + 1);
        }
        if (face) this.drawFace(context, face, 3, height - 3);
        context.font = measure.font;
        context.textAlign = "left";
        for (const [index, entry] of lines.entries()) {
          context.fillStyle = ago && index === 0 ? look.brand : look.ink;
          context.fillText(
            entry,
            pad + side + 4,
            height / 2 + (index - (lines.length - 1) / 2) * line + 1,
          );
        }
      },
    );
  }

  /** How large the card of an echo is, without the room around it. */
  echoSize(thing: Happening, ago: string): { width: number; height: number } {
    const { user } = thing;
    const card = this.speech({ top: thing, faces: user ? [user] : [] }, 0, ago);
    return { width: card.width - EDGE * 2, height: card.height - EDGE * 2 };
  }

  /** The person of a reel, standing where the item that plays happened. */
  playing(user: common.UserSummary, label: string): Sprite {
    const { look } = this;
    const size = 72;
    const face = this.face(user, "playing", 64);
    const px = 11 * look.text;
    const key = `playing ${user.id} ${label} ${face.picture ? 1 : 0}`;
    const width = 200;
    const height = size + 14 + px * 2 + EDGE;
    return this.make(key, "playing", width, height, width / 2, height - px * 2 - 2, (context) => {
      const x = (width - size) / 2;
      const gradient = context.createLinearGradient(x, 0, x + size, size);
      gradient.addColorStop(0, look.brand);
      gradient.addColorStop(0.5, look.pink);
      gradient.addColorStop(1, look.sun);
      context.fillStyle = gradient;
      rounded(context, x, EDGE / 2, size, size, 20);
      context.fill();
      context.fillStyle = look.surface;
      rounded(context, x + 3, EDGE / 2 + 3, size - 6, size - 6, 18);
      context.fill();
      this.drawFace(context, face, width / 2, EDGE / 2 + size / 2, size - 10, 16);
      context.fillStyle = look.ink;
      context.fillRect(width / 2 - 1.5, EDGE / 2 + size, 3, 10);
      context.font = `900 ${px}px ${look.font}`;
      const [text = ""] = wrap(context, label, width - 40, 1);
      const w = context.measureText(text).width + 20;
      rounded(context, (width - w) / 2, height - px * 1.8, w, px * 1.7, px);
      context.fill();
      context.fillStyle = look.surface;
      context.fillText(text, width / 2, height - px * 0.92);
    });
  }

  private face(user: common.UserSummary | undefined, owner: string, size = 22) {
    return { user, picture: this.picture(user?.avatar && pictureUrl(user.avatar, size), owner) };
  }

  private drawFace(
    context: CanvasRenderingContext2D,
    { user, picture }: { user?: common.UserSummary; picture?: HTMLImageElement },
    x: number,
    y: number,
    size = 22,
    radius = 7,
  ): void {
    const { look } = this;
    const left = x - size / 2;
    const top = y - size / 2;
    context.fillStyle = tint(user?.id ?? "", look);
    context.strokeStyle = look.ink;
    context.lineWidth = 3;
    rounded(context, left, top, size, size, radius);
    if (size < 30) context.stroke();
    context.fill();
    if (picture) {
      cover(context, picture, left, top, size, size, radius);
      return;
    }
    context.fillStyle = DARK;
    context.font = `900 ${size * 0.55}px ${look.font}`;
    context.fillText(Array.from(nameAsGiven({ user }) || "?")[0]?.toUpperCase() ?? "?", x, y + 1);
  }

  /** The house's sticker: a fill, an ink outline and a hard shadow below; a bubble has a tail, so far from its middle. */
  private sticker(
    context: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number,
    fill: string,
    tail: number | null,
  ): void {
    const { look } = this;
    const shape = () => {
      rounded(context, x, y, width, height, radius);
      if (tail === null) return;
      const middle = x + width / 2 + tail;
      context.moveTo(middle - 7, y + height - 1);
      context.lineTo(middle, y + height + 8);
      context.lineTo(middle + 7, y + height - 1);
    };
    context.lineJoin = "round";
    const bubble = tail !== null;
    context.lineWidth = bubble ? 5 : 4;
    context.strokeStyle = look.shadow;
    context.fillStyle = look.shadow;
    context.save();
    context.translate(0, bubble ? 3 : 2);
    shape();
    context.stroke();
    context.fill();
    context.restore();
    context.strokeStyle = look.ink;
    shape();
    context.stroke();
    context.fillStyle = fill;
    shape();
    context.fill("nonzero");
  }

  private chip(
    context: CanvasRenderingContext2D,
    x: number,
    y: number,
    text: string,
    fill: string,
    color: string,
    outline: string,
  ): void {
    context.font = `900 10.5px ${this.look.font}`;
    const width = Math.max(18, context.measureText(text).width + 10);
    rounded(context, x - width / 2, y - 8, width, 16, 8);
    context.strokeStyle = outline;
    context.lineWidth = 3.5;
    context.stroke();
    context.fillStyle = fill;
    context.fill();
    context.fillStyle = color;
    context.fillText(text, x, y + 0.5);
  }
}

function rounded(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
}

/** A picture filling a rounded box, cut to it like `object-cover`. */
function cover(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const w = width / scale;
  const h = height / scale;
  context.save();
  rounded(context, x, y, width, height, radius);
  context.clip();
  context.drawImage(
    image,
    (image.naturalWidth - w) / 2,
    (image.naturalHeight - h) / 2,
    w,
    h,
    x,
    y,
    width,
    height,
  );
  context.restore();
}

function tint(id: string, look: Look): string {
  const tints = [look.lime, look.pink, look.sky, look.sun, look.coral, look.mint];
  return tints[faceTint(id, tints.length)] as string;
}

/** `text` in at most `most` lines no wider than `width`; Japanese breaks anywhere. */
function wrap(
  context: CanvasRenderingContext2D,
  text: string,
  width: number,
  most: number,
): string[] {
  const lines: string[] = [""];
  for (const glyph of Array.from(text.replace(/\s+/g, " ").trim())) {
    const line = `${lines.at(-1)}${glyph}`;
    if (context.measureText(line).width <= width) lines[lines.length - 1] = line;
    else if (lines.length < most) lines.push(glyph.trim());
    else {
      lines[lines.length - 1] = `${Array.from(lines.at(-1) as string)
        .slice(0, -1)
        .join("")}…`;
      break;
    }
  }
  return lines;
}
