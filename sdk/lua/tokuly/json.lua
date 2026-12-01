-- A small, dependency-free JSON encoder/decoder.
--
-- The SDK needs JSON only for protoJSON request/response bodies, so this
-- module stays deliberately small. It is not a general-purpose cjson
-- replacement: it has no pretty printer and no custom number hook.
--
-- protoJSON notes:
--   * Field names stay exactly as given (lowerCamelCase); no conversion is
--     done here or by the client.
--   * `null` decodes to `json.null` (a sentinel), never to `nil`, so object
--     keys with an explicit null are not lost.
--   * Empty Lua tables encode as `{}`. Wrap a list in `json.array{...}` when
--     an empty `[]` is required.

local json = {}

local array_mt = {}
local null = setmetatable({}, {
  __tostring = function()
    return "null"
  end,
})

json.null = null

--- Marks a table as a JSON array (needed for an empty array).
function json.array(items)
  if items == nil then
    items = {}
  end
  assert(type(items) == "table", "json.array expects a table")
  return setmetatable(items, array_mt)
end

--- Returns true for the JSON null sentinel.
function json.is_null(value)
  return value == null
end

local escapes = {
  ['"'] = '\\"',
  ["\\"] = "\\\\",
  ["\b"] = "\\b",
  ["\f"] = "\\f",
  ["\n"] = "\\n",
  ["\r"] = "\\r",
  ["\t"] = "\\t",
}

local function escape_char(char)
  return escapes[char] or string.format("\\u%04x", string.byte(char))
end

local function encode_string(value)
  return '"' .. value:gsub('[%c\\"]', escape_char) .. '"'
end

local function encode_number(value)
  if value ~= value or value == math.huge or value == -math.huge then
    error("cannot encode a non-finite number", 0)
  end
  if value == 0 then
    return "0"
  end
  if math.type and math.type(value) == "integer" then
    return string.format("%d", value)
  end
  if value == math.floor(value) and math.abs(value) <= 2 ^ 53 then
    return string.format("%d", value)
  end
  -- JSON accepts the exponent form that %g produces. Replace a comma in case
  -- the host C library is running under a locale that uses one.
  return (string.format("%.17g", value):gsub(",", "."))
end

local function is_sequence(value)
  if getmetatable(value) == array_mt then
    local count = 0
    for _ in pairs(value) do
      count = count + 1
    end
    if count ~= #value then
      error("json.array table must be a sequence", 0)
    end
    return true
  end

  local count, max, only_integer_keys = 0, 0, true
  for key in pairs(value) do
    count = count + 1
    if type(key) == "number" and key >= 1 and key % 1 == 0 then
      if key > max then
        max = key
      end
    else
      only_integer_keys = false
    end
  end
  if count == 0 or not only_integer_keys then
    return false
  end
  if max ~= count then
    error("cannot encode a table mixing array and object keys", 0)
  end
  return true
end

