import { X } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";
import { cn } from "#/lib/cn";
import { useStandsOnBottom } from "#/lib/toast-room";

/**
 * A card that floats over a calm page above the tab bar and offers one thing (turn on push, get the
 * app). Nothing on the page moves when it comes or goes, and nothing is hidden for good behind it:
 * while it is up every page can be scrolled further by its height (`styles.css`), and toasts stop
 * above it. One at a time (`useFloating` of `#/lib/nudge`).
 */
export function FloatingOffer({
  label,
  dismissLabel,
  onDismiss,
  className,
  children,
  "data-testid": testId,
}: {
  label: string;
  dismissLabel: string;
  onDismiss(): void;
  className?: string;
  children: ReactNode;
  "data-testid"?: string;
}) {
  const card = useRef<HTMLDivElement>(null);
  const stands = useStandsOnBottom(card);
  useEffect(() => {
    const element = card.current;
    if (!element) return;
    const root = document.documentElement;
    const observer = new ResizeObserver(() =>
      root.style.setProperty("--floating-offer", `${element.offsetHeight}px`),
    );
    observer.observe(element);
    root.dataset.floatingOffer = "";
    return () => {
      observer.disconnect();
      delete root.dataset.floatingOffer;
      root.style.removeProperty("--floating-offer");
    };
  }, []);
  return (
    <aside
      aria-label={label}
      className="pointer-events-none absolute inset-x-0 bottom-0 z-40 flex justify-center px-4 typing:hidden pb-[calc(max(env(safe-area-inset-bottom),0.75rem)+5rem)] md:pb-6"
    >
      <div
        ref={stands}
        data-testid={testId}
        className={cn(
          "sticker pointer-events-auto relative flex w-full max-w-md animate-slide-up items-center gap-3 rounded-3xl p-3",
          className,
        )}
      >
        {children}
        {/* On the corner, so it takes no room from the text; the ring around it widens what a finger can hit. */}
        <button
          type="button"
          aria-label={dismissLabel}
          onClick={onDismiss}
          className="sticker-sm absolute -top-3 -right-2 grid size-8 place-items-center rounded-full bg-surface text-ink-soft before:absolute before:-inset-2 before:content-[''] hover:text-ink"
        >
          <X className="size-4" />
        </button>
      </div>
    </aside>
  );
}
