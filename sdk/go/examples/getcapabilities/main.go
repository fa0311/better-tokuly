// Command getcapabilities asks a Tokuly server which ways of signing in it
// supports, the way any client of the public API does.
//
//	TOKULY_BASE_URL=http://localhost:8080/api go run ./examples/getcapabilities
//
// TOKULY_ACCESS_TOKEN is optional: GetAuthCapabilities works signed out.
package main

import (
	"context"
	"errors"
	"fmt"
	"log"
	"os"
	"time"

	tokuly "github.com/fa0311/better-tokuly/sdk/go"
)

func main() {
	baseURL := os.Getenv("TOKULY_BASE_URL")
	if baseURL == "" {
		baseURL = "http://localhost:8080/api"
	}

	client, err := tokuly.New(
		baseURL,
		tokuly.WithAccessToken(os.Getenv("TOKULY_ACCESS_TOKEN")),
		tokuly.WithClientHeader("go"),
		tokuly.WithTimeout(10*time.Second),
	)
	if err != nil {
		log.Fatalf("client: %v", err)
	}

	ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
	defer cancel()

	answer, err := client.Auth().GetAuthCapabilities(ctx)
	if err != nil {
		var apiErr *tokuly.Error
		if errors.As(err, &apiErr) {
			log.Fatalf("GetAuthCapabilities: %s (HTTP %d, reason %q)", apiErr.Code, apiErr.HTTPStatus, apiErr.Reason)
		}
		log.Fatalf("GetAuthCapabilities: %v", err)
	}
	if answer.Capabilities == nil {
		log.Fatal("GetAuthCapabilities: the server omitted capabilities")
	}
	fmt.Printf("passkeys available: %t\n", answer.Capabilities.PasskeysAvailable)
}
