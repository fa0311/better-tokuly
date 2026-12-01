package tokuly_test

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync/atomic"
	"testing"
	"time"

	tokuly "github.com/fa0311/better-tokuly/sdk/go"
)

// startServer runs handler on a local test server. The handler's goroutine and
// the test goroutine share state only through assertions made inside the
// handler or through atomics, so `go test -race` stays quiet.
func startServer(t *testing.T, handler http.HandlerFunc) *httptest.Server {
	t.Helper()
	server := httptest.NewServer(handler)
	t.Cleanup(server.Close)
	return server
}

func writeJSON(w http.ResponseWriter, body string) {
	w.Header().Set("Content-Type", "application/json")
	_, _ = io.WriteString(w, body)
}

func TestGetAuthCapabilitiesSendsUnaryJSON(t *testing.T) {
	server := startServer(t, func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			t.Errorf("method = %s, want POST", r.Method)
		}
		if got := r.URL.Path; got != "/api/tokuly.identity.v1.AuthService/GetAuthCapabilities" {
			t.Errorf("path = %q", got)
		}
		headers := map[string]string{
			"Content-Type":             "application/json",
			"Accept":                   "application/json",
			"Connect-Protocol-Version": "1",
			"Authorization":            "Bearer test-token",
			"X-Tokuly-Client":          "go-test",
			"User-Agent":               "tokuly-go-sdk/" + tokuly.Version,
		}
		for name, want := range headers {
			if got := r.Header.Get(name); got != want {
				t.Errorf("%s = %q, want %q", name, got, want)
			}
		}
		body, err := io.ReadAll(r.Body)
		if err != nil {
			t.Errorf("reading body: %v", err)
		}
		if got := string(body); got != `{}` {
			t.Errorf("body = %q, want {}", got)
		}
		writeJSON(w, `{"capabilities":{"passkeysAvailable":true}}`)
	})
	client, err := tokuly.New(server.URL+"/api/", tokuly.WithAccessToken(" test-token "), tokuly.WithClientHeader("go-test"))
	if err != nil {
		t.Fatalf("New: %v", err)
	}

	answer, err := client.Auth().GetAuthCapabilities(context.Background())
	if err != nil {
		t.Fatalf("GetAuthCapabilities: %v", err)
	}
	if answer.Capabilities == nil || !answer.Capabilities.PasskeysAvailable {
		t.Fatalf("capabilities = %+v, want passkeys available", answer.Capabilities)
	}
}

