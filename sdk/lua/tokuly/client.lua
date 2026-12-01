-- Tokuly API client: Connect RPC unary JSON over HTTP POST.
--
-- This MVP supports unary calls only. It deliberately does not generate Lua
-- types from the protobuf schemas: a request is a plain Lua table whose keys
-- are exactly the protoJSON lowerCamelCase field names.

local json = require("tokuly.json")
local APIError = require("tokuly.error")
local default_http = require("tokuly.http")

local Client = {}
Client.__index = Client

local VERSION = "0.1.0"

local function set_header(headers, name, value)
  local lower = name:lower()
  local existing = {}
  for key in pairs(headers) do
    if type(key) == "string" and key:lower() == lower then
      existing[#existing + 1] = key
    end
  end
  for _, key in ipairs(existing) do
    headers[key] = nil
  end
  if value ~= nil then
    headers[lower] = value
  end
end

local function get_header(headers, name)
  if not headers then
    return nil
  end
  local lower = name:lower()
  for key, value in pairs(headers) do
    if type(key) == "string" and key:lower() == lower then
      if type(value) == "table" then
        return value[1]
      end
      return value
    end
  end
  return nil
end

local function trim_slashes(value)
  return (value:gsub("^/+", ""):gsub("/+$", ""))
end

local function build_path(base_url, service, method)
  if type(service) ~= "string" or not service:match("^[%a_][%w_%.]*$") or service:find("..", 1, true) then
    return nil, "invalid service name; expected a fully-qualified proto service such as tokuly.identity.v1.AuthService"
  end
  if type(method) ~= "string" or not method:match("^[%a_][%w_]*$") then
    return nil, "invalid method name; expected a proto method name such as GetAuthCapabilities"
  end
  return base_url .. "/" .. service .. "/" .. method
end

local function normalize_transport(transport)
  if transport == nil then
    return function(request)
      return default_http.request(request)
    end
  end
  if type(transport) == "function" then
    return transport
  end
  if type(transport) == "table" and type(transport.request) == "function" then
    return function(request)
      return transport.request(request)
    end
  end
  error("transport must be a function or a table with a request function")
end

--- Creates a client.
-- @param options table
--   base_url / baseUrl: API origin, optionally with a path prefix (required)
--   access_token: bearer token, or nil
--   token_provider: function(client) -> token; takes precedence when set
--   timeout: seconds passed to the HTTP transport (default 30)
--   client: value for x-tokuly-client (default "lua")
--   headers: extra request headers
--   transport: function(request) -> response, error (for tests/custom HTTP)
function Client.new(options)
  options = options or {}
  local base_url = options.base_url or options.baseUrl
  if type(base_url) ~= "string" or base_url == "" then
    error("base_url is required")
  end
  if not base_url:match("^https?://") then
    error("base_url must start with http:// or https://")
  end
  if base_url:find("?", 1, true) or base_url:find("#", 1, true) then
    error("base_url must not contain a query or fragment")
  end

  if options.access_token ~= nil and type(options.access_token) ~= "string" then
    error("access_token must be a string or nil")
  end
  if options.timeout ~= nil and (type(options.timeout) ~= "number" or options.timeout <= 0) then
    error("timeout must be a positive number of seconds")
  end
  if options.client ~= nil and type(options.client) ~= "string" then
    error("client must be a string or nil")
  end
  if options.headers ~= nil and type(options.headers) ~= "table" then
    error("headers must be a table or nil")
  end
  if options.token_provider ~= nil
    and type(options.token_provider) ~= "function"
    and type(options.token_provider) ~= "table"
  then
    error("token_provider must be a function, a table, or nil")
  end

  local self = setmetatable({}, Client)
  self.base_url = base_url:gsub("/+$", "")
  self.access_token = options.access_token
  self.token_provider = options.token_provider
  self.timeout = options.timeout or 30
  self.client = options.client or "lua"
  self.headers = {}
  for key, value in pairs(options.headers or {}) do
    self.headers[key] = value
  end
  self.transport = normalize_transport(options.transport)
  return self
end

--- Replaces the bearer token. Pass nil to send no Authorization header.
function Client:set_access_token(token)
  if token ~= nil and type(token) ~= "string" then
    error("access_token must be a string or nil")
  end
  self.access_token = token
end

--- Replaces the token provider. Pass nil to use access_token directly.
function Client:set_token_provider(provider)
  if provider ~= nil and type(provider) ~= "function" and type(provider) ~= "table" then
    error("token_provider must be a function, a table, or nil")
  end
  self.token_provider = provider
end

local function resolve_token(self)
  local token = self.access_token
  local provider = self.token_provider
  if provider == nil then
    return token
  end

  local function_value
  local provider_self
  if type(provider) == "function" then
    function_value = provider
    provider_self = self
  elseif type(provider) == "table" then
    function_value = provider.get_access_token or provider.getAccessToken
    provider_self = provider
  end
  if type(function_value) ~= "function" then
    return nil, "token_provider must provide get_access_token"
  end

  local ok, value = pcall(function_value, provider_self)
  if not ok then
    return nil, "token provider failed: " .. tostring(value)
  end
  if value ~= nil and type(value) ~= "string" then
    return nil, "token provider returned a " .. type(value) .. ", expected a string or nil"
  end
  return value
end

--- Calls a unary RPC.
-- @param service string Fully-qualified service, e.g. tokuly.identity.v1.AuthService
-- @param method string Method name, e.g. GetAuthCapabilities
-- @param request any JSON-like value; nil and {} both send "{}"
-- @param options table Optional per-call headers and timeout
-- @return table|nil response, table|nil APIError
function Client:call(service, method, request, options)
  options = options or {}
  local path, path_error = build_path(self.base_url, service, method)
  if not path then
    return nil, APIError.new({ code = "invalid_argument", message = path_error, path = path })
  end

  if request == nil then
    request = {}
  end
  local ok, body = pcall(json.encode, request)
  if not ok then
    return nil, APIError.new({
      code = "invalid_argument",
      message = "cannot encode request: " .. tostring(body),
      path = path,
    })
  end

  local headers = {}
  for key, value in pairs(self.headers) do
    headers[key] = value
  end
  for key, value in pairs(options.headers or {}) do
    headers[key] = value
  end

  set_header(headers, "content-type", "application/json")
  set_header(headers, "accept", "application/json")
  set_header(headers, "connect-protocol-version", "1")
  set_header(headers, "user-agent", "tokuly-lua/" .. VERSION)
  if self.client then
    set_header(headers, "x-tokuly-client", self.client)
  end

  local token, token_error = resolve_token(self)
  if token_error then
    return nil, APIError.new({
      code = "internal",
      message = token_error,
      path = path,
    })
  end
  if token and token ~= "" then
    set_header(headers, "authorization", "Bearer " .. token)
  end

  local transport_request = {
    url = path,
    method = "POST",
    headers = headers,
    body = body,
    timeout = options.timeout or self.timeout,
  }

  local transport_ok, response, transport_error = pcall(self.transport, transport_request)
  if not transport_ok then
    return nil, APIError.new({
      code = "internal",
      message = "transport failed: " .. tostring(response),
      path = path,
      transport = true,
    })
  end
  if not response then
    return nil, APIError.new({
      code = "unavailable",
      message = tostring(transport_error or "HTTP request failed"),
      path = path,
      transport = true,
    })
  end
  if type(response) ~= "table" then
    return nil, APIError.new({
      code = "internal",
      message = "transport returned a " .. type(response) .. ", expected a table",
      path = path,
      transport = true,
    })
  end

  local status = tonumber(response.status) or response.status
  if type(status) ~= "number" then
    return nil, APIError.new({
      code = "internal",
      message = "transport returned no HTTP status",
      path = path,
      transport = true,
    })
  end

  local response_headers = response.headers or {}
  local response_body = response.body or ""

  if status >= 200 and status < 300 then
    if response_body == "" then
      return {}, nil
    end
    local decode_ok, decoded = pcall(json.decode, response_body)
    if not decode_ok then
      return nil, APIError.new({
        status = status,
        code = "internal",
        message = "invalid JSON response: " .. tostring(decoded),
        headers = response_headers,
        body = response_body,
        path = path,
      })
    end
    return decoded, nil
  end

  local connect_error = nil
  if response_body ~= "" then
    local decode_ok, decoded = pcall(json.decode, response_body)
    if decode_ok and type(decoded) == "table" and decoded ~= json.null then
      connect_error = decoded
    end
  end

  local code = connect_error and connect_error.code or nil
  local message = connect_error and connect_error.message or nil
  if not message or message == "" then
    message = "HTTP " .. tostring(status)
  end

  return nil, APIError.new({
    status = status,
    code = code,
    message = message,
    details = connect_error and connect_error.details or nil,
    tokuly_error = get_header(response_headers, "x-tokuly-error"),
    retry_after = get_header(response_headers, "retry-after"),
    headers = response_headers,
    body = response_body,
    path = path,
    status_line = response.status_line,
  })
end

--- AuthService/GetAuthCapabilities.
-- Returns the typed subset { passkeys_available = boolean }.
function Client:get_auth_capabilities()
  local response, err = self:call(
    "tokuly.identity.v1.AuthService",
    "GetAuthCapabilities",
    {}
  )
  if not response then
    return nil, err
  end
  local capabilities = response.capabilities or {}
  return {
    passkeys_available = capabilities.passkeysAvailable == true,
  }, nil
end

--- AuthService/CheckHandle.
-- Returns { available = boolean, normalized = string|nil, reason = string|nil }.
function Client:check_handle(handle)
  if type(handle) ~= "string" then
    return nil, APIError.new({
      code = "invalid_argument",
      message = "handle must be a string",
    })
  end
  local response, err = self:call(
    "tokuly.identity.v1.AuthService",
    "CheckHandle",
    { handle = handle }
  )
  if not response then
    return nil, err
  end
  return {
    available = response.available == true,
    normalized = response.normalized,
    reason = response.reason,
  }, nil
end

return Client
