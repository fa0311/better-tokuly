package main

import (
	"context"
	"fmt"
	"os"

	tokuly "github.com/fa0311/better-tokuly/sdk/go"
)

func main() {
	baseURL := os.Getenv("TOKULY_BASE_URL")
	if baseURL == "" {
		baseURL = "http://127.0.0.1:8080"
	}
	client, err := tokuly.New(baseURL,
		tokuly.WithAccessToken(os.Getenv("TOKULY_ACCESS_TOKEN")),
		tokuly.WithClientHeader("go-example"),
	)
	if err != nil {
		panic(err)
	}
	raw, err := client.IdentityV1().AuthService().GetAuthCapabilities(context.Background(), nil)
	if err != nil {
		panic(err)
	}
	fmt.Println(string(raw))
}
