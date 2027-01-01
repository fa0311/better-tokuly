import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { common, social } from "@tokuly/api";
import { answerOf } from "@tokuly/core/answers";
import {
  bumpFlying,
  burstTop,
  confetti,
  effectId,
  effectShake,
  effectVibration,
  effectWords,
  type Flying,
  fliesAsPicture,
  flightEdge,
  flightLanding,
  flightTop,
  giftFlying,
  type MapEffect,
  RECAP_AFTER_MS,
  RECAP_APART_MS,
  type Room,
  reactionFlying,
  reactionRecap,
  SAID_WITH_EFFECTS,
  type Shake,
  stepsFlying,
} from "@tokuly/core/map";
import { MAP_ANSWERS } from "@tokuly/core/map/answers";
import { stampPicture, withStampName } from "@tokuly/core/map/stamp-picture";
import { saysItself } from "@tokuly/core/notifications/said-here";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { useVibrate } from "#/features/settings/preferences";
import { storeClient } from "#/features/stamps/api";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useLocations } from "#/stores/locations";
import { useMe } from "#/stores/session";
import { interactionClient } from "./data";
import { motionFactor, onEffect, onNews, useMotion } from "./effects";
import { useHappenings } from "./happenings-store";
import { useMap } from "./map-view";

/** Resolves once the browser has it, so that it is never seen half there. */
async function loadPicture(src: string): Promise<string> {
  await Object.assign(new Image(), { src }).decode();
  return src;
}

/** How tall one pill is: what flies stays under it. */
const PILL = 48;

/** By then every glyph of a flight has landed. */
const FLIGHT_MS = 5_000;

type Words = NonNullable<ReturnType<typeof effectWords>>;

interface Banner {
  id: number;
  user?: common.UserSummary;
  text: ReactNode;
  kind: string;
  icon?: string;
  /** Somebody needs help: it is read out at once. */
  urgent?: boolean;
}

/**
 * Plays what happens on the map for a moment: reactions flying between pins,
 * knocks and buzzes shaking the map, confetti for a bump or an arrival — and
 * says each of them in words too, for people who switched motion off.
 * Reactions that arrived while the app was closed are fetched once and
 * replayed as a recap.
 */
