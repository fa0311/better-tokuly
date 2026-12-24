import type { admin } from "@tokuly/api";
import { decisionState, decisionTitleKey } from "@tokuly/core/decisions";
import { useTranslation } from "react-i18next";
import { Row, Section } from "#/components/page";
import { NS, useMoment } from "./data";

/** Decisions in a list: what each was, about what (or why), and where it stands. */
export function DecisionList({
  decisions,
  title,
  onOpen,
}: {
  decisions: admin.Decision[];
  title?: string;
  onOpen(decision: admin.Decision): void;
}) {
  const { t } = useTranslation(NS);
  const moment = useMoment();
  return (
    <Section title={title}>
      {decisions.map((decision) => (
        <Row
          key={decision.id}
          testID={`decision-${decision.id}`}
          label={t(decisionTitleKey(decision))}
          hint={[
            decision.subjectTitle || decision.reason,
            `${moment(decision.createdAt)} · ${t(`states.${decisionState(decision)}`)}`,
          ]
            .filter(Boolean)
            .join("\n")}
          onPress={() => onOpen(decision)}
        />
      ))}
    </Section>
  );
}
