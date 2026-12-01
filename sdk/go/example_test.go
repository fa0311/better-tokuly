package tokuly_test

import (
	"fmt"
	"net/http"
	"time"

	tokuly "github.com/fa0311/better-tokuly/sdk/go"
)

func ExampleNew() {
	client, err := tokuly.New(
		"https://tokuly.example/api",
		tokuly.WithAccessToken("…"),
		tokuly.WithClientHeader("go"),
		tokuly.WithTimeout(10*time.Second),
	)
	if err != nil {
		panic(err)
	}
	fmt.Println(client.BaseURL())

	// Output: https://tokuly.example/api
}

func ExampleError() {
	err := &tokuly.Error{
		Procedure:  "tokuly.identity.v1.AuthService/CheckHandle",
		HTTPStatus: http.StatusTooManyRequests,
		Code:       "resource_exhausted",
		Message:    "slow down",
		Reason:     "RATE_LIMITED",
	}
	fmt.Println(err)

	// Output: tokuly: tokuly.identity.v1.AuthService/CheckHandle: HTTP 429 resource_exhausted: slow down [RATE_LIMITED]
}
