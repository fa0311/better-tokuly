// Package tokuly is a small client for the Tokuly public HTTP API.
//
// It speaks Connect RPC with unary JSON bodies, the same protocol the web app,
// the mobile app and the demo bots use: one HTTP POST per call to
//
//	{baseURL}/{fully.qualified.Service}/{Method}
//
// with `content-type: application/json` and `connect-protocol-version: 1`.
// Streaming RPCs are out of scope (see the README).
//
// The client deliberately depends on the standard library only. Generated
// protobuf types are not vendored; typed helpers cover a few small messages,
// and Call accepts any JSON-like value for everything else. Remember that
// protoJSON spells fields in lowerCamelCase, writes int64 as a string, bytes
// as base64, well-known timestamps as RFC 3339 strings and enums by name.
package tokuly

import (
	"bytes"
	"context"
	"encoding/binary"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"
	"unicode"
)

// Version is the SDK version, reported in the User-Agent header.
const Version = "0.1.0"

const (
	connectProtocolVersion = "1"
	defaultUserAgent       = "tokuly-go-sdk/" + Version
	defaultTimeout         = 30 * time.Second

	// maxResponseBytes bounds how much of a response body is read, so a
	// misbehaving server cannot exhaust the caller's memory.
	maxResponseBytes = 32 << 20
)

// TokenProvider returns the bearer token to send with one call. A provider is
// asked on every call, so it can refresh an access token when it expires. The
// value must not include the "Bearer " prefix.
type TokenProvider func(ctx context.Context) (string, error)

// Client calls the Tokuly API. Create one with New; a Client is safe for
// concurrent use.
type Client struct {
	baseURL      string
	httpClient   *http.Client
	accessToken  string
	token        TokenProvider
	timeout      time.Duration
	clientHeader string
	userAgent    string
}

// Option configures a Client.
type Option func(*Client)

// WithAccessToken sets the bearer token sent with every call, e.g. the
// access_token of an AuthService.SignIn answer. It is ignored when a token
// provider is set with WithTokenProvider.
func WithAccessToken(token string) Option {
	return func(c *Client) { c.accessToken = strings.TrimSpace(token) }
}

// WithTokenProvider sets a function that supplies the bearer token per call,
// for callers that refresh tokens. It takes precedence over WithAccessToken.
// The provider is given the call's context, with WithTimeout already applied.
func WithTokenProvider(provider TokenProvider) Option {
	return func(c *Client) { c.token = provider }
}

// WithTimeout bounds one call, including connecting, sending the request and
// reading the response. The default is 30 seconds; zero disables the bound
// (the context passed to Call still applies).
func WithTimeout(timeout time.Duration) Option {
	return func(c *Client) { c.timeout = timeout }
}

// WithClientHeader sets the `x-tokuly-client` header, which tells the server
// what kind of client this is. The server singles out "web" (refresh tokens
// then go into an HttpOnly cookie instead of the response body); other values,
// such as "go", "ios" or "android", are advisory.
func WithClientHeader(client string) Option {
	return func(c *Client) { c.clientHeader = strings.TrimSpace(client) }
}

// WithHTTPClient replaces the http.Client used for transport, e.g. to set a
// proxy or a custom transport. A nil client is ignored.
func WithHTTPClient(client *http.Client) Option {
	return func(c *Client) {
		if client != nil {
			c.httpClient = client
		}
	}
}

// WithUserAgent replaces the User-Agent header. Empty keeps the default.
func WithUserAgent(userAgent string) Option {
	return func(c *Client) {
		if agent := strings.TrimSpace(userAgent); agent != "" {
			c.userAgent = agent
		}
	}
}

// New returns a client for baseURL. baseURL is the API root including the
// server's path prefix (TOKULY_API_PATH_PREFIX, "/api" by default), e.g.
// "https://tokuly.example/api"; a trailing slash is fine.
func New(baseURL string, opts ...Option) (*Client, error) {
	base, err := normalizeBaseURL(baseURL)
	if err != nil {
		return nil, err
	}
	c := &Client{
		baseURL:    base,
		httpClient: &http.Client{},
		timeout:    defaultTimeout,
		userAgent:  defaultUserAgent,
	}
	for _, opt := range opts {
		if opt != nil {
			opt(c)
		}
	}
	return c, nil
}

