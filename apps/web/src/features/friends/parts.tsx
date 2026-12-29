import type { ReactNode } from "react";
import { Heading } from "#/components/ui/block";
import { Skeleton } from "#/components/ui/page";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

export function RowsSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} className="h-16" />
      ))}
    </div>
  );
}

/** A small label next to a name ("フォローされているよ", "ともだち"). */
export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center rounded-full bg-surface-2 px-2 text-[11px] font-black text-ink-soft",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <Heading level={4} className="px-3 pb-1">
      {children}
    </Heading>
  );
}

/** Why someone can be in a circle: ともだち and/or フォロワー. */
export function TieTags({ friend, follower }: { friend?: boolean; follower?: boolean }) {
  const { t } = useTranslation("circles");
  if (!friend && !follower) return null;
  return (
    <span className="flex items-center gap-1.5">
      {friend && <Tag className="bg-sky text-[#17122b]">{t("tie.friend")}</Tag>}
      {follower && <Tag>{t("tie.follower")}</Tag>}
    </span>
  );
}
