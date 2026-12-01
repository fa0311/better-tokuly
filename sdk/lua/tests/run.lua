local script = arg and arg[0] or "sdk/lua/tests/run.lua"
local root = script:gsub("[/\\]tests[/\\]run%.lua$", "")
if root == script then
  root = "."
end
package.path = root .. "/?.lua;" .. root .. "/?/init.lua;" .. package.path

local runner = require("tests.runner")
require("tests.client_test")

local ok = runner.run()
os.exit(ok and 0 or 1)
