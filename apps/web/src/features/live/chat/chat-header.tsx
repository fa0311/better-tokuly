import type { ReactNode } from "react";
import { Heading } from "#/components/ui/block";

/** The title row over a stream's chat, the same height on every page of a stream and while it is read. */
export function ChatHeader({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <header className="flex h-12 shrink-0 items-center gap-1 border-b-2 border-line pr-1.5 pl-4">
      <Heading level={3} oneLine className="flex-1">
        {title}
      </Heading>
      {children}
    </header>
  );
}
