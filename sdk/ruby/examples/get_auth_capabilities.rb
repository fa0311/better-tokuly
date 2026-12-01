# frozen_string_literal: true

require_relative "../lib/tokuly"

client = Tokuly::Client.new(
  base_url: ENV.fetch("TOKULY_BASE_URL", "http://127.0.0.1:8080"),
  access_token: ENV["TOKULY_ACCESS_TOKEN"],
  client: "ruby-example"
)

pp client.tokuly.identity.v1.auth_service.get_auth_capabilities({})
