#!/usr/bin/env lua
-- Calls AuthService/GetAuthCapabilities and prints the result.
--
--   TOKULY_BASE_URL=http://localhost:8081 \
--   TOKULY_ACCESS_TOKEN=... \
--   lua sdk/lua/examples/get_auth_capabilities.lua

local script = arg and arg[0] or "sdk/lua/examples/get_auth_capabilities.lua"
local root = script:gsub("[/\\]examples[/\\][^/\\]+$", "")
if root == script then
  root = "."
end
package.path = root .. "/?.lua;" .. root .. "/?/init.lua;" .. package.path

local tokuly = require("tokuly")

local client = tokuly.new({
  base_url = os.getenv("TOKULY_BASE_URL") or "http://localhost:8081",
  access_token = os.getenv("TOKULY_ACCESS_TOKEN"),
  timeout = 10,
  client = "lua",
})

local capabilities, err = client:get_auth_capabilities()
if not capabilities then
  io.stderr:write(tostring(err), "\n")
  if err and err.tokuly_error then
    io.stderr:write("reason: ", err.tokuly_error, "\n")
  end
  os.exit(1)
end

print(string.format("passkeys_available=%s", tostring(capabilities.passkeys_available)))
