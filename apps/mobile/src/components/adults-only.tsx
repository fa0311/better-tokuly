import { ADULTS_ONLY } from "@tokuly/core/actions";
import { CircleAlert } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { PostSwitch } from "./post-switch";

/** "For adults only", in every composer: who is under 18 is not shown it. */
export function AdultsOnlySwitch({
  value,
  onChange,
  disabled,
  dark,
}: {
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  dark?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <PostSwitch
      testID="adults-only"
      icon={CircleAlert}
      label={t(ADULTS_ONLY.label)}
      hint={t(ADULTS_ONLY.hint)}
      value={value}
      onChange={onChange}
      disabled={disabled}
      dark={dark}
    />
  );
}