func normalizeBaseURL(raw string) (string, error) {
	raw = strings.TrimSpace(raw)
	if raw == "" {
		return "", errors.New("tokuly: base URL is empty")
	}
	parsed, err := url.Parse(raw)
	if err != nil {
		return "", fmt.Errorf("tokuly: base URL %q: %w", raw, err)
	}
	if parsed.Scheme != "http" && parsed.Scheme != "https" {
		return "", fmt.Errorf("tokuly: base URL %q: scheme must be http or https", raw)
	}
	if parsed.Host == "" {
		return "", fmt.Errorf("tokuly: base URL %q: no host", raw)
	}
	if parsed.RawQuery != "" || parsed.Fragment != "" {
		return "", fmt.Errorf("tokuly: base URL %q: must not have a query or fragment", raw)
	}
	return strings.TrimRight(parsed.String(), "/"), nil
}

// BaseURL is the API root the client calls, without a trailing slash.
func (c *Client) BaseURL() string { return c.baseURL }

// Call performs one unary RPC and returns the raw JSON response body, or nil
// when the server answered with an empty body.
//
// service is the fully-qualified proto service, e.g.
// "tokuly.identity.v1.AuthService"; method is the RPC name, e.g.
// "GetAuthCapabilities".
//
// request is marshalled with encoding/json. Any JSON-like value works, and
// json.RawMessage (or []byte holding JSON) is sent unchanged. A nil request
// becomes the empty message "{}". Values must follow protoJSON conventions:
// lowerCamelCase field names, int64/uint64 as strings, bytes as base64,
// google.protobuf.Timestamp as an RFC 3339 string, enums by their proto name.
//
// A non-2xx answer or a transport failure is returned as *Error, which keeps
// the HTTP status, the Connect code, message and details, and the
// x-tokuly-error header. Other failures (an unencodable request) are plain
// errors.
func (c *Client) Call(ctx context.Context, service, method string, request any) (json.RawMessage, error) {
	if ctx == nil {
		return nil, errors.New("tokuly: nil context")
	}
	endpoint, err := c.endpoint(service, method)
	if err != nil {
		return nil, err
	}
	body, err := encodeRequest(request)
	if err != nil {
		return nil, fmt.Errorf("tokuly: %s/%s: %w", service, method, err)
	}

	if c.timeout > 0 {
		var cancel context.CancelFunc
		ctx, cancel = context.WithTimeout(ctx, c.timeout)
		defer cancel()
	}

	token := c.accessToken
	if c.token != nil {
		token, err = c.token(ctx)
		if err != nil {
			return nil, fmt.Errorf("tokuly: %s/%s: access token: %w", service, method, err)
		}
		token = strings.TrimSpace(token)
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, endpoint, bytes.NewReader(body))
	if err != nil {
		return nil, fmt.Errorf("tokuly: %s/%s: %w", service, method, err)
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Accept", "application/json")
	req.Header.Set("Connect-Protocol-Version", connectProtocolVersion)
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	if c.clientHeader != "" {
		req.Header.Set("X-Tokuly-Client", c.clientHeader)
	}
	if c.userAgent != "" {
		req.Header.Set("User-Agent", c.userAgent)
	}

	procedure := service + "/" + method
	resp, err := c.httpClient.Do(req)
	if err != nil {
		return nil, &Error{
			Procedure: procedure,
			Code:      "unavailable",
			Reason:    "UNREACHABLE", // set by the SDK, not by the server
			Message:   err.Error(),
			Cause:     err,
		}
	}
	defer resp.Body.Close()

	raw, err := io.ReadAll(io.LimitReader(resp.Body, maxResponseBytes+1))
	if err != nil {
		return nil, &Error{
			Procedure:  procedure,
			HTTPStatus: resp.StatusCode,
			Code:       "unavailable",
			Reason:     "UNREADABLE_RESPONSE", // set by the SDK
			Message:    err.Error(),
			Cause:      err,
		}
	}
	if len(raw) > maxResponseBytes {
		return nil, &Error{
			Procedure:  procedure,
			HTTPStatus: resp.StatusCode,
			Code:       "resource_exhausted",
			Reason:     "RESPONSE_TOO_LARGE", // set by the SDK
			Message:    fmt.Sprintf("response body exceeds %d bytes", maxResponseBytes),
		}
	}

	if resp.StatusCode < 200 || resp.StatusCode > 299 {
		return nil, newError(procedure, resp.StatusCode, resp.Header, raw)
	}
	if len(bytes.TrimSpace(raw)) == 0 {
		return nil, nil
	}
	return json.RawMessage(raw), nil
}

// Stream is a server-streaming Connect JSON response. Recv reads one message
// at a time and returns io.EOF after the end-of-stream frame. Close must be
// called when the caller stops early.
type Stream struct {
	body      io.ReadCloser
	cancel    context.CancelFunc
	procedure string
	status    int
	finished  bool
}

// Close releases the response body and the stream context.
func (s *Stream) Close() error {
	if s.cancel != nil {
		s.cancel()
	}
	return s.body.Close()
}

// Recv reads the next server message as raw protoJSON. It returns io.EOF when
// the stream finishes normally.
func (s *Stream) Recv() (json.RawMessage, error) {
	if s.finished {
		return nil, io.EOF
	}
	header := make([]byte, 5)
	if _, err := io.ReadFull(s.body, header); err != nil {
		if err == io.EOF || err == io.ErrUnexpectedEOF {
			s.finished = true
			return nil, &Error{
				Procedure:  s.procedure,
				HTTPStatus: s.status,
				Code:       "data_loss",
				Message:    "Connect stream ended without an end-of-stream frame",
				Cause:      err,
			}
		}
		return nil, err
	}
	flags := header[0]
	length := binary.BigEndian.Uint32(header[1:5])
	if length > maxResponseBytes {
		return nil, &Error{
			Procedure:  s.procedure,
			HTTPStatus: s.status,
			Code:       "resource_exhausted",
			Message:    fmt.Sprintf("stream frame exceeds %d bytes", maxResponseBytes),
		}
	}
	payload := make([]byte, length)
	if _, err := io.ReadFull(s.body, payload); err != nil {
		return nil, &Error{
			Procedure:  s.procedure,
			HTTPStatus: s.status,
			Code:       "data_loss",
			Message:    "truncated Connect stream frame",
			Cause:      err,
		}
	}
	if flags&0x01 != 0 {
		return nil, &Error{
			Procedure:  s.procedure,
			HTTPStatus: s.status,
			Code:       "unimplemented",
			Message:    "compressed Connect stream frames are not supported",
		}
	}
	if len(bytes.TrimSpace(payload)) != 0 && !json.Valid(payload) {
		return nil, &Error{
			Procedure:  s.procedure,
			HTTPStatus: s.status,
			Code:       "data_loss",
			Message:    "invalid JSON in Connect stream frame",
			RawBody:    payload,
		}
	}

	if flags&0x02 != 0 {
		s.finished = true
		var end struct {
			Error *struct {
				Code    string            `json:"code"`
				Message string            `json:"message"`
				Details []json.RawMessage `json:"details"`
			} `json:"error"`
		}
		if err := json.Unmarshal(payload, &end); err == nil && end.Error != nil {
			return nil, &Error{
				Procedure:  s.procedure,
				HTTPStatus: s.status,
				Code:       end.Error.Code,
				Message:    end.Error.Message,
				Details:    end.Error.Details,
				RawBody:    payload,
			}
		}
		return nil, io.EOF
	}
	return json.RawMessage(payload), nil
}

// CallStream starts a server-streaming RPC using Connect JSON frames.
func (c *Client) CallStream(ctx context.Context, service, method string, request any) (*Stream, error) {
	if ctx == nil {
		return nil, errors.New("tokuly: nil context")
	}
	endpoint, err := c.endpoint(service, method)
	if err != nil {
		return nil, err
	}
	body, err := encodeRequest(request)
	if err != nil {
		return nil, fmt.Errorf("tokuly: %s/%s: %w", service, method, err)
	}

	streamCtx := ctx
	var cancel context.CancelFunc
	if c.timeout > 0 {
		streamCtx, cancel = context.WithTimeout(ctx, c.timeout)
	}
	closeOnError := func() {
		if cancel != nil {
			cancel()
		}
	}

	token := c.accessToken
	if c.token != nil {
		token, err = c.token(streamCtx)
		if err != nil {
			closeOnError()
			return nil, fmt.Errorf("tokuly: %s/%s: access token: %w", service, method, err)
		}
		token = strings.TrimSpace(token)
	}

	frame := make([]byte, 5+len(body))
	binary.BigEndian.PutUint32(frame[1:5], uint32(len(body)))
	copy(frame[5:], body)
	req, err := http.NewRequestWithContext(streamCtx, http.MethodPost, endpoint, bytes.NewReader(frame))
	if err != nil {
		closeOnError()
		return nil, fmt.Errorf("tokuly: %s/%s: %w", service, method, err)
	}
	req.Header.Set("Content-Type", "application/connect+json")
	req.Header.Set("Accept", "application/connect+json")
	req.Header.Set("Connect-Protocol-Version", connectProtocolVersion)
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	if c.clientHeader != "" {
		req.Header.Set("X-Tokuly-Client", c.clientHeader)
	}
	if c.userAgent != "" {
		req.Header.Set("User-Agent", c.userAgent)
	}

	procedure := service + "/" + method
	resp, err := c.httpClient.Do(req)
	if err != nil {
		closeOnError()
		return nil, &Error{
			Procedure: procedure,
			Code:      "unavailable",
			Reason:    "UNREACHABLE",
			Message:   err.Error(),
			Cause:     err,
		}
	}
	if resp.StatusCode < 200 || resp.StatusCode > 299 {
		defer resp.Body.Close()
		raw, readErr := io.ReadAll(io.LimitReader(resp.Body, maxResponseBytes+1))
		closeOnError()
		if readErr != nil {
			return nil, readErr
		}
		return nil, newError(procedure, resp.StatusCode, resp.Header, raw)
	}
	return &Stream{
		body:      resp.Body,
		cancel:    cancel,
		procedure: procedure,
		status:    resp.StatusCode,
	}, nil
}

// CallInto performs Call and decodes the JSON response into out. out may be
// nil, which discards the body. An empty response body leaves out untouched.
func (c *Client) CallInto(ctx context.Context, service, method string, request, out any) error {
	raw, err := c.Call(ctx, service, method, request)
	if err != nil {
		return err
	}
	if out == nil || len(raw) == 0 {
		return nil
	}
	if err := json.Unmarshal(raw, out); err != nil {
		return fmt.Errorf("tokuly: %s/%s: decoding response: %w", service, method, err)
	}
	return nil
}

// CallAs performs Call and decodes the JSON response into a new T.
func CallAs[T any](ctx context.Context, c *Client, service, method string, request any) (T, error) {
	var out T
	err := c.CallInto(ctx, service, method, request, &out)
	return out, err
}

func (c *Client) endpoint(service, method string) (string, error) {
	if err := checkSegment("service", service); err != nil {
		return "", err
	}
	if err := checkSegment("method", method); err != nil {
		return "", err
	}
	return c.baseURL + "/" + service + "/" + method, nil
}

// checkSegment refuses a name that would change the request path. Service and
// method names are proto identifiers (dots and letters), so anything with a
// slash, a query, a fragment, an escape or whitespace is a bug in the caller.
func checkSegment(what, value string) error {
	if value == "" {
		return fmt.Errorf("tokuly: %s is empty", what)
	}
	for _, r := range value {
		if r == '/' || r == '\\' || r == '?' || r == '#' || r == '%' || unicode.IsSpace(r) {
			return fmt.Errorf("tokuly: %s %q has an invalid character %q", what, value, r)
		}
	}
	return nil
}

func encodeRequest(request any) ([]byte, error) {
	switch value := request.(type) {
	case nil:
		return []byte("{}"), nil
	case json.RawMessage:
		return checkRawJSON([]byte(value))
	case []byte:
		return checkRawJSON(value)
	case string:
		return nil, errors.New("request must not be a string: pass a struct, map[string]any or json.RawMessage")
	default:
		body, err := json.Marshal(value)
		if err != nil {
			return nil, fmt.Errorf("encoding request: %w", err)
		}
		return body, nil
	}
}

func checkRawJSON(raw []byte) ([]byte, error) {
	if len(bytes.TrimSpace(raw)) == 0 {
		return []byte("{}"), nil
	}
	if !json.Valid(raw) {
		return nil, errors.New("request is not valid JSON")
	}
	return raw, nil
}