local function encode_value(value, seen)
  if value == null then
    return "null"
  end
  local kind = type(value)
  if kind == "nil" then
    error("cannot encode nil; use json.null for an explicit null", 0)
  elseif kind == "boolean" then
    return value and "true" or "false"
  elseif kind == "number" then
    return encode_number(value)
  elseif kind == "string" then
    return encode_string(value)
  elseif kind ~= "table" then
    error("cannot encode a " .. kind, 0)
  end

  if seen[value] then
    error("cannot encode a cyclic table", 0)
  end
  seen[value] = true

  local out
  if is_sequence(value) then
    local parts = {}
    for index = 1, #value do
      parts[#parts + 1] = encode_value(value[index], seen)
    end
    out = "[" .. table.concat(parts, ",") .. "]"
  else
    local keys = {}
    for key in pairs(value) do
      if type(key) ~= "string" then
        error("object keys must be strings", 0)
      end
      keys[#keys + 1] = key
    end
    table.sort(keys)
    local parts = {}
    for _, key in ipairs(keys) do
      parts[#parts + 1] = encode_string(key) .. ":" .. encode_value(value[key], seen)
    end
    out = "{" .. table.concat(parts, ",") .. "}"
  end

  seen[value] = nil
  return out
end

--- Encodes a Lua value as JSON.
function json.encode(value)
  return encode_value(value, {})
end

local function utf8_char(code)
  if code < 0x80 then
    return string.char(code)
  elseif code < 0x800 then
    return string.char(
      0xC0 + math.floor(code / 0x40),
      0x80 + code % 0x40
    )
  elseif code < 0x10000 then
    return string.char(
      0xE0 + math.floor(code / 0x1000),
      0x80 + math.floor(code / 0x40) % 0x40,
      0x80 + code % 0x40
    )
  end
  return string.char(
    0xF0 + math.floor(code / 0x40000),
    0x80 + math.floor(code / 0x1000) % 0x40,
    0x80 + math.floor(code / 0x40) % 0x40,
    0x80 + code % 0x40
  )
end

--- Decodes a JSON text into a Lua value.
function json.decode(text)
  assert(type(text) == "string", "json.decode expects a string")
  local pos, length = 1, #text

  local function fail(message)
    local line, column = 1, 1
    for index = 1, pos - 1 do
      if text:sub(index, index) == "\n" then
        line = line + 1
        column = 1
      else
        column = column + 1
      end
    end
    error(string.format("JSON decode error at line %d column %d: %s", line, column, message), 0)
  end

  local function skip_whitespace()
    while pos <= length do
      local char = text:sub(pos, pos)
      if char == " " or char == "\t" or char == "\n" or char == "\r" then
        pos = pos + 1
      else
        break
      end
    end
  end

  local function expect_literal(word, value)
    if text:sub(pos, pos + #word - 1) ~= word then
      fail("expected " .. word)
    end
    pos = pos + #word
    return value
  end

  local function parse_string()
    pos = pos + 1 -- opening quote
    local buffer = {}
    while true do
      if pos > length then
        fail("unterminated string")
      end
      local char = text:sub(pos, pos)
      if char == '"' then
        pos = pos + 1
        return table.concat(buffer)
      elseif char == "\\" then
        pos = pos + 1
        if pos > length then
          fail("unterminated escape")
        end
        local escape = text:sub(pos, pos)
        if escape == '"' or escape == "\\" or escape == "/" then
          buffer[#buffer + 1] = escape
          pos = pos + 1
        elseif escape == "b" then
          buffer[#buffer + 1] = "\b"
          pos = pos + 1
        elseif escape == "f" then
          buffer[#buffer + 1] = "\f"
          pos = pos + 1
        elseif escape == "n" then
          buffer[#buffer + 1] = "\n"
          pos = pos + 1
        elseif escape == "r" then
          buffer[#buffer + 1] = "\r"
          pos = pos + 1
        elseif escape == "t" then
          buffer[#buffer + 1] = "\t"
          pos = pos + 1
        elseif escape == "u" then
          pos = pos + 1
          local hex = text:sub(pos, pos + 3)
          if #hex < 4 or not hex:match("^%x%x%x%x$") then
            fail("invalid \\u escape")
          end
          local code = tonumber(hex, 16)
          pos = pos + 4
          if code >= 0xD800 and code <= 0xDBFF then
            if text:sub(pos, pos + 1) ~= "\\u" then
              fail("unpaired high surrogate")
            end
            local low_hex = text:sub(pos + 2, pos + 5)
            if #low_hex < 4 or not low_hex:match("^%x%x%x%x$") then
              fail("invalid low surrogate")
            end
            local low = tonumber(low_hex, 16)
            if low < 0xDC00 or low > 0xDFFF then
              fail("unpaired high surrogate")
            end
            pos = pos + 6
            code = 0x10000 + (code - 0xD800) * 0x400 + (low - 0xDC00)
          elseif code >= 0xDC00 and code <= 0xDFFF then
            fail("unpaired low surrogate")
          end
          buffer[#buffer + 1] = utf8_char(code)
        else
          fail("invalid escape \\" .. escape)
        end
      else
        if text:byte(pos) < 0x20 then
          fail("unescaped control character")
        end
        buffer[#buffer + 1] = char
        pos = pos + 1
      end
    end
  end

  local function parse_number()
    local start = pos
    if text:sub(pos, pos) == "-" then
      pos = pos + 1
    end
    local char = text:sub(pos, pos)
    if char == "0" then
      pos = pos + 1
    elseif char:match("[1-9]") then
      repeat
        pos = pos + 1
        char = text:sub(pos, pos)
      until not char:match("%d")
    else
      fail("invalid number")
    end
    if text:sub(pos, pos) == "." then
      pos = pos + 1
      if not text:sub(pos, pos):match("%d") then
        fail("invalid fraction")
      end
      while text:sub(pos, pos):match("%d") do
        pos = pos + 1
      end
    end
    char = text:sub(pos, pos)
    if char == "e" or char == "E" then
      pos = pos + 1
      char = text:sub(pos, pos)
      if char == "+" or char == "-" then
        pos = pos + 1
      end
      if not text:sub(pos, pos):match("%d") then
        fail("invalid exponent")
      end
      while text:sub(pos, pos):match("%d") do
        pos = pos + 1
      end
    end
    local value = tonumber(text:sub(start, pos - 1))
    if not value then
      fail("invalid number")
    end
    return value
  end

  local parse_value

  local function parse_object()
    pos = pos + 1 -- opening brace
    local object = {}
    skip_whitespace()
    if text:sub(pos, pos) == "}" then
      pos = pos + 1
      return object
    end
    while true do
      skip_whitespace()
      if text:sub(pos, pos) ~= '"' then
        fail("expected a string object key")
      end
      local key = parse_string()
      skip_whitespace()
      if text:sub(pos, pos) ~= ":" then
        fail("expected ':' after object key")
      end
      pos = pos + 1
      object[key] = parse_value()
      skip_whitespace()
      local char = text:sub(pos, pos)
      if char == "," then
        pos = pos + 1
      elseif char == "}" then
        pos = pos + 1
        return object
      else
        fail("expected ',' or '}' in object")
      end
    end
  end

  local function parse_array()
    pos = pos + 1 -- opening bracket
    local array = {}
    skip_whitespace()
    if text:sub(pos, pos) == "]" then
      pos = pos + 1
      return array
    end
    while true do
      array[#array + 1] = parse_value()
      skip_whitespace()
      local char = text:sub(pos, pos)
      if char == "," then
        pos = pos + 1
      elseif char == "]" then
        pos = pos + 1
        return array
      else
        fail("expected ',' or ']' in array")
      end
    end
  end

  parse_value = function()
    skip_whitespace()
    if pos > length then
      fail("unexpected end of input")
    end
    local char = text:sub(pos, pos)
    if char == "{" then
      return parse_object()
    elseif char == "[" then
      return parse_array()
    elseif char == '"' then
      return parse_string()
    elseif char == "t" then
      return expect_literal("true", true)
    elseif char == "f" then
      return expect_literal("false", false)
    elseif char == "n" then
      return expect_literal("null", null)
    elseif char == "-" or char:match("%d") then
      return parse_number()
    end
    fail("unexpected character " .. string.format("%q", char))
  end

  local value = parse_value()
  skip_whitespace()
  if pos <= length then
    fail("trailing characters")
  end
  return value
end

return json
