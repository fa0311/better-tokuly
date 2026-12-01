-- Machine-readable API errors.
--
-- A call returns `nil, err` on failure. `err` keeps what the server sent:
-- the HTTP status, the Connect error code/message/details, and the
-- `x-tokuly-error` reason header.

local APIError = {}
APIError.__index = APIError

local mt = {
  __index = APIError,
  __tostring = function(self)
    local parts = {}
    if self.status then
      parts[#parts + 1] = "HTTP " .. tostring(self.status)
    end
    if self.code then
      parts[#parts + 1] = tostring(self.code)
    end
    if self.tokuly_error then
      parts[#parts + 1] = tostring(self.tokuly_error)
    end
    local head = #parts > 0 and table.concat(parts, " ") or "Tokuly error"
    if self.message and self.message ~= "" then
      return head .. ": " .. self.message
    end
    return head
  end,
}

--- Creates an API error.
-- @param fields table May contain status, code, message, details, tokuly_error,
--   headers, body, path, transport.
-- @return table
function APIError.new(fields)
  fields = fields or {}
  return setmetatable(fields, mt)
end

--- Returns true when `value` is an API error made by this SDK.
function APIError.is(value)
  return type(value) == "table" and getmetatable(value) == mt
end

return APIError
