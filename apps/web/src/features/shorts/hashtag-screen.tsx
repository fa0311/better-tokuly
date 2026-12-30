import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { errorReason, shorts } from "@tokuly/api";
import { hashtagCounts } from "@tokuly/core/shorts";
import { Flame, Hash } from "lucide-react";
import { useState } from "react";
import { Heading } from "#/components/ui/block";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { LoadFailed } from "#/components/ui/load-failed";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { Nothing } from "#/features/create/nothing";
import { useTranslation } from "#/lib/use-translation";
import { discoveryClient, shortKeys } from "./api";
import { ShortList } from "./short-tile";

const { HashtagSort } = shorts;

/** `/shorts/tags/<tag>`: the public shorts carrying a hashtag, the best first or the newest. */
export function HashtagScreen({ tag }: { tag: string }) {
  const { t, i18n } = useTranslation(["shorts", "notes"]);
  const [sort, setSort] = useState<shorts.HashtagSort>(HashtagSort.TOP);
  const name = tag.replace(/^[#＃]/, "").toLowerCase();
  const hashtag = useQuery({
    queryKey: shortKeys.hashtag(name),
    queryFn: async () => (await discoveryClient().getHashtag({ tag: name })).hashtag!,
    retry: false,
  });
  const info = hashtag.data;
  // A tag nothing public carries is simply an empty page; anything else is an error to show.
  const missing = errorReason(hashtag.error) === "HASHTAG_NOT_FOUND";

  return (
    <Page title={t("notes:tag.title")} back="/shorts/tags" wide>
      {hashtag.isLoadingError && !missing ? (
        <LoadFailed error={hashtag.error} retry={() => void hashtag.refetch()} namespace="shorts" />
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-3">
            {/* A width of its own to start from: beside a long tag on a phone the choice goes below it. */}
            <div className="flex min-w-0 grow basis-64 items-center gap-4">
              <span className="sticker grid size-14 shrink-0 place-items-center rounded-3xl bg-sky text-[#17122b]">
                <Hash className="size-7" />
              </span>
              <div className="min-w-0">
                {/* The page's subject: its header says only what kind of page it is. */}
                <Heading level={1} className="break-all">
                  #{name}
                </Heading>
                <p className="text-sm font-bold text-ink-soft" data-testid="hashtag-counts">
                  {info
                    ? hashtagCounts(t, i18n.language, info)
                    : missing
                      ? hashtagCounts(t, i18n.language, { shortCount: 0, viewCount: 0 })
                      : "…"}
                </p>
                {info && info.trendingRank > 0 && (
                  <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-sun px-2.5 py-0.5 text-xs font-black text-[#17122b]">
                    <Flame className="size-3.5" aria-hidden />
                    {t("hashtag.trending", { rank: info.trendingRank })}
                  </p>
                )}
              </div>
            </div>
            <ChoiceChips
              label={t("hashtag.sortLabel")}
              value={sort}
              onChange={(next) => setSort(next)}
              options={[
                { value: HashtagSort.TOP, label: t("hashtag.sort.top") },
                { value: HashtagSort.RECENT, label: t("hashtag.sort.recent") },
              ]}
            />
          </div>
          <ShortList
            context={{ kind: "hashtag", key: name }}
            options={{ sort }}
            empty={
              <EmptyState
                emoji="🏷️"
                title={t("hashtag.empty", { tag: name })}
                body={t("hashtag.emptyBody")}
                action={
                  <Link
                    to="/shorts/new"
                    search={{ tag: name }}
                    className="pressable sticker inline-flex h-11 items-center rounded-full bg-brand px-5 font-bold text-on-brand"
                  >
                    {t("hashtag.post")}
                  </Link>
                }
              />
            }
          />
        </>
      )}
    </Page>
  );
}

/** `/shorts/tags`: the hashtags that are being used and watched most right now. */
export function TrendingTagsScreen() {
  const { t, i18n } = useTranslation("shorts");
  const query = useQuery({
    queryKey: shortKeys.trendingHashtags,
    queryFn: async () => (await discoveryClient().listTrendingHashtags({ limit: 50 })).hashtags,
  });
  return (
    <Page title={t("tags.title")} back="/shorts">
      {notRead(query) ? (
        <NotRead
          query={query}
          namespace="shorts"
          loading={
            <div className="flex flex-col gap-2">
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} className="h-16" />
              ))}
            </div>
          }
        />
      ) : query.data.length === 0 ? (
        <Nothing of="shortTags" />
      ) : (
        <ol className="flex flex-col gap-1">
          {query.data.map((hashtag, index) => (
            <li key={hashtag.tag}>
              <Row
                link={{ to: "/shorts/tags/$tag", params: { tag: hashtag.tag } }}
                leading={
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-sun font-black text-[#17122b]">
                    {index + 1}
                  </span>
                }
                title={`#${hashtag.tag}`}
                note={hashtagCounts(t, i18n.language, hashtag)}
              />
            </li>
          ))}
        </ol>
      )}
    </Page>
  );
}
