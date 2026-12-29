import { View } from "react-native";
import { ProcessingWords } from "#/components/processing-words";
import { ProgressBar } from "#/components/progress-bar";

/**
 * How a file on its way is doing: what happens now, and a bar that fills while the file is made and
 * only breathes while it is being checked, for nobody knows how long that takes.
 */
export function ProcessingProgress({
  title,
  lead,
  progress,
  checking,
}: {
  title: string;
  lead: string;
  /** 0..100 of making the file. */
  progress: number;
  checking: boolean;
}) {
  return (
    <>
      <ProcessingWords title={title} lead={lead} checking={checking} />
      <View className="mt-2">
        <ProgressBar value={checking ? undefined : progress / 100} label={title} tone="lime" />
      </View>
    </>
  );
}
