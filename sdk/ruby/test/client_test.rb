# frozen_string_literal: true

require_relative "test_helper"

class ClientTest < Minitest::Test
  def teardown
    @server&.stop
  end

  def start_server(&handler)
    @server = MockServer.new(&handler)
  end

  def client(**options)
    Tokuly::Client.new(base_url: @server.url, **options)
  end

  def json_response(value, status: 200, headers: {})
    [status, { "content-type" => "application/json" }.merge(headers), JSON.generate(value)]
  end

  def test_posts_connect_json_to_the_fully_qualified_path
    start_server { |_request| json_response({ "capabilities" => { "passkeysAvailable" => true } }) }

    result = client.auth.get_auth_capabilities

    assert result.passkeys_available?
    request = @server.requests.fetch(0)
    assert_equal "POST", request.method
    assert_equal "/tokuly.identity.v1.AuthService/GetAuthCapabilities", request.path
    assert_equal "application/json", request.headers["content-type"]
    assert_equal "1", request.headers["connect-protocol-version"]
    assert_equal "application/json", request.headers["accept"]
    assert_equal "ruby", request.headers["x-tokuly-client"]
    refute request.headers.key?("authorization")
    assert_equal({}, JSON.parse(request.body))
  end

  def test_sends_bearer_token
    start_server { |_request| json_response({ "capabilities" => { "passkeysAvailable" => false } }) }

    client(access_token: "token-123").auth.get_auth_capabilities

    assert_equal "Bearer token-123", @server.requests.fetch(0).headers["authorization"]
  end

  def test_token_provider_is_called_for_every_request
    tokens = ["first", nil, "third"]
    start_server { |_request| json_response({ "capabilities" => {} }) }
    tokuly = client(token_provider: -> { tokens.shift })

    3.times { tokuly.auth.get_auth_capabilities }

    assert_equal(
      ["Bearer first", nil, "Bearer third"],
      @server.requests.map { |request| request.headers["authorization"] }
    )
  end

  def test_check_handle_sends_proto_json_and_decodes_the_response
    start_server do |_request|
      json_response({ "available" => false, "normalized" => "alice", "reason" => "TAKEN" })
    end

    result = client.auth.check_handle("Alice")

    refute result.available?
    assert_equal "alice", result.normalized
    assert_equal "TAKEN", result.reason
    assert_equal({ "handle" => "Alice" }, JSON.parse(@server.requests.fetch(0).body))
  end

  def test_client_header_and_custom_headers
    start_server { |_request| json_response({ "capabilities" => {} }) }

    client(client: "ruby-test", headers: { "X-Custom" => "yes" }).auth.get_auth_capabilities

    headers = @server.requests.fetch(0).headers
    assert_equal "ruby-test", headers["x-tokuly-client"]
    assert_equal "yes", headers["x-custom"]
  end

  def test_preserves_connect_error_and_tokuly_reason
    details = [{ "type" => "type.googleapis.com/tokuly.common.v1.ErrorDetail", "value" => "abc" }]
    body = { "code" => "already_exists", "message" => "handle taken", "details" => details }
    start_server do |_request|
      json_response(body, status: 409, headers: { "x-tokuly-error" => "HANDLE_TAKEN" })
    end

    error = assert_raises(Tokuly::Error) { client.auth.check_handle("alice") }

    assert_equal 409, error.status
    assert_equal "already_exists", error.code
    assert_equal "handle taken", error.message
    assert_equal details, error.details
    assert_equal "HANDLE_TAKEN", error.reason
    assert_equal JSON.generate(body), error.body
    assert_equal 409, error.to_h[:status]
    assert_equal "HANDLE_TAKEN", error.to_h[:reason]
  end

  def test_preserves_an_error_with_a_non_json_body
    start_server { |_request| [502, { "content-type" => "text/plain" }, "upstream unavailable"] }

    error = assert_raises(Tokuly::Error) do
      client.call("tokuly.identity.v1.AuthService", "GetAuthCapabilities", {})
    end

    assert_equal 502, error.status
    assert_nil error.code
    assert_nil error.details
    assert_nil error.reason
    assert_equal "upstream unavailable", error.body
    assert_match(/HTTP 502/, error.message)
  end

  def test_accepts_an_empty_success_body
    start_server { |_request| [200, { "content-type" => "application/json" }, ""] }

    result = client.call("tokuly.identity.v1.AuthService", "SignOut", { "allSessions" => true })

    assert_equal({}, result)
  end

  def test_keeps_a_path_prefix_on_the_base_url
    start_server { |_request| json_response({ "capabilities" => {} }) }
    tokuly = Tokuly::Client.new(base_url: "#{@server.url}/api/")

    tokuly.auth.get_auth_capabilities

    assert_equal "/api/tokuly.identity.v1.AuthService/GetAuthCapabilities",
                 @server.requests.fetch(0).path
  end

  def test_rejects_an_invalid_success_body
    start_server { |_request| [200, { "content-type" => "application/json" }, "not json"] }

    error = assert_raises(Tokuly::Error) { client.auth.get_auth_capabilities }

    assert_equal 200, error.status
    assert_equal "not json", error.body
  end

  def test_missing_capabilities_defaults_to_false
    start_server { |_request| json_response({}) }

    refute client.auth.get_auth_capabilities.passkeys_available?
  end

  def test_argument_validation
    assert_raises(ArgumentError) { Tokuly::Client.new(base_url: "ftp://example.com") }
    assert_raises(ArgumentError) do
      Tokuly::Client.new(base_url: "http://127.0.0.1:1", access_token: "x", token_provider: -> { "y" })
    end
    assert_raises(ArgumentError) { Tokuly::Client.new(base_url: "http://127.0.0.1:1", timeout: 0) }
    assert_raises(ArgumentError) do
      Tokuly::Client.new(base_url: "http://127.0.0.1:1", headers: "x-tokuly-client")
    end

    tokuly = Tokuly::Client.new(base_url: "http://127.0.0.1:1")
    assert_raises(ArgumentError) { tokuly.call("../evil", "Method") }
    assert_raises(ArgumentError) { tokuly.call("tokuly.identity.v1.AuthService", "../Method") }
    assert_raises(ArgumentError) { tokuly.call("AuthService", "Method") }
  end


  def test_generated_wrapper_covers_the_full_rpc_surface
    start_server do |_request|
      json_response({ "available" => true, "normalized" => "alice", "reason" => "" })
    end

    result = client.tokuly.identity.v1.auth_service.check_handle({ "handle" => "Alice" })

    assert_equal true, result["available"]
    assert_equal "/tokuly.identity.v1.AuthService/CheckHandle", @server.requests.fetch(0).path
    assert_equal({ "handle" => "Alice" }, JSON.parse(@server.requests.fetch(0).body))

    method_count = 0
    Tokuly::GENERATED_SERVICE_SPECS.each do |domain_name, service_attr, _service_name, methods|
      service = client.tokuly.public_send(domain_name).v1.public_send(service_attr)
      methods.each do |ruby_name, _method_name, _kind|
        method_count += 1
        assert_respond_to service, ruby_name
      end
    end
    assert_equal 1154, method_count
  end

  def test_server_streaming_wrapper_decodes_connect_json_frames
    frame = lambda do |value, finish = false|
      payload = JSON.generate(value)
      [(finish ? 2 : 0)].pack("C") + [payload.bytesize].pack("N") + payload
    end
    body = frame.call({ "n" => 1 }) + frame.call({ "n" => 2 }) + frame.call({}, true)
    start_server do |_request|
      [200, { "content-type" => "application/connect+json" }, body]
    end

    frames = client(access_token: "stream-token")
      .tokuly.geo.v1.location_service.watch_friend_locations({}).to_a

    assert_equal [{ "n" => 1 }, { "n" => 2 }], frames
    request = @server.requests.fetch(0)
    assert_equal "/tokuly.geo.v1.LocationService/WatchFriendLocations", request.path
    assert_equal "application/connect+json", request.headers["content-type"]
    assert_equal "Bearer stream-token", request.headers["authorization"]
    assert_equal "{}", request.body.byteslice(5..-1)
  end

  def test_wraps_transport_failures
    server = MockServer.new { |_request| [200, {}, "{}"] }
    url = server.url
    server.stop

    error = assert_raises(Tokuly::TransportError) do
      Tokuly::Client.new(base_url: url, timeout: 1).auth.get_auth_capabilities
    end

    assert_match(/Tokuly request failed/, error.message)
    refute_nil error.cause
  end
end
