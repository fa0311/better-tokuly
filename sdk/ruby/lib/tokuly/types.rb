# frozen_string_literal: true

module Tokuly
  # The ways of signing in a Tokuly server supports.
  #
  # Mirrors `tokuly.identity.v1.AuthCapabilities`. The JSON field names are
  # protoJSON (lowerCamelCase), as returned by the server.
  class AuthCapabilities
    attr_reader :passkeys_available

    def initialize(passkeys_available: false)
      @passkeys_available = passkeys_available == true
      freeze
    end

    def passkeys_available?
      @passkeys_available
    end

    def self.from_json(json)
      capabilities = json.is_a?(Hash) ? json["capabilities"] : nil
      available = capabilities.is_a?(Hash) && capabilities["passkeysAvailable"] == true
      new(passkeys_available: available)
    end
  end

  # The answer of `tokuly.identity.v1.AuthService/CheckHandle`.
  #
  # `reason` is `INVALID_FORMAT`, `TAKEN` or `RESERVED` when the handle is not
  # available, and empty otherwise.
  class CheckHandleResult
    attr_reader :available, :normalized, :reason

    def initialize(available:, normalized: "", reason: "")
      @available = available == true
      @normalized = normalized.to_s
      @reason = reason.to_s
      freeze
    end

    def available?
      @available
    end

    def self.from_json(json)
      new(
        available: json["available"],
        normalized: json["normalized"],
        reason: json["reason"]
      )
    end
  end
end
