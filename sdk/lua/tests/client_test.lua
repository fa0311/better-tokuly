local runner = require("tests.runner")
local tokuly = require("tokuly")
local json = require("tokuly.json")

local test = runner.test
local assert_equal = runner.assert_equal
local assert_truthy = runner.assert_truthy
local assert_nil = runner.assert_nil
local assert_contains = runner.assert_contains

local function response(body, status, headers)
  return {
    status = status or 200,
    headers = headers or { ["content-type"] = "application/json" },
    body = body or "",
  }
end

local function mock(result)
  local calls = {}
  local transport = function(request)
    calls[#calls + 1] = request
    if type(result) == "function" then
      return result(request)
    end
    return result
  end
  return transport, calls
end

local function header(headers, name)
  for key, value in pairs(headers or {}) do
    if type(key) == "string" and key:lower() == name:lower() then
      return value
    end
  end
  return nil
end

test("GetAuthCapabilities sends a Connect unary JSON request", function()
  local transport, calls = mock(response('{"capabilities":{"passkeysAvailable":true}}'))
  local client = tokuly.new({
    base_url = "https://api.example.test/api/",
    access_token = "secret-token",
    client = "desktop",
    transport = transport,
  })

  local capabilities, err = client:get_auth_capabilities()
  assert_nil(err, "error")
  assert_equal(capabilities.passkeys_available, true)

  assert_equal(#calls, 1, "transport calls")
  local request = calls[1]
  assert_equal(
    request.url,
    "https://api.example.test/api/tokuly.identity.v1.AuthService/GetAuthCapabilities"
  )
  assert_equal(request.method, "POST")
  assert_equal(header(request.headers, "content-type"), "application/json")
  assert_equal(header(request.headers, "accept"), "application/json")
  assert_equal(header(request.headers, "connect-protocol-version"), "1")
  assert_equal(header(request.headers, "authorization"), "Bearer secret-token")
  assert_equal(header(request.headers, "x-tokuly-client"), "desktop")
  assert_equal(header(request.headers, "user-agent"), "tokuly-lua/0.1.0")
  assert_equal(request.body, "{}")
  assert_equal(request.timeout, 30)
end)

test("low-level call keeps protoJSON lowerCamelCase names", function()
  local transport, calls = mock(response(
    '{"accessToken":"access-1","me":{"user":{"displayName":"Alice"}}}'
  ))
  local client = tokuly.new({
    base_url = "http://localhost:8081",
    transport = transport,
  })

  local result, err = client:call("tokuly.identity.v1.AuthService", "SignIn", {
    identifier = "alice@example.test",
    password = "password123",
    client = {
      deviceName = "Pixel 10",
      appVersion = "1.0.0",
    },
    addAccount = false,
  })
  assert_nil(err, "error")
  assert_equal(result.accessToken, "access-1")
  assert_equal(result.me.user.displayName, "Alice")

  local body = calls[1].body
  assert_contains(body, '"deviceName":"Pixel 10"', "body")
  assert_contains(body, '"appVersion":"1.0.0"', "body")
  assert_equal(body:find("device_name", 1, true), nil, "snake_case must not be invented")
end)

test("token_provider supplies a fresh bearer token on every call", function()
  local transport, calls = mock(response("{}"))
  local seen_clients = {}
  local count = 0
  local client = tokuly.new({
    base_url = "http://localhost:8081",
    token_provider = function(owner)
      seen_clients[#seen_clients + 1] = owner
      count = count + 1
      return "token-" .. count
    end,
    transport = transport,
  })

  local first, first_err = client:call("tokuly.identity.v1.AuthService", "GetAuthCapabilities", {})
  local second, second_err = client:call("tokuly.identity.v1.AuthService", "GetAuthCapabilities", {})
  assert_nil(first_err, "first error")
  assert_nil(second_err, "second error")
  assert_equal(header(calls[1].headers, "authorization"), "Bearer token-1")
  assert_equal(header(calls[2].headers, "authorization"), "Bearer token-2")
  assert_equal(seen_clients[1], client)
end)

test("no token means no Authorization header", function()
  local transport, calls = mock(response("{}"))
  local client = tokuly.new({
    base_url = "http://localhost:8081",
    transport = transport,
  })

  local result, err = client:call("tokuly.identity.v1.AuthService", "GetAuthCapabilities", nil)
  assert_nil(err, "error")
  assert_truthy(result, "result")
  assert_nil(header(calls[1].headers, "authorization"))
  assert_equal(calls[1].body, "{}")
end)

test("API errors keep HTTP status, Connect fields, and x-tokuly-error", function()
  local transport = mock(response(
    '{"code":"already_exists","message":"handle taken","details":[{"type":"tokuly.common.v1.FieldViolation","value":"abc"}]}',
    409,
    {
      ["Content-Type"] = "application/json",
      ["X-Tokuly-Error"] = "HANDLE_TAKEN",
      ["Retry-After"] = "30",
    }
  ))
  local client = tokuly.new({
    base_url = "http://localhost:8081",
    transport = transport,
  })

  local result, err = client:call("tokuly.identity.v1.AuthService", "CheckHandle", {
    handle = "taken",
  })
  assert_nil(result)
  assert_truthy(tokuly.APIError.is(err), "APIError type")
  assert_equal(err.status, 409)
  assert_equal(err.code, "already_exists")
  assert_equal(err.message, "handle taken")
  assert_equal(err.details[1].type, "tokuly.common.v1.FieldViolation")
  assert_equal(err.details[1].value, "abc")
  assert_equal(err.tokuly_error, "HANDLE_TAKEN")
  assert_equal(err.retry_after, "30")
  assert_contains(err.body, '"code":"already_exists"', "raw body")
  assert_equal(err.path, "http://localhost:8081/tokuly.identity.v1.AuthService/CheckHandle")
end)

test("non-JSON error responses keep the HTTP status and raw body", function()
  local transport = mock(response("<html>bad gateway</html>", 502, {
    ["Content-Type"] = "text/html",
  }))
  local client = tokuly.new({
    base_url = "http://localhost:8081",
    transport = transport,
  })

  local result, err = client:call("tokuly.identity.v1.AuthService", "GetAuthCapabilities", {})
  assert_nil(result)
  assert_equal(err.status, 502)
  assert_nil(err.code)
  assert_equal(err.message, "HTTP 502")
  assert_equal(err.body, "<html>bad gateway</html>")
  assert_nil(err.tokuly_error)
  assert_equal(err.headers["Content-Type"], "text/html")
end)

test("transport failures become unavailable errors", function()
  local transport = function()
    return nil, "connection refused"
  end
  local client = tokuly.new({
    base_url = "http://localhost:8081",
    transport = transport,
  })

  local result, err = client:call("tokuly.identity.v1.AuthService", "GetAuthCapabilities", {})
  assert_nil(result)
  assert_truthy(tokuly.APIError.is(err), "APIError type")
  assert_equal(err.code, "unavailable")
  assert_equal(err.transport, true)
  assert_contains(err.message, "connection refused")
end)

test("invalid JSON in a successful response is reported", function()
  local transport = mock(response("this is not json", 200))
  local client = tokuly.new({
    base_url = "http://localhost:8081",
    transport = transport,
  })

  local result, err = client:call("tokuly.identity.v1.AuthService", "GetAuthCapabilities", {})
  assert_nil(result)
  assert_equal(err.status, 200)
  assert_equal(err.code, "internal")
  assert_contains(err.message, "invalid JSON response")
  assert_equal(err.body, "this is not json")
end)

test("an empty successful body decodes to an empty object", function()
  local transport = mock(response("", 200))
  local client = tokuly.new({
    base_url = "http://localhost:8081",
    transport = transport,
  })

  local result, err = client:call("tokuly.identity.v1.AuthService", "SignOut", {})
  assert_nil(err, "error")
  assert_equal(type(result), "table")
  assert_nil(next(result))
end)

test("timeout and per-call headers are passed to the transport", function()
  local transport, calls = mock(response("{}"))
  local client = tokuly.new({
    base_url = "http://localhost:8081",
    timeout = 5,
    transport = transport,
  })

  client:call("tokuly.identity.v1.AuthService", "GetAuthCapabilities", {}, {
    timeout = 7,
    headers = { ["x-test"] = "yes" },
  })
  assert_equal(calls[1].timeout, 7)
  assert_equal(header(calls[1].headers, "x-test"), "yes")

  client:call("tokuly.identity.v1.AuthService", "GetAuthCapabilities", {})
  assert_equal(calls[2].timeout, 5)
end)

test("CheckHandle convenience method returns a typed result", function()
  local transport, calls = mock(response(
    '{"available":true,"normalized":"alice","reason":""}'
  ))
  local client = tokuly.new({
    base_url = "http://localhost:8081",
    transport = transport,
  })

  local result, err = client:check_handle("Alice")
  assert_nil(err, "error")
  assert_equal(result.available, true)
  assert_equal(result.normalized, "alice")
  assert_equal(result.reason, "")
  assert_equal(calls[1].body, '{"handle":"Alice"}')

  local invalid, invalid_err = client:check_handle(nil)
  assert_nil(invalid)
  assert_equal(invalid_err.code, "invalid_argument")
  assert_equal(#calls, 1, "invalid input must not reach the transport")
end)

test("invalid service and method names are rejected before transport", function()
  local transport, calls = mock(response("{}"))
  local client = tokuly.new({
    base_url = "http://localhost:8081",
    transport = transport,
  })

  local result, err = client:call("../AdminService", "DoThing", {})
  assert_nil(result)
  assert_equal(err.code, "invalid_argument")
  assert_equal(#calls, 0)

  local second, second_err = client:call("tokuly.identity.v1.AuthService", "Get/Auth", {})
  assert_nil(second)
  assert_equal(second_err.code, "invalid_argument")
  assert_equal(#calls, 0)
end)

test("JSON encoder emits objects, arrays, null, and sorted keys", function()
  assert_equal(json.encode({}), "{}")
  assert_equal(json.encode(json.array({})), "[]")
  assert_equal(
    json.encode({
      b = 1,
      a = json.array({ "x", true, json.null }),
    }),
    '{"a":["x",true,null],"b":1}'
  )
  assert_equal(json.encode({ nested = { deviceName = "Pixel 10" } }), '{"nested":{"deviceName":"Pixel 10"}}')
end)

test("JSON decoder handles protoJSON values and unicode escapes", function()
  local value = json.decode(
    '{"capabilities":{"passkeysAvailable":true},"empty":null,"emoji":"\\ud83d\\ude00","text":"\\n\\t\\u0041"}'
  )
  assert_equal(value.capabilities.passkeysAvailable, true)
  assert_truthy(json.is_null(value.empty), "null sentinel")
  assert_equal(value.emoji, "\240\159\152\128")
  assert_equal(value.text, "\n\tA")

  local ok = pcall(json.decode, '{"a":1,}')
  assert_equal(ok, false, "trailing comma must be rejected")
  local bad_key = pcall(json.encode, { [1] = "x", name = "mixed" })
  assert_equal(bad_key, false, "mixed keys must be rejected")
end)
