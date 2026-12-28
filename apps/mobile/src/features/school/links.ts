import { webScreenHref } from "#/features/web/handoff";
import type { LinkTarget } from "#/seams/links";

/**
 * School opens here: today (`/school`), the study timer (where its
 * reminder and a friend's profile card lead), the assignments, where the
 * assignment reminders lead, the exams, the timetable, and the study rooms,
 * where an invitation leads, and a friend's timetable, where the card on
 * their profile leads, the list of them with the free periods, and the settings. An address
 * this version does not know (a newer server's) opens the web's page, signed in.
 */
export default [
  { path: /^\/school\/?$/, screen: () => "/school" },
  { path: /^\/school\/study\/?$/, screen: () => "/school/study" },
  { path: /^\/school\/settings\/?$/, screen: () => "/school/settings" },
  { path: /^\/school\/friends\/?$/, screen: () => "/school/friends" },
  {
    path: /^\/school\/assignments\/?$/,
    screen: (_match, link) => {
      // `?assignment=<id>`: one of them, which has a screen of its own here.
      const id = /[?&]assignment=([^&#]+)/.exec(link)?.[1];
      return id ? `/school/edit-assignment?assignmentId=${id}` : "/school/assignments";
    },
  },
  { path: /^\/school\/exams\/?$/, screen: () => "/school/exams" },
  { path: /^\/school\/exams\/([^/?#]+)\/?$/, screen: (match) => `/school/exam?examId=${match[1]}` },
  { path: /^\/school\/timetable\/?$/, screen: () => "/school/timetable" },
  {
    path: /^\/school\/timetable\/([^/?#]+)\/?$/,
    screen: (match) => `/school/friend?userId=${match[1]}`,
  },
  { path: /^\/school\/rooms\/?$/, screen: () => "/school/rooms" },
  { path: /^\/school\/rooms\/([^/?#]+)\/?$/, screen: (match) => `/school/room?roomId=${match[1]}` },
  { path: /^\/school\/.+$/, takesLink: true, screen: (_match, link) => webScreenHref(link) },
] satisfies LinkTarget[];
