#!/usr/bin/env ruby
# frozen_string_literal: true

require_relative "../lib/tokuly"

# TOKULY_BASE_URL may include the API path prefix, e.g. https://tokuly.example/api
client = Tokuly::Client.new(
  base_url: ENV.fetch("TOKULY_BASE_URL", "http://localhost:8080"),
  access_token: ENV["TOKULY_ACCESS_TOKEN"],
  client: "ruby-example"
)

capabilities = client.auth.get_auth_capabilities
puts "passkeys available: #{capabilities.passkeys_available?}"

# Everything else uses the low-level call with protoJSON names.
raw = client.call("tokuly.identity.v1.AuthService", "GetAuthCapabilities", {})
puts "raw response: #{raw.inspect}"

handle = ARGV[0]
if handle
  begin
    result = client.auth.check_handle(handle)
    state = result.available? ? "available" : "unavailable (#{result.reason})"
    puts "#{handle}: #{state}, normalized=#{result.normalized}"
  rescue Tokuly::Error => e
    warn "error: status=#{e.status} code=#{e.code} reason=#{e.reason} message=#{e.message}"
  end
end