func TestCallLowLevel(t *testing.T) {
	server := startServer(t, func(w http.ResponseWriter, r *http.Request) {
		if got := r.Header.Get("Authorization"); got != "" {
			t.Errorf("Authorization = %q, want none", got)
		}
		if got := r.Header.Get("X-Tokuly-Client"); got != "" {
			t.Errorf("X-Tokuly-Client = %q, want none", got)
		}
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

	raw, err := client.Call(context.Background(), tokuly.ServiceAuth, "CheckHandle", struct {
		Handle string `json:"handle"`
	}{Handle: "alice"})
	if err != nil {
		t.Fatalf("Call: %v", err)
	}
	var answer struct {
		Available  bool   `json:"available"`
		Normalized string `json:"normalized"`
		Reason     string `json:"reason"`
	}
	if err := json.Unmarshal(raw, &answer); err != nil {
		t.Fatalf("decoding answer: %v", err)
	}
	if answer.Available || answer.Normalized != "alice" || answer.Reason != "TAKEN" {
		t.Fatalf("answer = %+v", answer)
	}
}

func TestCallAcceptsRawJSON(t *testing.T) {
	server := startServer(t, func(w http.ResponseWriter, r *http.Request) {
		body, _ := io.ReadAll(r.Body)
		if got := string(body); got != `{"handle":"bob","dry_run":true}` {
			t.Errorf("body = %q", got)
		}
		writeJSON(w, `{"available":true,"normalized":"bob"}`)
	})
	client, err := tokuly.New(server.URL)
	if err != nil {
		t.Fatalf("New: %v", err)
	}

	answer, err := tokuly.CallAs[map[string]any](context.Background(), client, tokuly.ServiceAuth, "CheckHandle",
		json.RawMessage(`{"handle":"bob","dry_run":true}`))
	if err != nil {
		t.Fatalf("CallAs: %v", err)
	}
	if answer["available"] != true || answer["normalized"] != "bob" {
		t.Fatalf("answer = %+v", answer)
	}
}

func TestTokenProviderAndAccessTokenPrecedence(t *testing.T) {
	server := startServer(t, func(w http.ResponseWriter, r *http.Request) {
		if got := r.Header.Get("Authorization"); got != "Bearer fresh-token" {
			t.Errorf("Authorization = %q, want the provider's token", got)
		}
		writeJSON(w, `{"capabilities":{"passkeysAvailable":false}}`)
	})
	providerCalls := 0
	client, err := tokuly.New(server.URL,
		tokuly.WithAccessToken("stale-token"),
		tokuly.WithTokenProvider(func(ctx context.Context) (string, error) {
			providerCalls++
			return "fresh-token", nil
		}))
	if err != nil {
		t.Fatalf("New: %v", err)
	}

	if _, err := client.Auth().GetAuthCapabilities(context.Background()); err != nil {
		t.Fatalf("GetAuthCapabilities: %v", err)
	}
	if providerCalls != 1 {
		t.Fatalf("token provider calls = %d, want 1", providerCalls)
	}
}

func TestTokenProviderErrorSkipsTheCall(t *testing.T) {
	var reached atomic.Bool
	server := startServer(t, func(w http.ResponseWriter, r *http.Request) {
		reached.Store(true)
		writeJSON(w, `{}`)
	})
	client, err := tokuly.New(server.URL, tokuly.WithTokenProvider(func(context.Context) (string, error) {
		return "", errors.New("refresh failed")
	}))
	if err != nil {
		t.Fatalf("New: %v", err)
	}

	_, err = client.Auth().GetAuthCapabilities(context.Background())
	if err == nil || !strings.Contains(err.Error(), "refresh failed") {
		t.Fatalf("error = %v, want the provider's error", err)
	}
	if reached.Load() {
		t.Fatal("the server was called although no token could be made")
	}
}

func TestErrorPreservesTheAPIAnswer(t *testing.T) {
	const body = `{"code":"resource_exhausted","message":"slow down","details":[{"type":"tokuly.identity.v1.RateLimit","value":"CAE=","debug":{"retryAfter":"5s"}}]}`
	server := startServer(t, func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("X-Tokuly-Error", "RATE_LIMITED")
		w.WriteHeader(http.StatusTooManyRequests)
		_, _ = io.WriteString(w, body)
	})
	client, err := tokuly.New(server.URL)
	if err != nil {
		t.Fatalf("New: %v", err)
	}

	_, err = client.Auth().CheckHandle(context.Background(), "alice")
	var apiErr *tokuly.Error
	if !errors.As(err, &apiErr) {
		t.Fatalf("error = %v (%T), want *tokuly.Error", err, err)
	}
	if apiErr.HTTPStatus != http.StatusTooManyRequests {
		t.Errorf("HTTPStatus = %d, want 429", apiErr.HTTPStatus)
	}
	if apiErr.Procedure != "tokuly.identity.v1.AuthService/CheckHandle" {
		t.Errorf("Procedure = %q", apiErr.Procedure)
	}
	if apiErr.Code != "resource_exhausted" || apiErr.Message != "slow down" {
		t.Errorf("code/message = %q/%q", apiErr.Code, apiErr.Message)
	}
	if !apiErr.HasReason("RATE_LIMITED") || !apiErr.HasCode("resource_exhausted") {
		t.Errorf("HasReason/HasCode = false, reason %q code %q", apiErr.Reason, apiErr.Code)
	}
	if len(apiErr.Details) != 1 || string(apiErr.Details[0]) != `{"type":"tokuly.identity.v1.RateLimit","value":"CAE=","debug":{"retryAfter":"5s"}}` {
		t.Errorf("Details = %s", apiErr.Details)
	}
	if string(apiErr.RawBody) != body {
		t.Errorf("RawBody = %q", apiErr.RawBody)
	}
	for _, want := range []string{"HTTP 429", "resource_exhausted", "RATE_LIMITED", "slow down"} {
		if !strings.Contains(apiErr.Error(), want) {
			t.Errorf("Error() = %q, want it to mention %q", apiErr.Error(), want)
		}
	}
}

func TestErrorKeepsANonConnectBody(t *testing.T) {
	const body = `<html><body>bad gateway</body></html>`
	server := startServer(t, func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/html")
		w.WriteHeader(http.StatusBadGateway)
		_, _ = io.WriteString(w, body)
	})
	client, err := tokuly.New(server.URL)
	if err != nil {
		t.Fatalf("New: %v", err)
	}

	_, err = client.Auth().GetAuthCapabilities(context.Background())
	var apiErr *tokuly.Error
	if !errors.As(err, &apiErr) {
		t.Fatalf("error = %v (%T), want *tokuly.Error", err, err)
	}
	if apiErr.HTTPStatus != http.StatusBadGateway || apiErr.Code != "" || apiErr.Reason != "" {
		t.Errorf("status/code/reason = %d/%q/%q", apiErr.HTTPStatus, apiErr.Code, apiErr.Reason)
	}
	if string(apiErr.RawBody) != body {
		t.Errorf("RawBody = %q, want the proxy's page", apiErr.RawBody)
	}
}

