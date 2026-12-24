import { createContext, type ReactNode, useContext, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { LoadFailed } from "#/components/load-failed";
import { SecondWindow } from "#/components/second-window";
import { closeSecondWindow, openSecondWindow } from "#/lib/second-window";
import { useStream } from "../streams/queries";
import { ChatPanel } from "./chat-panel";

interface ChatWindow {
  /** The stream whose chat has the window; empty while there is none. */
  streamId: string;
  /** Shows a stream's chat in the window, or closes the window when it is that chat's. */
  toggle(streamId: string): void;
}

const Context = createContext<ChatWindow>({ streamId: "", toggle: () => {} });

export const useChatWindow = () => useContext(Context);

/** One window for a chat, kept on top beside a game or OBS, whatever the main window shows. */
export function ChatWindowProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation("studio");
  const [target, setTarget] = useState<Window | null>(null);
  const [chatOf, setChatOf] = useState("");
  const streamId = target ? chatOf : "";
  const toggle = (id: string) => {
    if (target && id === streamId) return void closeSecondWindow(target);
    const opened = target ?? openSecondWindow({ width: 400, height: 640 });
    if (!opened) return void toast.error(t("chat.windowRefused"));
    setTarget(opened);
    setChatOf(id);
  };
  return (
    <Context value={{ streamId, toggle }}>
      {children}
      {target && (
        <Chat key={streamId} target={target} streamId={streamId} onClosed={() => setTarget(null)} />
      )}
    </Context>
  );
}

function Chat({
  target,
  streamId,
  onClosed,
}: {
  target: Window;
  streamId: string;
  onClosed(): void;
}) {
  const { t } = useTranslation("live");
  const query = useStream(streamId);
  const title = [t("chat.title"), query.data?.summary?.title].filter(Boolean).join(" · ");
  return (
    <SecondWindow target={target} title={title} onClosed={onClosed}>
      <main className="h-dvh bg-surface" data-testid="chat-window">
        {query.data ? (
          <ChatPanel stream={query.data} />
        ) : (
          query.isLoadingError && (
            <div className="p-4">
              <LoadFailed query={query} />
            </div>
          )
        )}
      </main>
    </SecondWindow>
  );
}
