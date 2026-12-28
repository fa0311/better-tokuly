import { useQuery } from "@tanstack/react-query";
import { Held } from "#/components/ui/held";
import { sharedThingKey } from "#/lib/sign-in-answers";
import { useTranslation } from "#/lib/use-translation";

/** What `/oembed` says about a page everyone may see. */
interface PublicCard {
  title: string;
  author_name?: string;
  thumbnail_url: string;
}

/**
 * Above the sign-in or sign-up form of a visitor who opened a link to a thing (a video, a note,
 * a profile…): what the link is, when everyone may see it. It is the page's own preview card
 * (`/oembed`, the API's answer for a visitor without an account), so a thing that is not public,
 * or an account strangers may not find, shows nothing here, exactly as it shows no card elsewhere.
 */
export function SharedThing({ path }: { path?: string }) {
  const { t } = useTranslation("auth");
  // Unread is quiet: the sign-in form is whole without the picture of the link that led here.
  const card = useQuery({
    queryKey: sharedThingKey(path),
    queryFn: async (): Promise<PublicCard | null> => {
      const response = await fetch(`/oembed?path=${encodeURIComponent(path ?? "/")}`);
      // 404 is the answer for everything that has no card of its own.
      return response.ok ? response.json() : null;
    },
    enabled: Boolean(path),
    staleTime: 60_000,
    retry: false,
  });
  if (card.isLoading) return <Held />;
  if (!card.data) return null;
  return (
    <aside
      aria-label={t("shared.label")}
      data-testid="shared-thing"
      className="mb-5 rounded-2xl bg-surface-2 p-3"
    >
      <div className="flex items-center gap-3">
        <img
          src={card.data.thumbnail_url}
          alt=""
          className="size-16 shrink-0 rounded-xl border-2 border-ink bg-surface object-cover"
        />
        <div className="min-w-0">
          <p className="line-clamp-2 leading-snug font-black">{card.data.title}</p>
          {card.data.author_name && (
            <p className="truncate text-sm text-ink-soft">{card.data.author_name}</p>
          )}
        </div>
      </div>
      <p className="mt-2 text-sm font-bold text-ink-soft">{t("shared.lead")}</p>
    </aside>
  );
}