func TestTimeoutIsReported(t *testing.T) {
	server := startServer(t, func(w http.ResponseWriter, r *http.Request) {
		time.Sleep(200 * time.Millisecond)
		writeJSON(w, `{}`)
	})
	client, err := tokuly.New(server.URL, tokuly.WithTimeout(20*time.Millisecond))
	if err != nil {
		t.Fatalf("New: %v", err)
	}

	_, err = client.Auth().GetAuthCapabilities(context.Background())
	var apiErr *tokuly.Error
	if !errors.As(err, &apiErr) {
		t.Fatalf("error = %v (%T), want *tokuly.Error", err, err)
	}
	if apiErr.Code != "unavailable" || apiErr.HTTPStatus != 0 {
		t.Errorf("code/status = %q/%d", apiErr.Code, apiErr.HTTPStatus)
	}
	if !errors.Is(err, context.DeadlineExceeded) {
		t.Errorf("error = %v, want it to wrap context.DeadlineExceeded", err)
	}
}

func TestUnreachableServerIsReported(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(http.ResponseWriter, *http.Request) {}))
	address := server.URL
	server.Close()
	client, err := tokuly.New(address)
	if err != nil {
		t.Fatalf("New: %v", err)
	}

	_, err = client.Auth().GetAuthCapabilities(context.Background())
	var apiErr *tokuly.Error
	if !errors.As(err, &apiErr) {
		t.Fatalf("error = %v (%T), want *tokuly.Error", err, err)
	}
	if apiErr.Code != "unavailable" || apiErr.Cause == nil || apiErr.HTTPStatus != 0 {
		t.Errorf("error = %+v, want a transport cause", apiErr)
	}
}

func TestEmptyResponseBodyIsAccepted(t *testing.T) {
	server := startServer(t, func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
	})
	client, err := tokuly.New(server.URL)
	if err != nil {
		t.Fatalf("New: %v", err)
	}

	answer := tokuly.CheckHandleResponse{Available: true, Normalized: "unchanged"}
	if err := client.CallInto(context.Background(), tokuly.ServiceAuth, "SignOut", struct{}{}, &answer); err != nil {
		t.Fatalf("CallInto: %v", err)
	}
	if !answer.Available || answer.Normalized != "unchanged" {
		t.Fatalf("answer = %+v, want it untouched by an empty body", answer)
	}
}

func TestMalformedSuccessBodyIsAnError(t *testing.T) {
	server := startServer(t, func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, `{"capabilities":`)
	})
	client, err := tokuly.New(server.URL)
	if err != nil {
		t.Fatalf("New: %v", err)
	}

	_, err = client.Auth().GetAuthCapabilities(context.Background())
	if err == nil || !strings.Contains(err.Error(), "decoding response") {
		t.Fatalf("error = %v, want a decoding error", err)
	}
}

func TestCallRefusesBadProcedureAndRequest(t *testing.T) {
	var reached atomic.Bool
	server := startServer(t, func(w http.ResponseWriter, r *http.Request) {
		reached.Store(true)
		writeJSON(w, `{}`)
	})
	client, err := tokuly.New(server.URL)
	if err != nil {
		t.Fatalf("New: %v", err)
	}

	cases := []struct {
		name    string
		service string
		method  string
		request any
	}{
		{name: "empty service", service: "", method: "GetAuthCapabilities"},
		{name: "empty method", service: tokuly.ServiceAuth, method: ""},
		{name: "slash in service", service: "tokuly.identity.v1.AuthService/../admin", method: "GetAuthCapabilities"},
		{name: "query in method", service: tokuly.ServiceAuth, method: "GetAuthCapabilities?x=1"},
		{name: "invalid raw JSON", service: tokuly.ServiceAuth, method: "GetAuthCapabilities", request: json.RawMessage(`{"handle":`)},
		{name: "string request", service: tokuly.ServiceAuth, method: "GetAuthCapabilities", request: `{"handle":"alice"}`},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			if _, err := client.Call(context.Background(), tc.service, tc.method, tc.request); err == nil {
				t.Fatal("Call succeeded, want an error")
			}
		})
	}
	if reached.Load() {
		t.Fatal("a refused call still reached the server")
	}
}

