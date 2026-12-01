# frozen_string_literal: true

require "json"
require "net/http"
require "openssl"
require "uri"

require_relative "auth_service"
require_relative "error"
require_relative "generated_services"

module Tokuly
  # A Tokuly API client speaks Connect's unary protocol with JSON:
  #
  #   POST {base_url}/{fully.qualified.Service}/{Method}
  #   content-type: application/json
  #   connect-protocol-version: 1
  #
  # A path prefix on `base_url` (for example `https://tokuly.example/api`) is
  # kept. Streaming RPCs are out of scope.
  class Client
    DEFAULT_TIMEOUT = 15
    DEFAULT_CLIENT = "ruby"

    attr_reader :base_url, :timeout, :client_header, :tokuly

    # @param base_url [String] absolute http(s) URL, optionally with a path
    #   prefix.
    # @param access_token [String, nil] bearer token sent with every request.
    # @param token_provider [#call, nil] called for every request; returns a
    #   token String or nil. Takes precedence over `access_token`; use it to
    #   refresh a short-lived access token.
    # @param timeout [Numeric] open/read/write timeout in seconds.
    # @param client [String, nil] value of the `x-tokuly-client` header.
    # @param headers [Hash] extra request headers.
    def initialize(base_url:, access_token: nil, token_provider: nil, timeout: DEFAULT_TIMEOUT,
                   client: DEFAULT_CLIENT, headers: {})
      if access_token && token_provider
        raise ArgumentError, "give access_token or token_provider, not both"
      end
      if token_provider && !token_provider.respond_to?(:call)
        raise ArgumentError, "token_provider must respond to #call"
      end
      unless timeout.is_a?(Numeric) && timeout.positive?
        raise ArgumentError, "timeout must be a positive number"
      end
      unless headers.is_a?(Hash)
        raise ArgumentError, "headers must be a Hash"
      end

      @base_url = normalize_base_url(base_url)
      @access_token = access_token
      @token_provider = token_provider
      @timeout = timeout
      @client_header = client
      @headers = headers.each_with_object({}) do |(name, value), result|
        result[name.to_s.downcase] = value.to_s
      end.freeze
      @tokuly = Tokuly.attach_generated_services(self)
    end

    # Convenience methods for tokuly.identity.v1.AuthService.
    def auth
      @auth ||= AuthService.new(self)
    end

    # Calls a unary RPC and returns the decoded protoJSON response as a Hash.
    #
    #   client.call("tokuly.identity.v1.AccountService", "GetMe", {})
    #
    # `request` must already use protoJSON names (lowerCamelCase), for example
    # `{"page" => {"limit" => 10}}`. An empty message is `{}`.
    #
    # Raises {Tokuly::Error} for an error response and {Tokuly::TransportError}
    # when no HTTP response was received.
    def call(service, method, request = {})
      service = service.to_s
      method = method.to_s
      validate_rpc_name!(service, method)

      uri = URI.parse("#{@base_url}/#{service}/#{method}")
      http_request = Net::HTTP::Post.new(uri.request_uri)
      http_request["content-type"] = "application/json"
      http_request["connect-protocol-version"] = "1"
      http_request["accept"] = "application/json"
      http_request["x-tokuly-client"] = @client_header if @client_header && !@client_header.to_s.empty?
      @headers.each { |name, value| http_request[name] = value }

      token = access_token
      http_request["authorization"] = "Bearer #{token}" if token && !token.empty?
      http_request.body = JSON.generate(request)

      handle_response(perform(uri, http_request))
    end


    # Calls a server-streaming RPC and yields decoded Connect JSON frames.
    # The request itself is one framed JSON message, as Connect requires.
    def call_stream(service, method, request = {})
      service = service.to_s
      method = method.to_s
      validate_rpc_name!(service, method)

      Enumerator.new do |yielder|
        uri = URI.parse("#{@base_url}/#{service}/#{method}")
        payload = JSON.generate(request)
        frame = "\x00".b + [payload.bytesize].pack("N") + payload.b
        http_request = Net::HTTP::Post.new(uri.request_uri)
        http_request["content-type"] = "application/connect+json"
        http_request["connect-protocol-version"] = "1"
        http_request["accept"] = "application/connect+json"
        http_request["x-tokuly-client"] = @client_header if @client_header && !@client_header.to_s.empty?
        @headers.each { |name, value| http_request[name] = value }
        token = access_token
        http_request["authorization"] = "Bearer #{token}" if token && !token.empty?
        http_request.body = frame

        begin
          http = Net::HTTP.new(uri.host, uri.port)
          http.use_ssl = uri.scheme == "https"
          http.open_timeout = @timeout
          http.read_timeout = @timeout
          http.write_timeout = @timeout if http.respond_to?(:write_timeout=)
          http.start do |connection|
            connection.request(http_request) do |response|
              status = response.code.to_i
              unless status >= 200 && status < 300
                raw = +""
                response.read_body { |chunk| raw << chunk }
                parsed = parse_json(raw)
                error = parsed.is_a?(Hash) ? parsed : {}
                raise Error.new(
                  error["message"] || "Tokuly API request failed with HTTP #{status}",
                  status: status,
                  code: error["code"],
                  details: error["details"],
                  reason: response["x-tokuly-error"],
                  body: raw
                )
              end

              buffer = +"".b
              saw_end = false
              response.read_body do |chunk|
                buffer << chunk
                while buffer.bytesize >= 5
                  flags = buffer.getbyte(0)
                  length = buffer.byteslice(1, 4).unpack1("N")
                  break if buffer.bytesize < 5 + length

                  frame_payload = buffer.byteslice(5, length).to_s
                  buffer = buffer.byteslice(5 + length..-1) || "".b
                  value = frame_payload.empty? ? {} : JSON.parse(frame_payload)
                  if (flags & 0x02).positive?
                    saw_end = true
                    if value.is_a?(Hash) && value["error"].is_a?(Hash)
                      error = value["error"]
                      raise Error.new(
                        error["message"] || "Connect stream failed",
                        status: status,
                        code: error["code"],
                        details: error["details"],
                        body: JSON.generate(error)
                      )
                    end
                    break
                  end
                  if (flags & 0x01).positive?
                    raise Error.new(
                      "compressed Connect stream frames are not supported",
                      status: status,
                      code: "unimplemented"
                    )
                  end
                  yielder << value
                end
              end
              unless saw_end
                raise Error.new(
                  "Connect stream ended without an end-of-stream frame",
                  status: status,
                  code: "data_loss"
                )
              end
            end
          end
        rescue Timeout::Error, SocketError, SystemCallError, IOError, EOFError, OpenSSL::SSL::SSLError => e
          raise TransportError, "Tokuly request failed: #{e.message}"
        end
      end
    end

    private

    def normalize_base_url(base_url)
      value = base_url.to_s.sub(%r{/+\z}, "")
      raise ArgumentError, "base_url is required" if value.empty?

      uri = URI.parse(value)
      unless uri.is_a?(URI::HTTP) && uri.host && !uri.host.empty?
        raise ArgumentError, "base_url must be an absolute http(s) URL"
      end
      if uri.query || uri.fragment || uri.userinfo
        raise ArgumentError, "base_url must not contain a query, fragment or userinfo"
      end

      value
    rescue URI::Error => e
      raise ArgumentError, "base_url is not a valid URL: #{e.message}"
    end

    def validate_rpc_name!(service, method)
      unless service.match?(/\A[A-Za-z_][A-Za-z0-9_.]*\z/) && service.include?(".")
        raise ArgumentError, "service must be a fully-qualified protobuf service name"
      end
      return if method.match?(/\A[A-Za-z_][A-Za-z0-9_]*\z/)

      raise ArgumentError, "method must be a protobuf method name"
    end

    def access_token
      return @access_token unless @token_provider

      token = @token_provider.call
      unless token.nil? || token.is_a?(String)
        raise ArgumentError, "token_provider must return a String or nil"
      end

      token
    end

    def perform(uri, http_request)
      http = Net::HTTP.new(uri.host, uri.port)
      http.use_ssl = uri.scheme == "https"
      http.open_timeout = @timeout
      http.read_timeout = @timeout
      http.write_timeout = @timeout if http.respond_to?(:write_timeout=)
      http.start { |connection| connection.request(http_request) }
    rescue Timeout::Error, SocketError, SystemCallError, IOError, EOFError, OpenSSL::SSL::SSLError => e
      raise TransportError, "Tokuly request failed: #{e.message}"
    end

    def handle_response(response)
      status = response.code.to_i
      raw = response.body.to_s
      parsed = parse_json(raw)

      if status >= 200 && status < 300
        return {} if raw.strip.empty?
        unless parsed.is_a?(Hash)
          raise Error.new(
            "Tokuly API returned an invalid JSON response",
            status: status, body: raw
          )
        end

        return parsed
      end

      error = parsed.is_a?(Hash) ? parsed : {}
      raise Error.new(
        error["message"] || "Tokuly API request failed with HTTP #{status}",
        status: status,
        code: error["code"],
        details: error["details"],
        reason: response["x-tokuly-error"],
        body: raw
      )
    end

    def parse_json(raw)
      return nil if raw.strip.empty?

      JSON.parse(raw)
    rescue JSON::ParserError
      nil
    end
  end
end
