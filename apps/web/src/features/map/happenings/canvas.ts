import {
  BADGE_POINTS,
  BUBBLE_POINTS,
  type Cover,
  type Drawn,
  drawnAt,
  ECHO_LASTS_MS,
  echoPlace,
  type Happening,
  IDLE_MOTION_MS,
  joinedPairs,
  layOut,
  type PinHost,
  stirredBy,
} from "@tokuly/core/happenings";
import type { Map as MapLibreMap } from "maplibre-gl";
import type { Playing } from "../happenings-store";
import { PIN_LAYERS } from "../layers";
import { facePoint, onPinsChanged, pinsOn } from "../pin-hosts";
import { EDGE, readLook, type Sprite, Sprites } from "./sprites";

/** The bubbles are laid out again at most this often while the map moves; they move with it anyway. */
const LAYOUT_EVERY_MS = 120;
const POP_MS = 650;
/** How long what was just posted is read out before it settles into its bubble. */
const SPEECH_MS = 4_500;
/** The round buttons along the map's right edge: what is said stays clear of them. */
const BUTTONS_POINTS = 76;
/** Idle motion (rings, bobbing) is drawn every other frame of a 60 Hz screen. */
const IDLE_FRAME_MS = 30;
/** Idle motion dies down over the last of its time, so that nothing jumps when it ends. */
const SETTLES_MS = 600;
const SPARKS = 12;
/** So many things burst out at a time; the rest is simply there. */
const POPS = 6;

export interface LayerScene {
  viewerId: string;
  shown: readonly Happening[];
  sosIds: ReadonlySet<string>;
  playing: Playing | null;
  /** What covers the map at the top: the tabs, the row of today, and the status line. */
  covered: readonly Cover[];
  calm: boolean;
  /** How lively motion may be; 0 draws only when something changed. */
  motion: number;
  focusedKey: string | null;
  /** What is new to the viewer. */
  unseen: ReadonlySet<string>;
  /** What was posted here before and may show for a moment, with how long ago that was. */
  echo: { thing: Happening; ago: string } | null;
  /** How long until a planned thing begins, as its flag says it. */
  until(thing: Happening): string | undefined;
}

/** A pop that runs: when it began, and with what it bursts. */
interface Pop {
  id: string;
  at: number;
}

interface Speech {
  entry: Drawn;
  age: number;
  sprite: Sprite;
  x: number;
  y: number;
}

/**
 * Draws the happenings layer over the map: one canvas between the pins and
 * the pins in front, repainted with the map's own frames while it moves and
 * by its own clock while something on it does. Idle motion rests a few seconds
 * after the last thing came or went (`IDLE_MOTION_MS`). Nothing runs while the
 * page is hidden or nothing on the layer is in motion.
 */
export class HappeningsCanvas {
  readonly element = document.createElement("canvas");
  /** The lines between those who talk, below: they stay while the voices on them run. */
  private readonly ropes = document.createElement("canvas");
  /** For browser tests and the console: what is really drawn, and what a frame costs. */
  readonly probe = { drawn: [] as readonly Drawn[], frames: 0, spentMs: 0, ropes: 0 };

  private readonly context: CanvasRenderingContext2D;
  private readonly ropeContext: CanvasRenderingContext2D;
  /** What the lines were last drawn for. */
  private ropesFor = "";
  private readonly density = Math.min(2, window.devicePixelRatio || 1);
  private look = readLook();
  private readonly sprites = new Sprites(this.look, this.density, () => this.touch());
  private scene: LayerScene = {
    viewerId: "",
    shown: [],
    sosIds: new Set(),
    playing: null,
    covered: [],
    calm: false,
    motion: 0,
    focusedKey: null,
    unseen: new Set(),
    echo: null,
    until: () => undefined,
  };
  private drawn: readonly Drawn[] = [];
  /** The cards on the map in the last frame: each is one thing to tap. */
  private speaking: readonly Speech[] = [];
  private keys = "";
  private pops: Pop[] = [];
  /** The echo that shows, and since when it does. */
  private echo: Pop | null = null;
  private laidOutAt = 0;
  private stale = true;
  private frame = 0;
  private paintedAt = 0;
  /** When the layer was last set in motion, and by what. */
  private stirredAt = performance.now();
  private stirred = "";
  /** How far the colours of a story's ring have turned: they stop where they are and go on from there. */
  private turned = 0;
  private movedAt = 0;
  /** The map's size, asked for only when it changes: asking makes the browser lay the page out. */
  private width = 0;
  private height = 0;
  private readonly undo: (() => void)[] = [];
  private pressed: { x: number; y: number } | null = null;

