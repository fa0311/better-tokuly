import { school } from "@tokuly/api";
import type { AudienceOffer } from "./index";

export const STUDY_ROOM_FOR = {
  public: school.RoomAudience.PUBLIC,
  friends: school.RoomAudience.FRIENDS,
  invited: school.RoomAudience.INVITED,
} satisfies AudienceOffer<school.RoomAudience>;

export const TIMETABLE_FOR = {
  friends: school.TimetableAudience.FRIENDS,
  chosen: school.TimetableAudience.CHOSEN,
  private: school.TimetableAudience.NOBODY,
} satisfies AudienceOffer<school.TimetableAudience>;

/** That one is studying now. */
export const STUDYING_FOR = {
  friends: school.StudyVisibility.FRIENDS,
  private: school.StudyVisibility.NOBODY,
} satisfies AudienceOffer<school.StudyVisibility>;
