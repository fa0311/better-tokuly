import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  type AlertSpot,
  alertPlacesQuery,
  alertSpots,
  createAlert,
  isLabelled,
} from "@tokuly/core/map";
import { BellPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PeopleField } from "#/components/people-picker";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { SelectField } from "#/components/ui/select";
import { SwitchRow } from "#/components/ui/switch";
import { Tabs } from "#/components/ui/tabs";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { useLocations } from "#/stores/locations";
import { placeClient, safetyClient, useFriendsById } from "./data";

/**
 * "Tell me when A arrives at / leaves B". With `subjectId` the friend is
 * fixed (opened from their sheet); otherwise the person picks one.
 */
export function CreateAlertDialog({
  open,
  onOpenChange,
  subjectId,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  subjectId?: string;
}) {
  const { t } = useTranslation("map");
  const queryClient = useQueryClient();
  const friends = useFriendsById();
  const own = useLocations((state) => state.own);
  const locations = useLocations((state) => state.friends);
  const [chosen, setChosen] = useState("");
  const [spot, setSpot] = useState<AlertSpot>("home");
  const [trigger, setTrigger] = useState<"arrive" | "leave">("arrive");
  const [recurring, setRecurring] = useState(false);
  const subject = subjectId ?? chosen;
  const around = { theirs: locations[subject], own };
  const places = useQuery({ ...alertPlacesQuery(placeClient), enabled: open });

  const create = useMutation({
    mutationFn: () =>
      createAlert(queryClient, safetyClient, {
        ...around,
        subjectId: subject,
        spot,
        trigger,
        recurring,
        names: { thisSpot: t("safety.thisSpot"), mySpot: t("safety.mySpotName") },
      }),
    onSuccess: ({ pending }) => {
      toast.success(t(pending ? "safety.createdPending" : "safety.created"));
      onOpenChange(false);
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "map" })),
  });

  const spots = alertSpots(around, places.data, Date.now()).map(({ value, key, name }) => ({
    value,
    label: key ? t(key) : (name ?? ""),
  }));

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("safety.createTitle")}
      description={t("safety.createLead")}
      footer={
        <Button
          onClick={() => create.mutate()}
          loading={create.isPending}
          disabled={!subject}
          icon={<BellPlus className="size-4" />}
        >
          {t("safety.create")}
        </Button>
      }
    >
      <div className="space-y-4">
        {!subjectId && (
          <PeopleField
            label={t("safety.who")}
            title={t("safety.pickFriend")}
            single
            picked={friends[chosen]?.user ? [friends[chosen].user] : []}
            onChange={([user]) => setChosen(user?.id ?? "")}
          />
        )}
        <SelectField<AlertSpot>
          label={t("safety.whereLabel")}
          value={spot}
          onChange={setSpot}
          options={spots}
          hint={isLabelled(spot) ? t("safety.labelHint") : undefined}
        />
        <div>
          <p className="mb-1.5 px-1 text-sm font-bold">{t("safety.when")}</p>
          <Tabs<"arrive" | "leave">
            items={[
              { value: "arrive", label: t("safety.arrive") },
              { value: "leave", label: t("safety.leave") },
            ]}
            value={trigger}
            onChange={setTrigger}
          />
        </div>
        <SwitchRow
          label={t("safety.recurring")}
          hint={t("safety.recurringHint")}
          checked={recurring}
          onChange={setRecurring}
        />
      </div>
    </Dialog>
  );
}
