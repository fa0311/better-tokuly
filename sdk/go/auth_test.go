package tokuly_test

import (
	"context"
	"io"
	"net/http"
	"testing"

	tokuly "github.com/fa0311/better-tokuly/sdk/go"
)

func TestCheckHandle(t *testing.T) {
	server := startServer(t, func(w http.ResponseWriter, r *http.Request) {
		if got := r.URL.Path; got != "/tokuly.identity.v1.AuthService/CheckHandle" {
			t.Errorf("path = %q", got)
		}
		body, _ := io.ReadAll(r.Body)
		if got := string(body); got != `{"handle":"alice"}` {
			t.Errorf("body = %q", got)
		}
		writeJSON(w, `{"available":false,"normalized":"alice","reason":"TAKEN"}`)
	})
	client, err := tokuly.New(server.URL)
	if err != nil {
		t.Fatalf("New: %v", err)
	}

	answer, err := client.Auth().CheckHandle(context.Background(), "alice")
	if err != nil {
		t.Fatalf("CheckHandle: %v", err)
	}
	if answer.Available || answer.Normalized != "alice" || answer.Reason != "TAKEN" {
		t.Fatalf("answer = %+v", answer)
	}
}
