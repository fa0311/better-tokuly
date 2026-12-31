import { Link } from "@tanstack/react-router";
import type { school } from "@tokuly/api";
import { inkOn } from "@tokuly/core/school";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { Page, Skeleton } from "#/components/ui/page";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

/** The sub-pages of the school area (`SUB_PAGES.school` of `@tokuly/core/navigation`). */
export type Section = "today" | "timetable" | "study" | "rooms" | "exams";

/** A page of the school area: the shared header, the section switcher on its sub-pages, the content. */
export function SchoolPage({
  section,
  title,
  back,
  actions,
  wide,
  oneColumn,
  children,
}: {
  section?: Section;
  title?: ReactNode;
  back?: string;
  actions?: ReactNode;
  wide?: boolean;
  oneColumn?: boolean;
  children: ReactNode;
}) {
  const { t } = useTranslation("school");
  return (
    <Page
      title={title ?? t("title")}
      back={back}
      wide={wide}
      oneColumn={oneColumn}
      section={section ? "school" : undefined}
      actions={actions}
    >
      {children}
    </Page>
  );
}

type SubjectLike = Pick<school.Subject, "name" | "emoji" | "color">;

/** A subject as a small coloured pill: its emoji and name on its colour. */
export function SubjectPill({
  subject,
  className,
}: {
  subject: SubjectLike | undefined;
  className?: string;
}) {
  const { t } = useTranslation("school");
  if (!subject)
    return (
      <span
        className={cn(
          "inline-flex h-6 items-center rounded-full bg-surface-2 px-2.5 text-xs font-bold text-ink-soft",
          className,
        )}
      >
        {t("subjects.none")}
      </span>
    );
  return (
    <span
      className={cn(
        "inline-flex h-6 max-w-full items-center gap-1 rounded-full border-2 border-ink px-2 text-xs font-black",
        className,
      )}
      style={{ background: subject.color, color: inkOn(subject.color) }}
    >
      {subject.emoji && <span aria-hidden>{subject.emoji}</span>}
      <span className="truncate">{subject.name}</span>
    </span>
  );
}

/** A row of choices where exactly one is on (week patterns, timer modes, audiences). */
export { Segmented } from "#/components/ui/choice-chips";

export function RowsSkeleton({
  rows = 3,
  className = "h-16",
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} className={className} />
      ))}
    </div>
  );
}

/** The way from a few of something to the page that has all of it. */
export function SeeAll({
  to,
  className,
  children,
}: {
  to: "/school/exams" | "/school/study" | "/school/assignments";
  className?: string;
  /** What it leads to, where "ぜんぶ見る" beside the heading does not say it. */
  children?: ReactNode;
}) {
  const { t } = useTranslation("school");
  return (
    <Link to={to} className={cn("flex items-center text-sm font-bold text-brand", className)}>
      {children ?? t("today.seeAll")}
      <ChevronRight className="size-4" />
    </Link>
  );
}
