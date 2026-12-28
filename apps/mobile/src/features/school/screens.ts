import i18n from "#/lib/i18n";
import type { ScreenEntry } from "#/seams/screens";

export default [
  { name: "school/index" },
  { name: "school/study" },
  { name: "school/settings", options: () => ({ title: i18n.t("school:settings.title") }) },
  { name: "school/friends", options: () => ({ title: i18n.t("school:friends.title") }) },
  { name: "school/friend", options: () => ({ title: i18n.t("school:friends.title") }) },
  { name: "school/timetable" },
  {
    name: "school/term",
    options: () => ({ title: i18n.t("mobile:school.termTitle"), presentation: "modal" }),
  },
  { name: "school/subjects", options: () => ({ title: i18n.t("school:subjects.title") }) },
  { name: "school/days-off", options: () => ({ title: i18n.t("school:overrides.title") }) },
  { name: "school/rooms" },
  { name: "school/room", options: () => ({ title: i18n.t("school:rooms.one") }) },
  {
    name: "school/new-room",
    options: () => ({ title: i18n.t("school:rooms.createTitle"), presentation: "modal" }),
  },
  { name: "school/assignments", options: () => ({ title: i18n.t("school:assignments.title") }) },
  {
    name: "school/new-assignment",
    options: () => ({ title: i18n.t("school:assignments.add"), presentation: "modal" }),
  },
  {
    name: "school/edit-assignment",
    options: () => ({ title: i18n.t("school:assignments.edit"), presentation: "modal" }),
  },
  { name: "school/exams" },
  { name: "school/exam", options: () => ({ title: i18n.t("school:exams.one") }) },
  {
    name: "school/exam-form",
    options: () => ({ title: i18n.t("school:exams.title"), presentation: "modal" }),
  },
  {
    name: "school/exam-subject",
    options: () => ({ title: i18n.t("school:exams.subjects"), presentation: "modal" }),
  },
  {
    name: "school/exam-result",
    options: () => ({ title: i18n.t("school:exams.result.add"), presentation: "modal" }),
  },
] satisfies ScreenEntry[];
