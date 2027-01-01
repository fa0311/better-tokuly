import { Button } from "#/components/ui/button";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

/**
 * Something this browser could not show, in its place: what, why, and another try. The whole page
 * (`RouteError`), or with `within` a part of one, whose size it takes.
 */
export function CannotShow({
  emoji,
  title,
  body,
  onRetry,
  within,
}: {
  emoji: string;
  title: string;
  body: string;
  onRetry(): void;
  within?: boolean;
}) {
  const { t } = useTranslation("errors");
  const Title = within ? "p" : "h1";
  return (
    <div className={within ? "max-w-xs" : "max-w-sm"}>
      <div className={within ? "text-3xl" : "text-6xl"}>{emoji}</div>
      <Title className={cn("font-black", within ? "mt-1 text-base" : "mt-4 text-2xl")}>
        {title}
      </Title>
      <p className={cn("leading-relaxed text-ink-soft", within ? "mt-1 text-xs" : "mt-2 text-sm")}>
        {body}
      </p>
      {/* The main action is that of what is around it. */}
      <Button
        variant={within ? "secondary" : "primary"}
        size={within ? "sm" : "md"}
        className={within ? "mt-3" : "mt-6"}
        onClick={onRetry}
      >
        {t("route.retry")}
      </Button>
    </div>
  );
}

/** Whether a map could not be drawn because the browser has no WebGL2 (or no more of it to give). */
export const withoutWebGl = (error: unknown): boolean =>
  error instanceof Error && /WebGL/i.test(error.message);

/** In place of a map that this browser cannot draw: said so plainly instead of a generic failure. */
export function NoMap({ onRetry, within }: { onRetry(): void; within?: boolean }) {
  const { t } = useTranslation("errors");
  return (
    <CannotShow
      emoji="🗺️"
      title={t("route.webGlTitle")}
      body={t("route.webGlBody")}
      onRetry={onRetry}
      within={within}
    />
  );
}
