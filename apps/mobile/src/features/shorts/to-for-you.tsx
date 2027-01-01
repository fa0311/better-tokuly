import { useTranslation } from "react-i18next";
import { Button } from "#/components/button";
import { openTab } from "#/features/navigation/tabs-under";

/** The way to the recommended shorts, where a feed ends or has nothing. */
export function ToForYou() {
  const { t } = useTranslation("shorts");
  return (
    <Button
      testID="shorts-to-for-you"
      variant="lime"
      center
      onPress={() => openTab("shorts?section=shorts")}
    >
      {t("feed.toForYou")}
    </Button>
  );
}
