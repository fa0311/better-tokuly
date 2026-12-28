import { Search } from "lucide-react";
import type { ReactNode } from "react";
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

export function SearchInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange(value: string): void;
  placeholder: string;
}) {
  return (
    <label className="flex h-12 items-center gap-2 rounded-control border-2 border-line bg-surface px-4 focus-within:border-brand">
      <Search className="size-5 text-ink-faint" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-ink-faint"
        autoCapitalize="none"
        spellCheck={false}
      />
    </label>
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
  return <h2 className="px-3 pb-1 text-sm font-black text-ink-soft">{children}</h2>;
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
