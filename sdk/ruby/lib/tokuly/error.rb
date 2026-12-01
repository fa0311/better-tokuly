# frozen_string_literal: true

module Tokuly
  # An error answered by the Tokuly API.
  #
  # Connect sends its errors as a JSON body (`code`, `message`, optionally
  # `details`) with a non-2xx HTTP status. Tokuly additionally sends the
  # machine-readable reason (for example `HANDLE_TAKEN`) in the
  # `x-tokuly-error` response header.
  class Error < StandardError
    attr_reader :status, :code, :details, :reason, :body

    def initialize(message = nil, status: nil, code: nil, details: nil, reason: nil, body: nil)
      super(message)
      @status = status
      @code = code
      @details = details
      @reason = reason
      @body = body
    end

    def to_h
      {
        status: status,
        code: code,
        message: message,
        details: details,
        reason: reason,
        body: body
      }
    end
  end

  # The request never produced an HTTP response (connection refused, timeout,
  # TLS failure, ...). The original exception is available as `cause`.
  class TransportError < StandardError
  end
end
