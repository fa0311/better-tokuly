import type { social } from "@tokuly/api";
import type { DecidedList } from "@tokuly/core/decided";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Button } from "#/components/button";
import { DecisionPlace } from "#/components/decided";
import { useCancelRequest, useRespond } from "./data";

/** Accept or decline a request to me; take back one I sent. `asked`: the list it is in. */
export function RequestActions({
  request,
  incoming,
  asked,
}: {
  request: social.FriendRequest;
  incoming: boolean;
  asked: DecidedList<social.FriendRequest>;
}) {
  const { t } = useTranslation("friends");
  const respond = useRespond(asked);
  const cancel = useCancelRequest(asked);
  if (!incoming)
    return (
      <DecisionPlace said={asked.saidOf(request)}>
        <Button
          size="sm"
          variant="secondary"
          testID={`cancel-${request.to?.handle}`}
          loading={cancel.isPending}
          onPress={() => cancel.mutate(request)}
        >
          {t("requests.cancel")}
        </Button>
      </DecisionPlace>
    );
  const busy = respond.isPending;
  return (
    <DecisionPlace said={asked.saidOf(request)}>
      <View className="flex-row gap-1.5">
        <Button
          size="sm"
          testID={`accept-${request.from?.handle}`}
          loading={busy && respond.variables?.accept === true}
          disabled={busy}
          onPress={() => respond.mutate({ request, accept: true })}
        >
          {t("requests.accept")}
        </Button>
        <Button
          size="sm"
          variant="secondary"
          testID={`decline-${request.from?.handle}`}
          loading={busy && respond.variables?.accept === false}
          disabled={busy}
          onPress={() => respond.mutate({ request, accept: false })}
        >
          {t("requests.decline")}
        </Button>
      </View>
    </DecisionPlace>
  );
}