  constructor(
    private readonly map: MapLibreMap,
    private readonly on: {
      /** What is drawn changed: other things, or in another form. */
      drawn(drawn: readonly Drawn[]): void;
      open(drawn: Drawn): void;
    },
  ) {
    this.context = this.element.getContext("2d") as CanvasRenderingContext2D;
    this.ropeContext = this.ropes.getContext("2d") as CanvasRenderingContext2D;
    this.element.dataset.testid = "happenings";
    this.element.setAttribute("aria-hidden", "true");
    for (const [canvas, layer] of [
      [this.ropes, PIN_LAYERS.ropes],
      [this.element, PIN_LAYERS.happenings],
    ] as const)
      canvas.style.cssText = `position:absolute;left:0;top:0;pointer-events:none;z-index:${layer};contain:strict`;
    this.ropes.setAttribute("aria-hidden", "true");
    Object.assign(this.element, { tokulyHappenings: this.probe });
    const container = map.getCanvasContainer();
    container.append(this.ropes, this.element);

    // The map moved within its own frame: the layer moves in the same one.
    const moved = () => {
      this.movedAt = performance.now();
      this.paint(this.movedAt);
    };
    const touched = () => this.touch();
    const resized = () => {
      this.width = map.getContainer().clientWidth;
      this.height = map.getContainer().clientHeight;
      this.touch();
    };
    resized();
    const visible = () => {
      this.stirredAt = performance.now();
      this.wake();
    };
    map.on("move", moved);
    map.on("moveend", touched);
    map.on("resize", resized);
    document.addEventListener("visibilitychange", visible);
    this.undo.push(
      () => map.off("move", moved),
      () => map.off("moveend", touched),
      () => map.off("resize", resized),
      () => document.removeEventListener("visibilitychange", visible),
      onPinsChanged(map, touched),
    );
    const themed = new MutationObserver(() => {
      this.look = readLook();
      this.sprites.setLook(this.look);
      this.ropesFor = "";
      this.touch();
    });
    themed.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "data-dopa"],
    });
    this.undo.push(() => themed.disconnect());

    const press = (event: PointerEvent) => {
      this.pressed = this.pointOf(event);
    };
    // Before the pins and the map hear of the tap: a bubble lies over both.
    const tap = (event: MouseEvent) => {
      const point = this.pointOf(event);
      const from = this.pressed;
      if (from && Math.hypot(from.x - point.x, from.y - point.y) > 8) return;
      const hit = this.hit(point);
      if (!hit) return;
      event.stopPropagation();
      event.preventDefault();
      this.on.open(hit);
    };
    const hover = (event: MouseEvent) => {
      if (event.buttons === 0)
        map.getCanvas().style.cursor = this.hit(this.pointOf(event)) ? "pointer" : "";
    };
    container.addEventListener("pointerdown", press, true);
    container.addEventListener("click", tap, true);
    container.addEventListener("mousemove", hover);
    this.undo.push(
      () => container.removeEventListener("pointerdown", press, true),
      () => container.removeEventListener("click", tap, true),
      () => container.removeEventListener("mousemove", hover),
    );
  }

  destroy(): void {
    cancelAnimationFrame(this.frame);
    for (const undo of this.undo) undo();
    this.ropes.remove();
    this.element.remove();
  }

  /** What the layer shows from now on. What is not in it is gone with this call, mid-animation too. */
  show(scene: LayerScene): void {
    const stirred = `${scene.calm} ${scene.motion} ${stirredBy(scene.shown)}`;
    if (stirred !== this.stirred) this.stirredAt = performance.now();
    this.stirred = stirred;
    this.scene = scene;
    const ids = new Set(scene.shown.map((thing) => thing.id));
    this.pops = scene.motion > 0 ? this.pops.filter((pop) => ids.has(pop.id)) : [];
    if (scene.playing) ids.add("playing");
    if (scene.echo) ids.add(scene.echo.thing.id);
    if (scene.echo?.thing.id !== this.echo?.id) this.echo = null;
    this.element.dataset.playing = scene.playing?.user.id ?? "";
    this.sprites.keep(ids);
    this.stale = true;
    this.paint(performance.now());
    this.wake();
  }

  /** Lets things pop: they were just posted. */
  pop(things: readonly Happening[]): void {
    if (this.scene.motion === 0 || document.hidden) return;
    const now = performance.now();
    // Several at once follow each other, so that each is seen.
    const next = things.slice(0, POPS).map(({ id }, index) => ({ id, at: now + index * 450 }));
    // A day that is played has more to say than can be read: the newest is said.
    this.pops = [...this.pops, ...next].slice(-POPS);
    this.wake();
  }

  private touch(): void {
    this.stale = true;
    this.wake();
  }

  private wake(): void {
    if (!this.frame && !document.hidden) this.frame = requestAnimationFrame(this.tick);
  }

  private readonly tick = (now: number) => {
    this.frame = 0;
    if (document.hidden) return;
    const busy = this.pops.length > 0;
    // While the camera moves its frames paint the layer: once a frame, not twice.
    if (performance.now() - this.movedAt < 50) return this.wake();
    if (this.stale || busy || now - this.paintedAt >= IDLE_FRAME_MS) this.paint(now);
    if (this.stale || busy || this.inMotion()) this.wake();
  };

  private inMotion(): boolean {
    if (this.scene.motion === 0 || this.scene.calm || this.drawn.length === 0) return false;
    return this.echo !== null || this.idleMotion(performance.now()) > 0;
  }

  /** How lively what moves by itself is now: as motion may be, then dying down to rest. */
  private idleMotion(now: number): number {
    if (this.scene.calm) return 0;
    return this.scene.motion * clamped((this.stirredAt + IDLE_MOTION_MS - now) / SETTLES_MS);
  }

  private pointOf(event: MouseEvent): { x: number; y: number } {
    const box = this.map.getContainer().getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  }

  private hit(point: { x: number; y: number }): Drawn | undefined {
    const said = this.speaking.findLast(
      ({ x, y, sprite }) =>
        Math.abs(point.x - x) <= sprite.x - EDGE &&
        point.y >= y - sprite.y + EDGE &&
        point.y <= y + BUBBLE_POINTS / 2,
    );
    // The card is about its one thing, whatever else is at the pin.
    if (said) return { ...said.entry, more: 0, things: [said.entry.top] };
    const placed = this.placed();
    const echo = placed.find(({ form }) => form === "echo");
    const card =
      this.scene.echo && this.sprites.echoSize(this.scene.echo.thing, this.scene.echo.ago);
    if (
      echo &&
      card &&
      Math.abs(point.x - echo.x) <= card.width / 2 &&
      Math.abs(point.y - echo.y) <= card.height / 2
    )
      return echo;
    return drawnAt(
      placed.filter((entry) => entry !== echo),
      point.x,
      point.y,
    );
  }

  private hosts(): Map<string, PinHost> {
    const hosts = new Map<string, PinHost>();
    for (const pin of pinsOn(this.map).values()) {
      const at = facePoint(this.map, pin);
      if (at.x < -200 || at.y < -200 || at.x > this.width + 200) continue;
      if (at.y > this.height + 200) continue;
      hosts.set(pin.id, { id: pin.id, memberIds: pin.memberIds, size: pin.face.size, ...at });
    }
    return hosts;
  }

  private layOut(hosts: Map<string, PinHost>, now: number): void {
    const { viewerId, shown, sosIds, covered, calm, unseen, echo } = this.scene;
    const pins = [...hosts.values()];
    const project = ({ lng, lat }: { lng: number; lat: number }) => this.map.project([lng, lat]);
    const view = { project, width: this.width, height: this.height, covered };
    this.laidOutAt = now;
    this.stale = false;
    this.drawn = layOut({
      shown,
      hosts: pins,
      sosIds,
      ...view,
      zoom: this.map.getZoom(),
      calm,
      popping: new Set(this.pops.filter(({ at }) => at <= now).map(({ id }) => id)),
      unseen,
    });
    if (echo) {
      const place = echoPlace({
        thing: echo.thing,
        viewerId,
        drawn: this.drawn,
        hosts: pins,
        ...view,
        buttons: BUTTONS_POINTS,
        card: this.sprites.echoSize(echo.thing, echo.ago),
      });
      if (place) {
        this.echo ??= { id: echo.thing.id, at: now };
        this.drawn = [...this.drawn, place];
      }
    }
    this.probe.drawn = this.drawn;
    const keys = this.drawn.map(
      ({ key, top, more, form, unseen }) => `${key} ${top.id} ${more} ${form} ${unseen}`,
    );
    // A map on the move changes this many times a second: it is told once it rests (`moveend`).
    if (keys.join() === this.keys || this.map.isMoving()) return;
    this.keys = keys.join();
    this.on.drawn(this.drawn);
  }

  /** The layout's things where the camera has them in this very frame. */
  private placed(hosts = this.hosts()): Drawn[] {
    return this.drawn.flatMap((entry) => {
      if (entry.ground) {
        const { x, y } = this.map.project([entry.ground.lng, entry.ground.lat]);
        return [{ ...entry, x: x + (entry.aside ?? 0), y: y - (entry.above ?? 0) }];
      }
      const host = hosts.get(entry.key.slice("pin:".length));
      if (!host || !entry.face) return [];
      const dx = host.x - entry.face.x;
      const dy = host.y - entry.face.y;
      return [{ ...entry, x: entry.x + dx, y: entry.y + dy, face: host }];
    });
  }

  private paint(now: number): void {
    if (document.hidden) return;
    const begun = performance.now();
    const { context, density } = this;
    const width = Math.round(this.width * density);
    const height = Math.round(this.height * density);
    if (this.element.width !== width || this.element.height !== height) {
      for (const canvas of [this.element, this.ropes]) {
        canvas.width = width;
        canvas.height = height;
        canvas.style.width = `${this.width}px`;
        canvas.style.height = `${this.height}px`;
      }
      this.ropesFor = "";
    }
    context.setTransform(density, 0, 0, density, 0, 0);
    context.clearRect(0, 0, this.width, this.height);

    // What was just posted is still being said: the layer rests after it.
    if (this.pops.length > 0) this.stirredAt = now;
    const before = this.pops.length;
    this.pops = this.pops.filter((pop) => now - pop.at < SPEECH_MS);
    if (this.pops.length < before) this.stale = true;
    const hosts = this.hosts();
    if (this.stale || now - this.laidOutAt > LAYOUT_EVERY_MS) this.layOut(hosts, now);
    const motion = this.scene.calm ? 0 : this.scene.motion;
    const placed = this.placed(hosts);
    const idle = this.idleMotion(now);
    // After a rest the last frame is long ago.
    this.turned += (Math.min(now - this.paintedAt, 2 * IDLE_FRAME_MS) / 1400) * clamped(idle);
    this.lines(hosts, now, idle);
    for (const entry of placed) this.ring(entry, now, idle);
    this.takeTurns(placed, now);
    const speaking: Speech[] = [];
    // The most urgent last: it lies over the others.
    for (const entry of [...placed].reverse()) {
      if (entry.form === "echo") continue;
      const pop = this.pops.find(({ id }) => id === entry.top.id);
      if (pop && now < pop.at) continue;
      if (pop && entry.top.title && entry.form === "bubble") {
        const speech = this.speechOf(entry, now - pop.at);
        // Two at the same spot speak one after the other: the later one begins when it can be read.
        if (speaking.some((other) => cover(speech, other))) pop.at = now;
        else speaking.push(speech);
      } else this.item(entry, pop ? now - pop.at : Number.POSITIVE_INFINITY, now, motion, idle);
    }
    for (const speech of speaking) this.speech(speech, motion);
    this.speaking = speaking;
    const echo = placed.find(({ form }) => form === "echo");
    if (echo) this.echoes(echo, now, motion);
    this.reel();
    this.paintedAt = now;
    this.probe.frames += 1;
    this.probe.spentMs += performance.now() - begun;
  }

  /** Several popped at one pin: each is shown in its turn, the next when the one before is done. */
  private takeTurns(placed: readonly Drawn[], now: number): void {
    for (const { top, things } of placed) {
      if (things.length < 2 || !this.pops.some(({ id }) => id === top.id)) continue;
      for (const pop of this.pops)
        if (pop.id !== top.id && pop.at <= now && things.some(({ id }) => id === pop.id))
          pop.at = now;
    }
  }

  private stamp(sprite: Sprite, x: number, y: number, scale = 1, angle = 0): void {
    const { context } = this;
    context.save();
    context.translate(x, y);
    if (angle) context.rotate(angle);
    if (scale !== 1) context.scale(scale, scale);
    context.drawImage(sprite.image, -sprite.x, -sprite.y, sprite.width, sprite.height);
    context.restore();
  }

  private item(entry: Drawn, age: number, now: number, motion: number, idle: number): void {
    const seed = phase(entry.key);
    const bob = Math.sin(now / 620 + seed * 6) * 2 * idle;
    const tilt = entry.form === "bubble" ? (seed - 0.5) * 0.14 : 0;
    const sprite =
      entry.form === "bubble"
        ? this.sprites.bubble(entry, this.scene.until(entry.top))
        : entry.form === "stack"
          ? this.sprites.stack(entry, this.scene.until(entry.top))
          : this.sprites.badge(entry);
    this.stamp(sprite, entry.x, entry.y + bob, spring(age), tilt + bob * 0.006);
    if (entry.unseen) {
      const badge = entry.form === "badge";
      const reach = (badge ? BADGE_POINTS : BUBBLE_POINTS) / 2 - 2;
      this.newMark(entry.x + (badge ? -reach : reach), entry.y - reach + bob, spring(age));
    }
    if (age < POP_MS) this.sparks(entry.x, entry.y, age / POP_MS, motion);
    if (entry.key !== this.scene.focusedKey) return;
    const size = (entry.form === "badge" ? BADGE_POINTS : BUBBLE_POINTS) + 12;
    this.stroke(entry.x, entry.y, size, 20, this.look.brand, 4);
  }

  /** New to the viewer: a dot on the corner no other mark has, which on a badge is another one. */
  private newMark(x: number, y: number, scale: number): void {
    const { context, look } = this;
    context.beginPath();
    context.arc(x, y, 6 * scale, 0, Math.PI * 2);
    context.fillStyle = look.danger;
    context.fill();
    context.strokeStyle = look.surface;
    context.lineWidth = 2.5;
    context.stroke();
  }

  /** The card of what was said, kept clear of the map's edges and buttons. */
  private speechOf(entry: Drawn, age: number): Speech {
    const half = this.sprites.speech(entry).width / 2;
    const right = this.width - BUTTONS_POINTS - half + 12;
    const x = Math.max(half - 8, Math.min(entry.x, right));
    // In steps: each is a card of its own.
    const sprite = this.sprites.speech(entry, Math.round((entry.x - x) / 8) * 8);
    return { entry, age, sprite, x, y: entry.y };
  }

  private speech({ entry, age, sprite, x, y }: Speech, motion: number): void {
    // Said, then drawn together into the bubble it settles as.
    const scale = Math.min(spring(age), Math.max(0.3, Math.min(1, (SPEECH_MS - age) / 220)));
    this.stamp(sprite, x, y, scale, Math.sin(age / 90) * 0.05 * Math.max(0, 1 - age / 700));
    if (age < POP_MS) this.sparks(entry.x, y, age / POP_MS, motion);
  }

  /** What was here before comes up at its spot, says how long ago that was, and is gone. */
  private echoes(entry: Drawn, now: number, motion: number): void {
    const { echo } = this.scene;
    if (!echo || !this.echo) return;
    const age = now - this.echo.at;
    const sprite = this.sprites.speech(entry, -Math.round(entry.aside ?? 0), echo.ago);
    const { height } = this.sprites.echoSize(echo.thing, echo.ago);
    const scale = motion ? Math.min(spring(age), clamped((ECHO_LASTS_MS - age) / 220)) : 1;
    this.stamp(sprite, entry.x, entry.y + (height - BUBBLE_POINTS) / 2, scale);
    if (entry.key === this.scene.focusedKey)
      this.stroke(entry.x, entry.y, height + 10, 20, this.look.brand, 4);
  }

  private sparks(x: number, y: number, progress: number, motion: number): void {
    if (!motion) return;
    const { context, look } = this;
    const colors = [look.pink, look.sun, look.lime, look.sky, look.brand];
    const eased = 1 - (1 - progress) ** 3;
    for (let index = 0; index < SPARKS; index++) {
      const angle = (index / SPARKS) * Math.PI * 2 + 0.3;
      const reach = 30 + eased * (34 + (index % 3) * 12) * motion;
      context.globalAlpha = 1 - progress;
      context.fillStyle = colors[index % colors.length] as string;
      context.beginPath();
      context.arc(
        x + Math.cos(angle) * reach,
        y + Math.sin(angle) * reach + progress * progress * 18,
        (index % 2 ? 4.5 : 3) * (1 - progress * 0.5),
        0,
        Math.PI * 2,
      );
      context.fill();
    }
    context.globalAlpha = 1;
  }

  private stroke(
    x: number,
    y: number,
    size: number,
    radius: number,
    color: string | CanvasGradient,
    width: number,
  ): void {
    const { context } = this;
    context.beginPath();
    context.roundRect(x - size / 2, y - size / 2, size, size, radius);
    context.strokeStyle = color;
    context.lineWidth = width;
    context.stroke();
  }

  /** Around the face: red and beating while they broadcast, the house's colours for a story. */
  private ring({ ring, face, key }: Drawn, now: number, idle: number): void {
    if (!ring || !face) return;
    const { context, look } = this;
    const size = face.size + 7;
    if (ring === "live") {
      if (idle)
        for (const lag of [0, 0.5]) {
          const beat = (now / 1500 + lag + phase(key)) % 1;
          context.globalAlpha = (1 - beat) * 0.55 * clamped(idle);
          this.stroke(face.x, face.y, size + beat * 34, 22 + beat * 16, look.danger, 5);
        }
      context.globalAlpha = 1;
      this.stroke(face.x, face.y, size, 22, look.danger, 5);
      return;
    }
    const gradient = context.createConicGradient(0.8 + this.turned, face.x, face.y);
    for (const [at, color] of [
      [0, look.brand],
      [0.33, look.pink],
      [0.66, look.sun],
      [1, look.brand],
    ] as const)
      gradient.addColorStop(at, color);
    this.stroke(face.x, face.y, size, 22, gradient, 5);
  }

  /** Between those who are in one call or room, with voices running along. */
  private lines(hosts: Map<string, PinHost>, now: number, idle: number): void {
    const ropes = this.ropesBetween(hosts);
    const drawnFor = ropes
      .flat()
      .flatMap(({ x, y, size }) => [Math.round(x * 2), Math.round(y * 2), size])
      .join();
    if (drawnFor !== this.ropesFor) {
      this.ropesFor = drawnFor;
      this.probe.ropes += 1;
      this.drawRopes(ropes);
    }
    if (idle) for (const rope of ropes) this.voices(rope, now, clamped(idle));
  }

  private ropesBetween(hosts: Map<string, PinHost>): [PinHost, PinHost][] {
    const { viewerId, shown, sosIds } = this.scene;
    const hostOf = (id: string) => [...hosts.values()].find((host) => host.memberIds.includes(id));
    return joinedPairs(shown, viewerId, sosIds).flatMap((pair) => {
      const [from, to] = pair.map(hostOf);
      return from && to && from !== to ? [[from, to] as [PinHost, PinHost]] : [];
    });
  }

  private drawRopes(ropes: readonly [PinHost, PinHost][]): void {
    const { ropeContext: context, look, density } = this;
    context.setTransform(density, 0, 0, density, 0, 0);
    context.clearRect(0, 0, this.width, this.height);
    for (const [mine, theirs] of ropes) {
      const middle = bend(mine, theirs);
      context.save();
      this.clipFaces(context, mine, theirs);
      context.lineCap = "round";
      for (const [color, width] of [
        [look.ink, 8],
        [look.mint, 4],
      ] as const) {
        context.beginPath();
        context.moveTo(mine.x, mine.y);
        context.quadraticCurveTo(middle.x, middle.y, theirs.x, theirs.y);
        context.strokeStyle = color;
        context.lineWidth = width;
        context.stroke();
      }
      context.restore();
    }
  }

  private voices([mine, theirs]: [PinHost, PinHost], now: number, seen: number): void {
    const { context, look } = this;
    const middle = bend(mine, theirs);
    context.save();
    this.clipFaces(context, mine, theirs);
    context.globalAlpha = seen;
    for (let index = 0; index < 4; index++) {
      const way = (now / 2200 + index / 4) % 1;
      const t = index % 2 ? way : 1 - way;
      const x = (1 - t) ** 2 * mine.x + 2 * (1 - t) * t * middle.x + t * t * theirs.x;
      const y = (1 - t) ** 2 * mine.y + 2 * (1 - t) * t * middle.y + t * t * theirs.y;
      context.beginPath();
      context.arc(x, y, 5, 0, Math.PI * 2);
      context.fillStyle = index % 2 ? look.sun : look.surface;
      context.strokeStyle = look.ink;
      context.lineWidth = 2;
      context.fill();
      context.stroke();
    }
    context.restore();
  }

  /** From the edge of one face to the edge of the other, never across them. */
  private clipFaces(context: CanvasRenderingContext2D, ...faces: PinHost[]): void {
    context.beginPath();
    context.rect(0, 0, this.width, this.height);
    for (const { x, y, size } of faces)
      context.roundRect(x - size / 2 - 2, y - size / 2 - 2, size + 4, size + 4, 20);
    context.clip("evenodd");
  }

  private reel(): void {
    const { playing } = this.scene;
    if (!playing) return;
    const { x, y } = this.map.project([playing.lng, playing.lat]);
    this.stamp(this.sprites.playing(playing.user, playing.label), x, y);
  }
}

/** What a line between two faces is bent towards: it hangs upwards, like a thrown rope. */
function bend(one: PinHost, other: PinHost): { x: number; y: number } {
  const up = Math.min(70, Math.hypot(other.x - one.x, other.y - one.y) * 0.22);
  return { x: (one.x + other.x) / 2, y: (one.y + other.y) / 2 - up };
}

function cover(one: Speech, other: Speech): boolean {
  return (
    Math.abs(one.x - other.x) < (one.sprite.width + other.sprite.width) / 2 - 24 &&
    Math.abs(one.y - other.y) < (one.sprite.height + other.sprite.height) / 2 - 24
  );
}

const clamped = (share: number) => Math.min(1, Math.max(0, share));

/** Overshoots and comes to rest: how everything of the house appears. */
function spring(age: number): number {
  if (age >= POP_MS) return 1;
  const t = age / POP_MS;
  return Math.max(0, 1 - Math.exp(-6 * t) * Math.cos(11 * t));
}

/** 0 to 1 by the key: things next to each other do not move in step. */
function phase(key: string): number {
  let hash = 0;
  for (let index = 0; index < key.length; index++) hash = (hash * 31 + key.charCodeAt(index)) | 0;
  return Math.abs(hash % 1000) / 1000;
}
