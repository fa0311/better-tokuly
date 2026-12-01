-- A tiny test runner so the SDK has no test-framework dependency.
--
-- Run from the repository root:
--   lua sdk/lua/tests/run.lua
--   texlua sdk/lua/tests/run.lua   (if a full Lua is not installed)

local runner = {
  tests = {},
}

function runner.test(name, fn)
  runner.tests[#runner.tests + 1] = { name = name, fn = fn }
end

local function describe(value)
  if type(value) == "string" then
    return string.format("%q", value)
  end
  return tostring(value)
end

function runner.assert_equal(actual, expected, context)
  if actual ~= expected then
    error(
      string.format(
        "%s: expected %s, got %s",
        context or "assert_equal",
        describe(expected),
        describe(actual)
      ),
      2
    )
  end
end

function runner.assert_truthy(value, context)
  if not value then
    error((context or "assert_truthy") .. ": expected a truthy value", 2)
  end
end

function runner.assert_nil(value, context)
  if value ~= nil then
    error((context or "assert_nil") .. ": expected nil, got " .. describe(value), 2)
  end
end

function runner.assert_contains(haystack, needle, context)
  if type(haystack) ~= "string" or not haystack:find(needle, 1, true) then
    error(
      string.format("%s: expected %s to contain %s", context or "assert_contains", describe(haystack), describe(needle)),
      2
    )
  end
end

function runner.run()
  local failures = 0
  for _, item in ipairs(runner.tests) do
    local ok, err = pcall(item.fn)
    if ok then
      io.write("ok - ", item.name, "\n")
    else
      failures = failures + 1
      io.write("not ok - ", item.name, "\n")
      io.write("  ", tostring(err):gsub("\n", "\n  "), "\n")
    end
  end
  io.write(string.format("\n%d passed, %d failed, %d total\n", #runner.tests - failures, failures, #runner.tests))
  return failures == 0
end

return runner