func TestNewValidatesTheBaseURL(t *testing.T) {
	cases := []struct {
		name    string
		baseURL string
		want    string
	}{
		{name: "empty", baseURL: "", want: ""},
		{name: "no scheme", baseURL: "tokuly.example/api", want: ""},
		{name: "wrong scheme", baseURL: "ftp://tokuly.example/api", want: ""},
		{name: "query", baseURL: "https://tokuly.example/api?x=1", want: ""},
		{name: "fragment", baseURL: "https://tokuly.example/api#top", want: ""},
		{name: "trailing slash", baseURL: "https://tokuly.example/api/", want: "https://tokuly.example/api"},
		{name: "plain origin", baseURL: "http://localhost:8080", want: "http://localhost:8080"},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			client, err := tokuly.New(tc.baseURL)
			if tc.want == "" {
				if err == nil {
					t.Fatalf("New(%q) succeeded, want an error", tc.baseURL)
				}
				return
			}
			if err != nil {
				t.Fatalf("New(%q): %v", tc.baseURL, err)
			}
			if got := client.BaseURL(); got != tc.want {
				t.Fatalf("BaseURL() = %q, want %q", got, tc.want)
			}
		})
	}
}

func TestWithUserAgent(t *testing.T) {
	server := startServer(t, func(w http.ResponseWriter, r *http.Request) {
		if got := r.Header.Get("User-Agent"); got != "my-app/1.0" {
			t.Errorf("User-Agent = %q", got)
		}
		writeJSON(w, `{}`)
	})
	client, err := tokuly.New(server.URL, tokuly.WithUserAgent("my-app/1.0"))
	if err != nil {
		t.Fatalf("New: %v", err)
	}
	if _, err := client.Auth().GetAuthCapabilities(context.Background()); err != nil {
		t.Fatalf("GetAuthCapabilities: %v", err)
	}
}

func TestGeneratedUnaryWrapper(t *testing.T) {
	server := startServer(t, func(w http.ResponseWriter, r *http.Request) {
		if got := r.URL.Path; got != "/tokuly.identity.v1.AuthService/CheckHandle" {
			t.Errorf("path = %q", got)
		}
		body, _ := io.ReadAll(r.Body)
		if got := string(body); got != `{"handle":"Alice"}` {
			t.Errorf("body = %q", got)
		}
		writeJSON(w, `{"available":true,"normalized":"alice"}`)
	})
	client, err := tokuly.New(server.URL)
	if err != nil {
		t.Fatalf("New: %v", err)
	}

	raw, err := client.IdentityV1().AuthService().CheckHandle(context.Background(), map[string]any{"handle": "Alice"})
	if err != nil {
		t.Fatalf("generated CheckHandle: %v", err)
	}
	var answer map[string]any
	if err := json.Unmarshal(raw, &answer); err != nil {
		t.Fatalf("decode: %v", err)
	}
	if answer["available"] != true {
		t.Fatalf("answer = %+v", answer)
	}
}

func connectFrame(t *testing.T, value string, end bool) []byte {
	t.Helper()
	frame := make([]byte, 5+len(value))
	if end {
		frame[0] = 2
	}
	frame[1] = byte(len(value) >> 24)
	frame[2] = byte(len(value) >> 16)
	frame[3] = byte(len(value) >> 8)
	frame[4] = byte(len(value))
	copy(frame[5:], value)
	return frame
}

func TestGeneratedServerStreamingWrapper(t *testing.T) {
	server := startServer(t, func(w http.ResponseWriter, r *http.Request) {
		if got := r.URL.Path; got != "/tokuly.geo.v1.LocationService/WatchFriendLocations" {
			t.Errorf("path = %q", got)
		}
		if got := r.Header.Get("Content-Type"); got != "application/connect+json" {
			t.Errorf("Content-Type = %q", got)
		}
		body, _ := io.ReadAll(r.Body)
		if len(body) != 7 || string(body[5:]) != `{}` {
			t.Errorf("framed body = %v", body)
		}
		w.Header().Set("Content-Type", "application/connect+json")
		_, _ = w.Write(connectFrame(t, `{"n":1}`, false))
		_, _ = w.Write(connectFrame(t, `{"n":2}`, false))
		_, _ = w.Write(connectFrame(t, `{}`, true))
	})
	client, err := tokuly.New(server.URL, tokuly.WithTimeout(0))
	if err != nil {
		t.Fatalf("New: %v", err)
	}

	stream, err := client.GeoV1().LocationService().WatchFriendLocations(context.Background(), nil)
	if err != nil {
		t.Fatalf("WatchFriendLocations: %v", err)
	}
	defer stream.Close()
	var frames []string
	for {
		raw, err := stream.Recv()
		if err == io.EOF {
			break
		}
		if err != nil {
			t.Fatalf("Recv: %v", err)
		}
		frames = append(frames, string(raw))
	}
	if got := strings.Join(frames, ","); got != `{"n":1},{"n":2}` {
		t.Fatalf("frames = %q", got)
	}
}
