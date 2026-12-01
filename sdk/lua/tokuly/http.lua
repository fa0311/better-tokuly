-- Default HTTP transport: LuaSocket (and LuaSec for https).
--
-- Lua has no HTTP client in its standard library, so this module loads
-- LuaSocket only when a request is actually made. Tests inject their own
-- transport and never need LuaSocket.
--
-- The transport contract is deliberately tiny:
--   request({ url=, method=, headers=, body=, timeout= })
--     -> { status=, headers=, body=, status_line= }
--     -> nil, error_message

local http = {}

local function load_module(name, hint)
  local ok, module = pcall(require, name)
  if not ok then
    return nil, string.format("cannot load %s (%s): %s", name, hint, tostring(module))
  end
  return module
end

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
  headers[lower] = value
end

--- Performs one HTTP request.
function http.request(request)
  if type(request) ~= "table" or type(request.url) ~= "string" then
    return nil, "http.request needs a url"
  end
  local scheme = request.url:match("^(%a+)://")
  scheme = scheme and scheme:lower() or nil
  if scheme ~= "http" and scheme ~= "https" then
    return nil, "unsupported URL scheme: " .. tostring(scheme)
  end

  local module_name = scheme == "https" and "ssl.https" or "socket.http"
  local hint = scheme == "https" and "install luasec" or "install luasocket"
  local client, load_error = load_module(module_name, hint)
  if not client then
    return nil, load_error
  end
  local ltn12, ltn12_error = load_module("ltn12", "it ships with luasocket")
  if not ltn12 then
    return nil, ltn12_error
  end

  local headers = {}
  for key, value in pairs(request.headers or {}) do
    headers[key] = value
  end
  local body = request.body or ""
  set_header(headers, "content-length", tostring(#body))

  local chunks = {}
  local previous_timeout = client.TIMEOUT
  if request.timeout then
    client.TIMEOUT = request.timeout
  end

  local ok, code, response_headers, status_line = pcall(client.request, {
    url = request.url,
    method = request.method or "POST",
    headers = headers,
    source = ltn12.source.string(body),
    sink = ltn12.sink.table(chunks),
    -- Never forward an Authorization header to another host on a redirect.
    redirect = false,
  })

  client.TIMEOUT = previous_timeout

  if not ok then
    return nil, tostring(code)
  end
  if not code then
    -- LuaSocket returns nil, error message on a transport failure.
    return nil, tostring(response_headers or status_line or "HTTP request failed")
  end

  return {
    status = tonumber(code) or code,
    headers = response_headers or {},
    body = table.concat(chunks),
    status_line = status_line,
  }
end

return http
