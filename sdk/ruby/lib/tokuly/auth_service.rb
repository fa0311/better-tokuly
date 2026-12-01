# frozen_string_literal: true

require_relative "types"

module Tokuly
  # Convenience methods for `tokuly.identity.v1.AuthService`.
  #
  # Only the small, stable RPCs are typed here. Everything else goes through
  # {Client#call} with a protoJSON-shaped Hash.
  class AuthService
    SERVICE = "tokuly.identity.v1.AuthService"

    def initialize(client)
      @client = client
    end

    # Returns {AuthCapabilities}.
    def get_auth_capabilities
      AuthCapabilities.from_json(@client.call(SERVICE, "GetAuthCapabilities", {}))
    end

    # Whether a handle can be taken. Returns {CheckHandleResult}.
    def check_handle(handle)
      raise ArgumentError, "handle must be a String" unless handle.is_a?(String)

      CheckHandleResult.from_json(@client.call(SERVICE, "CheckHandle", { "handle" => handle }))
    end
  end
end
