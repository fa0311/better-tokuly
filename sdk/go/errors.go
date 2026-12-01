package tokuly

import (
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
)

// Error is a failed call: an error answer from the server, or a transport
// failure. It keeps what the API tells clients so callers can branch on it
// instead of matching message text:
//
//   - the HTTP status (429, 404, ...),
//   - the Connect error code ("resource_exhausted", "not_found", ...) and
//     message, from the JSON error body,
//   - the error details, still encoded, exactly as the server wrote them,
//   - the machine-readable reason from the x-tokuly-error response header
//     (e.g. "RATE_LIMITED", "HANDLE_TAKEN"), which is what the API asks
//     clients to localize by.
//
// Use errors.As to get one:
//
//	var apiErr *tokuly.Error
//	if errors.As(err, &apiErr) && apiErr.HasReason("RATE_LIMITED") { ... }
type Error struct {
	// Procedure is "service/method", e.g.
	// "tokuly.identity.v1.AuthService/CheckHandle".
	Procedure string
	// HTTPStatus is the response status; 0 when the server was not reached.
	HTTPStatus int
	// Code is the Connect error code. Empty when the error body was not a
	// Connect error (a proxy's HTML page, say).
	Code string
	// Message is the Connect error message (English, for logs).
	Message string
	// Details holds the Connect error details, each still JSON as received.
	Details []json.RawMessage
	// Reason is the x-tokuly-error header, e.g. "HANDLE_TAKEN". Empty when
	// the server sent none. "UNREACHABLE" and "UNREADABLE_RESPONSE" are set
	// by the SDK for failures that never produced an answer.
	Reason string
	// RawBody is the response body as received. Nil when there was none.
	RawBody []byte
	// Cause is the transport error, when the call failed below HTTP.
	Cause error
}

func (e *Error) Error() string {
	var b strings.Builder
	b.WriteString("tokuly: ")
	if e.Procedure != "" {
		b.WriteString(e.Procedure)
		b.WriteString(": ")
	}
	if e.HTTPStatus != 0 {
		fmt.Fprintf(&b, "HTTP %d", e.HTTPStatus)
	} else {
		b.WriteString("transport error")
	}
	if e.Code != "" {
		b.WriteString(" ")
		b.WriteString(e.Code)
	}
	if e.Message != "" {
		b.WriteString(": ")
		b.WriteString(e.Message)
	}
	if e.Reason != "" {
		b.WriteString(" [")
		b.WriteString(e.Reason)
		b.WriteString("]")
	}
	return b.String()
}

// Unwrap exposes the transport error, so errors.Is(err, context.DeadlineExceeded)
// works for a timed out call.
func (e *Error) Unwrap() error { return e.Cause }

// HasReason reports whether the server answered with the given
// x-tokuly-error reason, e.g. "RATE_LIMITED".
func (e *Error) HasReason(reason string) bool { return e.Reason == reason }

// HasCode reports whether the Connect error code is code, e.g. "not_found".
func (e *Error) HasCode(code string) bool { return e.Code == code }

// newError reads a Connect error answer. A body that is not the JSON error
// object (an HTML page from a proxy, an empty body) still yields an Error:
// the status, header and raw body are kept, code and message stay empty.
func newError(procedure string, status int, header http.Header, body []byte) *Error {
	e := &Error{
		Procedure:  procedure,
		HTTPStatus: status,
		Reason:     header.Get("X-Tokuly-Error"),
		RawBody:    body,
	}
	var payload struct {
		Code    string            `json:"code"`
		Message string            `json:"message"`
		Details []json.RawMessage `json:"details"`
	}
	if err := json.Unmarshal(body, &payload); err == nil {
		e.Code = payload.Code
		e.Message = payload.Message
		e.Details = payload.Details
	}
	return e
}
