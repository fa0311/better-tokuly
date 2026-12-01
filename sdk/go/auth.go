package tokuly

import "context"

// Fully-qualified names of the services the typed helpers below call. Pass
// them to Client.Call for RPCs that have no typed helper.
const (
	// ServiceAuth is tokuly.identity.v1.AuthService: sign-in, tokens,
	// sessions, passkeys and device login.
	ServiceAuth = "tokuly.identity.v1.AuthService"
	// ServiceProfile is tokuly.identity.v1.ProfileService: profiles, user
	// search and the プロフ帳.
	ServiceProfile = "tokuly.identity.v1.ProfileService"
)

// Auth returns the typed tokuly.identity.v1.AuthService client. Keep the
// result rather than making one per call.
func (c *Client) Auth() *AuthService { return &AuthService{client: c} }

// AuthService is a typed view of tokuly.identity.v1.AuthService. It covers
// the handful of calls whose messages are small enough to model by hand;
// everything else goes through Client.Call.
type AuthService struct {
	client *Client
}

// AuthCapabilities is tokuly.identity.v1.AuthCapabilities: what this server
// supports for signing in.
type AuthCapabilities struct {
	// PasskeysAvailable is true when passkeys can be registered and used.
	// It is false when the server is reached by an IP address, because
	// WebAuthn needs a domain name (localhost counts as one).
	PasskeysAvailable bool `json:"passkeysAvailable"`
}

// GetAuthCapabilitiesResponse is tokuly.identity.v1.GetAuthCapabilitiesResponse.
type GetAuthCapabilitiesResponse struct {
	// Capabilities is nil when the server omitted it.
	Capabilities *AuthCapabilities `json:"capabilities"`
}

// GetAuthCapabilities asks what this server supports for signing in, so a
// client shows only the ways that work. It needs no session.
func (s *AuthService) GetAuthCapabilities(ctx context.Context) (*GetAuthCapabilitiesResponse, error) {
	out := new(GetAuthCapabilitiesResponse)
	if err := s.client.CallInto(ctx, ServiceAuth, "GetAuthCapabilities", nil, out); err != nil {
		return nil, err
	}
	return out, nil
}

// CheckHandleResponse is tokuly.identity.v1.CheckHandleResponse.
type CheckHandleResponse struct {
	// Available is true when the handle can be taken.
	Available bool `json:"available"`
	// Normalized is the form the server would store.
	Normalized string `json:"normalized"`
	// Reason is "INVALID_FORMAT", "TAKEN" or "RESERVED" when Available is
	// false; empty otherwise.
	Reason string `json:"reason"`
}

// CheckHandle reports whether a handle can be taken. The API limits this to
// 120 calls a minute per account, or per address when signed out.
func (s *AuthService) CheckHandle(ctx context.Context, handle string) (*CheckHandleResponse, error) {
	request := struct {
		Handle string `json:"handle"`
	}{Handle: handle}
	out := new(CheckHandleResponse)
	if err := s.client.CallInto(ctx, ServiceAuth, "CheckHandle", request, out); err != nil {
		return nil, err
	}
	return out, nil
}
