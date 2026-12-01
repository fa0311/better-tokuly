package tokuly_test

import (
	"context"
	"io"
	"net/http"
	"testing"

	tokuly "github.com/fa0311/better-tokuly/sdk/go"
)

func TestSuggestProfileTags(t *testing.T) {
	cases := []struct {
		name     string
		category tokuly.ProfileTagCategory
		query    string
		wantBody string
	}{
		{
			name:     "with category",
			category: tokuly.ProfileTagCategoryMusic,
			query:    "ba",
			wantBody: `{"category":"PROFILE_TAG_CATEGORY_MUSIC","query":"ba"}`,
		},
		{
			name:     "empty category and query",
			category: "",
			query:    "",
			wantBody: `{}`,
		},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			server := startServer(t, func(w http.ResponseWriter, r *http.Request) {
				if got := r.URL.Path; got != "/tokuly.identity.v1.ProfileService/SuggestProfileTags" {
					t.Errorf("path = %q", got)
				}
				body, _ := io.ReadAll(r.Body)
				if got := string(body); got != tc.wantBody {
					t.Errorf("body = %q, want %q", got, tc.wantBody)
				}
				writeJSON(w, `{"suggestions":[{"name":"BABYMETAL","count":12},{"name":"back number","count":7}]}`)
			})
			client, err := tokuly.New(server.URL)
			if err != nil {
				t.Fatalf("New: %v", err)
			}

			answer, err := client.Profile().SuggestProfileTags(context.Background(), tc.category, tc.query)
			if err != nil {
				t.Fatalf("SuggestProfileTags: %v", err)
			}
			if len(answer.Suggestions) != 2 {
				t.Fatalf("suggestions = %+v", answer.Suggestions)
			}
			if got := answer.Suggestions[0]; got.Name != "BABYMETAL" || got.Count != 12 {
				t.Fatalf("first suggestion = %+v", got)
			}
		})
	}
}
