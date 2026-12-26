/**
 * The one profile layout of a person, a channel and a community, under the same names as the
 * phone app's (`docs/develop/ui.md`, "Profiles"). The page fills the frame:
 *
 *   <ProfileLayout banner={…} face={…} name={…} handle={…} counts={<ProfileCounts>…</ProfileCounts>}
 *     primary={<RelationButton …/>} secondary={…} more={<ProfileMoreButton actions={…} />}
 *     links={<ProfileLinks>…</ProfileLinks>} ownerOnly={isOwner && <ProfileOwnerOnly>…</ProfileOwnerOnly>}
 *     tabs={<Tabs …/>}>
 *     {the open tab}
 *   </ProfileLayout>
 */
export { PersonFilter } from "./person-filter";
export {
  ProfileActionLink,
  ProfileCount,
  ProfileCounts,
  ProfileFailed,
  ProfileLayout,
  ProfileLink,
  ProfileLinks,
  ProfileMissing,
  ProfileMoreButton,
  ProfileOwnerOnly,
  ProfileSkeleton,
  type ProfileTab,
  ProfileTabs,
} from "./profile-layout";
