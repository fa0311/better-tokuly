package tokuly

import "context"

// Profile returns the typed tokuly.identity.v1.ProfileService client. Keep the
// result rather than making one per call.
func (c *Client) Profile() *ProfileService { return &ProfileService{client: c} }

// ProfileService is a typed view of tokuly.identity.v1.ProfileService. Only
// the RPCs whose messages are small are modelled here; profiles themselves
// carry many fields, so call Client.Call for them.
type ProfileService struct {
	client *Client
}

// ProfileTagCategory is tokuly.identity.v1.ProfileTagCategory: what a
// favourite thing (プロフ帳のタグ) is about. Values are the proto enum names,
// which is what protoJSON sends.
type ProfileTagCategory string

// The categories of a profile tag.
const (
	ProfileTagCategoryUnspecified ProfileTagCategory = "PROFILE_TAG_CATEGORY_UNSPECIFIED"
	ProfileTagCategoryMusic       ProfileTagCategory = "PROFILE_TAG_CATEGORY_MUSIC"
	ProfileTagCategoryGames       ProfileTagCategory = "PROFILE_TAG_CATEGORY_GAMES"
	ProfileTagCategoryFood        ProfileTagCategory = "PROFILE_TAG_CATEGORY_FOOD"
	ProfileTagCategoryAnimeManga  ProfileTagCategory = "PROFILE_TAG_CATEGORY_ANIME_MANGA"
	ProfileTagCategorySports      ProfileTagCategory = "PROFILE_TAG_CATEGORY_SPORTS"
	ProfileTagCategoryMoviesTV    ProfileTagCategory = "PROFILE_TAG_CATEGORY_MOVIES_TV"
	ProfileTagCategoryBooks       ProfileTagCategory = "PROFILE_TAG_CATEGORY_BOOKS"
	ProfileTagCategoryFashion     ProfileTagCategory = "PROFILE_TAG_CATEGORY_FASHION"
	ProfileTagCategoryOther       ProfileTagCategory = "PROFILE_TAG_CATEGORY_OTHER"
)

// TagSuggestion is tokuly.identity.v1.TagSuggestion: a favourite thing other
// people show publicly, and how many of them do.
type TagSuggestion struct {
	Name  string `json:"name"`
	Count int32  `json:"count"`
}

// SuggestProfileTagsResponse is tokuly.identity.v1.SuggestProfileTagsResponse.
type SuggestProfileTagsResponse struct {
	Suggestions []TagSuggestion `json:"suggestions"`
}

// SuggestProfileTags lists favourite things other people show publicly, most
// used first, for the tag picker. query is the beginning of the tag; empty
// lists the most used ones. Pass ProfileTagCategoryUnspecified (or "") to
// search every category.
//
// A tag is only suggested once at least 5 people show it. The API answers
// QUERY_TOO_LONG and RATE_LIMITED.
func (s *ProfileService) SuggestProfileTags(ctx context.Context, category ProfileTagCategory, query string) (*SuggestProfileTagsResponse, error) {
	request := struct {
		Category ProfileTagCategory `json:"category,omitempty"`
		Query    string             `json:"query,omitempty"`
	}{Category: category, Query: query}
	out := new(SuggestProfileTagsResponse)
	if err := s.client.CallInto(ctx, ServiceProfile, "SuggestProfileTags", request, out); err != nil {
		return nil, err
	}
	return out, nil
}