export function EffectsLayer() {
  const nameOf = useNameOf();
  const vibrate = useVibrate();
  const { t } = useTranslation("map");
  const map = useMap();
  const me = useMe();
  const queryClient = useQueryClient();
  const overlay = useRef<HTMLDivElement>(null);
  const pills = useRef<HTMLDivElement>(null);
  const [banners, setBanners] = useState<Banner[]>([]);
  const nextId = useRef(1);
  const played = useRef(new Set<string>());

  const say = (kind: string, { line, values, user }: Words) => {
    show({ kind, user, text: t(line, values) }, answerOf(MAP_ANSWERS, line).staysMs);
  };
  const show = (banner: Omit<Banner, "id">, staysMs = 4000) => {
    const id = nextId.current++;
    setBanners((list) => [...list.slice(-3), { id, ...banner }]);
    setTimeout(() => setBanners((list) => list.filter((entry) => entry.id !== id)), staysMs);
  };

  /** Where a person is on screen right now; `null` when they are not on the map. */
  const screenPoint = (userId: string | undefined): { x: number; y: number } | null => {
    if (!userId) return null;
    const locations = useLocations.getState();
    const position = userId === me?.user?.id ? locations.own : locations.friends[userId]?.position;
    if (!position) return null;
    const point = map.project([position.lng, position.lat]);
    return { x: point.x, y: point.y - 44 };
  };

  /** Down to where the map says something. */
  const clear = () => (pills.current?.offsetTop ?? 0) + PILL;

  /** The part of the map nothing covers: over the toasts, which on a phone stand across it. */
  const openRoom = (): Room & { x: number } => {
    const padding = map.getPadding();
    const box = map.getContainer().getBoundingClientRect();
    const x = ((padding.left ?? 0) + box.width - (padding.right ?? 0)) / 2;
    const toasts = [...document.querySelectorAll("[data-sonner-toast]")]
      .map((toast) => toast.getBoundingClientRect())
      .filter(({ left, right }) => left < box.left + x && box.left + x < right)
      .map(({ top }) => top - box.top);
    const bottom = Math.min(box.height - (padding.bottom ?? 0), ...toasts);
    return { x, top: padding.top ?? 0, bottom };
  };
  const visibleCentre = () => {
    const { x, top, bottom } = openRoom();
    return { x, y: (top + bottom) / 2 };
  };

  /** Lets `what` fly; an end that is `null` is with somebody who is not on the map: at its top edge. */
  const fly = (
    what: Flying | undefined,
    start: { x: number; y: number } | null,
    target: { x: number; y: number } | null,
    picture?: Promise<string | undefined>,
  ): (() => void) => {
    const layer = overlay.current;
    if (!layer || !what) return () => undefined;
    const under = clear();
    const { top, bottom } = openRoom();
    const room = { top: Math.max(top, under), bottom };
    const edge = {
      x: map.getContainer().getBoundingClientRect().width / 2,
      y: flightEdge(what, under),
    };
    const from = start ?? edge;
    const to = target ?? edge;
    const flying: Animation[] = [];
    for (const [i, glyph] of what.glyphs.entries()) {
      const particle = document.createElement("span");
      particle.textContent = glyph;
      const vary = (Math.random() - 0.5) * 10;
      particle.style.cssText = `position:absolute;left:0;top:0;font-size:${what.size + vary}px;line-height:1;will-change:transform,opacity;pointer-events:none`;
      layer.append(particle);
      if (fliesAsPicture(i))
        void picture?.then((src) => {
          if (!src) return;
          const image = Object.assign(document.createElement("img"), { src, alt: "" });
          image.style.cssText = `width:${what.pictureSize + vary}px;max-width:none`;
          particle.replaceChildren(image);
        });
      const midX = (from.x + to.x) / 2 + (Math.random() - 0.5) * what.apart;
      const midY = flightTop(what, from, to, Math.random() * what.apart * (2 / 3), under);
      const endX = to.x + ((Math.random() - 0.5) * what.apart) / 3;
      const endY = flightLanding(what, to, Math.random() - 0.5, room);
      const spin = (Math.random() - 0.5) * 80;
      const animation = particle.animate(
        [
          {
            transform: `translate(${from.x}px, ${from.y}px) translate(-50%, -50%) scale(0.2) rotate(0deg)`,
            opacity: 0,
          },
          {
            transform: `translate(${midX}px, ${midY}px) translate(-50%, -50%) scale(1.1) rotate(${spin}deg)`,
            opacity: 1,
            offset: 0.55,
          },
          {
            transform: `translate(${endX}px, ${endY}px) translate(-50%, -50%) scale(1) rotate(${spin / 2}deg)`,
            opacity: 1,
            offset: 0.85,
          },
          {
            transform: `translate(${endX}px, ${endY - 30}px) translate(-50%, -50%) scale(1.6) rotate(${spin / 2}deg)`,
            opacity: 0,
          },
        ],
        {
          duration: what.lastsMs * (0.84 + Math.random() * 0.32),
          delay: i * what.everyMs,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "both",
        },
      );
      animation.onfinish = animation.oncancel = () => particle.remove();
      flying.push(animation);
    }
    return () => {
      for (const animation of flying) animation.cancel();
    };
  };

  /** Ends what flies between these people the moment one of them is no longer seen precisely. */
  const whileSeen = (people: readonly string[], stop: () => void) => {
    const off = useHappenings.subscribe(({ layer }) => {
      if (people.every((id) => layer.people[id])) return;
      stop();
      off();
    });
    setTimeout(off, FLIGHT_MS);
  };

  const burst = (at: { x: number; y: number }) => {
    const layer = overlay.current;
    const what = confetti(motionFactor());
    if (!layer || !what) return;
    const under = clear();
    for (const glyph of what.glyphs) {
      const particle = document.createElement("span");
      particle.textContent = glyph;
      particle.style.cssText = `position:absolute;left:0;top:0;font-size:${what.size}px;line-height:1;will-change:transform,opacity;pointer-events:none`;
      layer.append(particle);
      const angle = Math.random() * 2 * Math.PI;
      const [least, most] = what.reach;
      const reach = least + Math.random() * (most - least);
      const down = Math.sin(angle) * reach;
      const top = burstTop(what, at, down, under);
      const animation = particle.animate(
        [
          {
            transform: `translate(${at.x}px, ${at.y}px) translate(-50%, -50%) scale(0.3)`,
            opacity: 1,
          },
          {
            transform: `translate(${at.x + Math.cos(angle) * reach}px, ${top}px) translate(-50%, -50%) scale(1.2) rotate(${Math.random() * 360}deg)`,
            opacity: 1,
            offset: 0.6,
          },
          {
            transform: `translate(${at.x + Math.cos(angle) * reach * 1.1}px, ${top + 100}px) translate(-50%, -50%) scale(0.8) rotate(${Math.random() * 720}deg)`,
            opacity: 0,
          },
        ],
        {
          duration: what.lastsMs,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "both",
        },
      );
      animation.onfinish = animation.oncancel = () => particle.remove();
    }
  };

  const shake = ({ through, lastsMs }: Shake) =>
    overlay.current?.closest<HTMLElement>("[data-map-frame]")?.animate(
      through.map(({ x, y }) => ({ transform: `translate(${x}px, ${y}px)` })),
      { duration: lastsMs, easing: "ease-in-out" },
    );

  const playReaction = (reaction: social.MapReaction, direction: "incoming" | "outgoing") => {
    const other = direction === "incoming" ? reaction.from?.id : reaction.toUserId;
    const mine = screenPoint(me?.user?.id) ?? visibleCentre();
    const theirs = screenPoint(other);
    const [from, to] = direction === "incoming" ? [theirs, mine] : [mine, theirs];
    const what = reactionFlying(reaction, motionFactor());
    fly(what, from, to, what && stampPicture(queryClient, storeClient, reaction, loadPicture));
  };

  useEffect(() => {
    // Left while a stamp's name was looked up: it was not seen, and comes with the next recap.
    let here = true;
    const heard = (effect: MapEffect) => {
      if (!here) return;
      const id = effectId(effect);
      if (id && played.current.has(id)) return;
      if (id) played.current.add(id);
      const words = effectWords(effect, (user) => nameOf({ user }));
      if (words) say(effect.kind, words);
      const pattern = effectVibration(effect);
      if (pattern) vibrate(pattern);
      const swings = effectShake(effect, motionFactor());
      if (swings) shake(swings);
      switch (effect.kind) {
        case "reaction":
          // Seen live: it must not come back in the next recap.
          if (id)
            void interactionClient()
              .ackMapReactions({ reactionIds: [id] })
              .catch(() => undefined);
          playReaction(effect.reaction, effect.direction);
          break;
        case "bump":
          burst(screenPoint(me?.user?.id) ?? visibleCentre());
          break;
        case "flight": {
          const place = (id: string | null) =>
            screenPoint(id ?? undefined) ?? (id === me?.user?.id ? visibleCentre() : null);
          const [from, to] = [place(effect.from), place(effect.to)];
          const what = (effect.what === "gift" ? giftFlying : bumpFlying)(motionFactor());
          const stops = [fly(what, from, to)];
          // Two who met: it goes both ways.
          if (effect.what === "bump") stops.push(fly(what, to, from));
          whileSeen(
            [effect.from, effect.to].filter((id): id is string => !!id && id !== me?.user?.id),
            () => {
              for (const stop of stops) stop();
            },
          );
          break;
        }
        case "newGround": {
          const at = screenPoint(me?.user?.id);
          if (!at) break;
          if (effect.region) burst(at);
          else fly(stepsFlying(motionFactor()), { x: at.x, y: at.y + 44 }, at);
          break;
        }
        case "celebrate": {
          const point = effect.at ? map.project([effect.at.lng, effect.at.lat]) : visibleCentre();
          burst({ x: point.x, y: point.y });
          break;
        }
      }
    };
    const off = onEffect((effect) => withStampName(queryClient, storeClient, effect, heard));
    return () => {
      here = false;
      off();
    };
  }, []);

  useEffect(() => saysItself(SAID_WITH_EFFECTS), []);
  useEffect(
    () =>
      onNews(({ text, icon, tone, staysMs }) =>
        show({ kind: "news", text, icon, urgent: tone === "failed" }, staysMs),
      ),
    [],
  );

  // Calm, or motion switched off: what is in the air is gone at once.
  const motion = useMotion();
  useEffect(() => {
    if (motion > 0) return;
    for (const animation of overlay.current?.getAnimations({ subtree: true }) ?? [])
      animation.cancel();
  }, [motion]);

  // Reactions that arrived while away: once per visit, as a recap.
  // Unread is quiet: the recap plays once more is read, and nobody is told that none came.
  const { data: pending } = useQuery({
    queryKey: ["social", "pendingMapReactions"],
    queryFn: async () => (await interactionClient().listPendingMapReactions({})).reactions,
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: 0,
  });
  useEffect(() => {
    const recap = reactionRecap(pending ?? [], played.current, (user) => nameOf({ user }));
    if (!recap) return;
    const { fresh, plays, from, words } = recap;
    for (const reaction of fresh) played.current.add(reaction.id);
    say("recap", { line: words.key, values: words.values, user: from });
    const timers = plays.map((reaction, index) =>
      setTimeout(() => playReaction(reaction, "incoming"), RECAP_AFTER_MS + index * RECAP_APART_MS),
    );
    void interactionClient()
      .ackMapReactions({ reactionIds: fresh.map((reaction) => reaction.id) })
      .then(() => queryClient.removeQueries({ queryKey: ["social", "pendingMapReactions"] }))
      .catch(() => undefined);
    return () => timers.forEach(clearTimeout);
  }, [pending]);

  return (
    <>
      <div
        ref={overlay}
        className="pointer-events-none absolute inset-0 z-40 overflow-hidden"
        aria-hidden
      />
      <div
        ref={pills}
        className="pointer-events-none absolute inset-x-0 top-24 z-40 flex flex-col items-center gap-2 px-4 md:top-6"
        aria-live="polite"
      >
        {banners.map((banner) => (
          <p
            key={banner.id}
            role={banner.urgent ? "alert" : "status"}
            data-testid={`effect-${banner.kind}`}
            className={cn(
              "sticker flex max-w-full animate-pop-in items-center gap-2 rounded-3xl py-1.5 pr-4 text-sm font-black",
              banner.urgent ? "bg-danger text-[#17122b]" : "glass",
              banner.user ? "pl-1.5" : "pl-4",
            )}
          >
            {banner.user && <Avatar user={banner.user} size="sm" />}
            {banner.icon && <span aria-hidden>{banner.icon}</span>}
            <span className={cn("min-w-0", banner.kind !== "news" && "truncate")}>
              {banner.text}
            </span>
          </p>
        ))}
      </div>
    </>
  );
}
