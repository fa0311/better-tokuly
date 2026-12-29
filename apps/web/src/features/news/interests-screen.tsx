import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { interestShare, newsKeys } from "@tokuly/core/news";
import { NEWS_ANSWERS } from "@tokuly/core/news/answers";
import { Flame, Heart, RotateCcw, ThumbsDown } from "lucide-react";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Held } from "#/components/ui/held";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { ProgressBar } from "#/components/ui/progress-bar";
import { Row, Section } from "#/components/ui/row";
import { SwitchRow } from "#/components/ui/switch";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { newsClient, useNewsTags, useNewsTrainingConsent } from "./api";

/**
 * `/news/interests`: what the recommendations are made of — the tags the
 * reader leans towards and away from, what is common right now — the
 * opt-in for training them, and the button that starts them over.
 */
export function InterestsScreen() {
  const { t } = useTranslation("news");
  const queryClient = useQueryClient();
  const tags = useNewsTags(30);
  const [confirming, setConfirming] = useState(false);
  const [clearHistory, setClearHistory] = useState(false);
  const reset = useMutation({
    mutationFn: () => newsClient().resetNewsInterests({ clearHistory }),
    onSuccess: () => {
      say(NEWS_ANSWERS, "interests.resetDone");
      return queryClient.invalidateQueries({ queryKey: newsKeys.all });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "news" })),
    onSettled: () => setConfirming(false),
  });
  const interests = tags.data?.interests ?? [];
  const avoided = tags.data?.avoided ?? [];
  const popular = tags.data?.popular ?? [];
  const signedIn = useMe() !== null;

  return (
    <Page title={t("interests.title")} back="/news">
      <p className="mb-5 px-1 text-sm leading-relaxed text-ink-soft">{t("interests.lead")}</p>
      {notRead(tags) ? (
        <NotRead
          query={tags}
          namespace="news"
          loading={
            <Held>
              <div className="flex flex-col gap-3" aria-busy>
                <Skeleton className="h-28" />
                <Skeleton className="h-28" />
              </div>
            </Held>
          }
        />
      ) : (
        <div className="flex flex-col gap-6">
          <Group
            title={t("interests.liked")}
            icon={<Heart className="size-5 fill-pink text-pink" />}
            empty={t("interests.likedEmpty")}
          >
            {interests.map((interest) => (
              <ScoreRow key={interest.tag} tag={interest.tag} score={interest.score} tone="lime" />
            ))}
          </Group>
          <Group
            title={t("interests.avoided")}
            icon={<ThumbsDown className="size-5 text-coral" />}
            empty={t("interests.avoidedEmpty")}
          >
            {avoided.map((interest) => (
              <ScoreRow
                key={interest.tag}
                tag={interest.tag}
                score={interest.score}
                tone="danger"
              />
            ))}
          </Group>
          {popular.length > 0 && (
            <section aria-label={t("interests.popular")}>
              <Heading icon={<Flame className="text-coral" />} className="mb-2">
                {t("interests.popular")}
              </Heading>
              <ul className="flex flex-wrap gap-2">
                {popular.map((entry) => (
                  <li key={entry.tag} className="max-w-full">
                    <Link
                      to="/news"
                      search={{ tag: entry.tag }}
                      className="pressable sticker-sm inline-flex h-9 max-w-full items-center gap-1.5 rounded-full bg-surface px-3.5 text-sm font-bold"
                    >
                      <span className="truncate">#{entry.tag}</span>
                      <span className="shrink-0 text-xs text-ink-faint tabular-nums">
                        {entry.articleCount}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {signedIn && <TrainingConsent />}
          <section className="rounded-card bg-surface p-4">
            <Heading level={3}>{t("interests.resetTitle")}</Heading>
            <p className="mt-0.5 mb-3 text-sm leading-relaxed text-ink-soft">
              {t("interests.resetLead")}
            </p>
            <Button
              variant="secondary"
              icon={<RotateCcw className="size-4" />}
              onClick={() => setConfirming(true)}
            >
              {t("interests.reset")}
            </Button>
          </section>
        </div>
      )}
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={t("interests.resetConfirmTitle")}
        description={t("interests.resetConfirmBody")}
        confirmLabel={t("interests.reset")}
        danger
        loading={reset.isPending}
        onConfirm={() => reset.mutate()}
      >
        <SwitchRow
          label={t("interests.clearHistory")}
          hint={t("interests.clearHistoryHint")}
          checked={clearHistory}
          onChange={setClearHistory}
        />
      </ConfirmDialog>
    </Page>
  );
}

/** Letting the reader's clicks train the recommendations: off until turned on. */
function TrainingConsent() {
  const { t } = useTranslation("news");
  const queryClient = useQueryClient();
  const consent = useNewsTrainingConsent();
  const change = useMutation({
    mutationFn: (enabled: boolean) => newsClient().setNewsTrainingConsent({ enabled }),
    onSuccess: (response) => queryClient.setQueryData(newsKeys.training, response.consent ?? null),
    onError: (error) => toast.error(errorMessage(error, { namespace: "news" })),
  });
  if (notRead(consent))
    return <NotRead compact query={consent} namespace="news" loading={<Held />} />;
  if (!consent.data) return null;
  return (
    <section className="rounded-card bg-surface p-1">
      <SwitchRow
        label={t("interests.training")}
        hint={t("interests.trainingHint")}
        checked={
          change.isPending ? (change.variables ?? consent.data.enabled) : consent.data.enabled
        }
        onChange={(enabled) => change.mutate(enabled)}
        disabled={change.isPending}
      />
    </section>
  );
}

function Group({
  title,
  icon,
  empty,
  children,
}: {
  title: string;
  icon: ReactNode;
  empty: string;
  children: ReactNode[];
}) {
  return (
    <section aria-label={title}>
      <Heading icon={icon} className="mb-2 px-1">
        {title}
      </Heading>
      {children.length === 0 ? (
        <p className="px-1 text-sm leading-relaxed text-ink-soft">{empty}</p>
      ) : (
        <Section as="ul">{children}</Section>
      )}
    </section>
  );
}

/** A tag with a bar for how strongly the reader leans towards (or away from) it. */
function ScoreRow({ tag, score, tone }: { tag: string; score: number; tone: "lime" | "danger" }) {
  const { t } = useTranslation("news");
  const share = interestShare(score);
  return (
    <li>
      <Row
        link={{ to: "/news", search: { tag } }}
        title={`#${tag}`}
        below={
          <ProgressBar
            className="mt-1.5"
            tone={tone}
            label={t("interests.strength", { percent: Math.round(share * 100) })}
            value={Math.max(0.06, share)}
          />
        }
      />
    </li>
  );
}
