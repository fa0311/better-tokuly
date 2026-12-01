-- Tokuly SDK for Lua.
--
-- Usage:
--   local tokuly = require("tokuly")
--   local client = tokuly.new({ base_url = "http://localhost:8081" })
--   local capabilities, err = client:get_auth_capabilities()
--
-- Unary Connect JSON only. See README.md for scope and protoJSON notes.

local Client = require("tokuly.client")
local json = require("tokuly.json")
local APIError = require("tokuly.error")

local tokuly = {
  _VERSION = "0.1.0",
  Client = Client,
  APIError = APIError,
  json = json,
}

--- Creates a Tokuly client. Alias for tokuly.Client.new.
function tokuly.new(options)
  return Client.new(options)
end

return tokuly
