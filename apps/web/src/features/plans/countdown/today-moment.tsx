import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Button } from "#/components/ui/button";
import { Sheet, SheetDescription, SheetTitle } from "#/components/ui/sheet";
import { dopamineFactor } from "#/lib/appearance";
import { usePersonBusy } from "#/lib/person-busy";
import { useTranslation } from "#/lib/use-translation";

const CONFETTI = ["🎉", "✨", "🎊", "⭐", "💜", "🌈"];

interface Piece {
  id: number;
  left: number;
  delay: number;
  seconds: number;
  rotate: number;
  size: number;
  glyph: string;
}

/** How much falls: follows the ドパガキ度, nothing when the device asks for reduced motion. */
function makeConfetti(emoji: string): Piece[] {
  if (
    typeof window === "undefined" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return [];
  const factor = dopamineFactor();
  if (factor <= 0) return [];
  const glyphs = emoji ? [emoji, ...CONFETTI] : CONFETTI;
  return Array.from({ length: Math.round(18 * factor) }, (_, id) => ({
    id,
    left: Math.random() * 100,
    delay: Math.random() * 1.8,
    seconds: 2.6 + Math.random() * 2.2,
    rotate: (Math.random() - 0.5) * 540,
    size: 1.4 + Math.random() * 1.6,
    glyph: glyphs[id % glyphs.length]!,
  }));
}

/**
 * "Today is the day": the whole screen for the moment a countdown reaches
 * zero (or a counter reaches a milestone) — the emoji, the name, confetti.
 */
export function TodayMoment({
  open,
  onOpenChange,
  emoji,
  title,
  kicker,
  detail,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  emoji: string;
  title: string /** The line above the title. */;
  kicker: string;
  detail?: string;
}) {
  const { t } = useTranslation("plans");
  const [pieces] = useState(() => makeConfetti(emoji));
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      fullScreen
      data-testid="today-moment"
      viewportClassName="z-[60]"
      className="items-center justify-center overflow-hidden bg-brand px-6 text-center text-on-brand"
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        {pieces.map((piece) => (
          <motion.span
            key={piece.id}
            className="absolute top-0 select-none"
            style={{ left: `${piece.left}%`, fontSize: `${piece.size}rem` }}
            initial={{ y: "-12vh", rotate: 0, opacity: 0 }}
            animate={{ y: "112vh", rotate: piece.rotate, opacity: [0, 1, 1, 0.8] }}
            transition={{
              duration: piece.seconds,
              delay: piece.delay,
              repeat: Number.POSITIVE_INFINITY,
              ease: "linear",
            }}
          >
            {piece.glyph}
          </motion.span>
        ))}
      </div>
      <div className="relative flex flex-col items-center">
        <span
          className="animate-float text-[7rem] leading-none drop-shadow-[0_6px_0_rgb(0_0_0/0.25)]"
          aria-hidden
        >
          {emoji || "🎉"}
        </span>
        <SheetDescription className="mt-6 animate-pop-in rounded-full border-[2.5px] border-[#17122b] bg-lime px-5 py-1.5 text-lg font-black text-[#17122b]">
          {kicker}
        </SheetDescription>
        <SheetTitle className="mt-4 max-w-lg animate-slide-up text-4xl leading-tight font-black break-words sm:text-5xl">
          {title}
        </SheetTitle>
        {detail && <p className="mt-3 text-lg font-bold opacity-90">{detail}</p>}
        <Button variant="secondary" size="lg" className="mt-10" onClick={() => onOpenChange(false)}>
          {t("countdown.momentClose")}
        </Button>
      </div>
    </Sheet>
  );
}

/** Per account: what one person celebrated is not seen by the next one on this browser. */
const MOMENT_SEEN_PREFIX = "tokuly.plans.momentSeen.";
const seenKey = (userId: string) => `${MOMENT_SEEN_PREFIX}${userId}`;

/** Whether the moment for `id` on `day` was shown to this account in this browser already (it opens by itself once). */
function momentSeen(userId: string, id: string, day: string): boolean {
  try {
    return (
      window.localStorage.getItem(seenKey(userId))?.split(",").includes(`${id}:${day}`) ?? false
    );
  } catch {
    return false;
  }
}

function markMomentSeen(userId: string, id: string, day: string): void {
  try {
    const seen = (window.localStorage.getItem(seenKey(userId)) ?? "").split(",").filter(Boolean);
    if (!seen.includes(`${id}:${day}`))
      window.localStorage.setItem(seenKey(userId), [...seen.slice(-30), `${id}:${day}`].join(","));
  } catch {
    // Shown again next time, then.
  }
}

/**
 * Whether the moment is open, and what opens and closes it. It opens by itself the first time its page
 * is looked at on the day (`day`, `undefined` on every other), once the person is done with what they
 * write or have open.
 */
export function useTodayMoment(userId: string, id: string, day: string | undefined) {
  const [open, setOpen] = useState(false);
  const due = day && userId && !momentSeen(userId, id, day) ? day : undefined;
  const busy = usePersonBusy(due !== undefined);
  useEffect(() => {
    if (due === undefined || busy) return;
    markMomentSeen(userId, id, due);
    setOpen(true);
  }, [due, busy, userId, id]);
  return [open, setOpen] as const;
}
