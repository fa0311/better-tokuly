#!/usr/bin/env fish

set -g script_dir (status dirname)
set -g root_dir (realpath "$script_dir/..")
source "$root_dir/lib/tokuly.fish"

set -g __test_pass 0
set -g __test_fail 0
set -g __tmpdir (mktemp -d)
set -g __port_file "$__tmpdir/port"
set -g __log_file "$__tmpdir/log.jsonl"
set -g __resp_file "$__tmpdir/resp.json"
set -g __server_pid ""

function __cleanup
    if test -n "$__server_pid"
        kill $__server_pid >/dev/null 2>&1
    end
    rm -rf "$__tmpdir"
end

function __fail --argument-names name msg
    echo "FAIL: $name - $msg" >&2
    set -g __test_fail (math $__test_fail + 1)
end

function __pass --argument-names name
    echo "ok: $name"
    set -g __test_pass (math $__test_pass + 1)
end

function __assert_eq --argument-names name actual expected
    if test "$actual" = "$expected"
        return 0
    else
        __fail "$name" "expected [$expected], got [$actual]"
        return 1
    end
end

function __assert_contains --argument-names name haystack needle
    if string match -q -- "*$needle*" "$haystack"
        return 0
    else
        __fail "$name" "expected to contain [$needle], got [$haystack]"
        return 1
    end
end

function __start_server
    : > "$__log_file"
    printf '%s' '{"status":200,"headers":{"Content-Type":"application/json"},"body":{}}' > "$__resp_file"
    python3 "$script_dir/mock_server.py" "$__port_file" "$__log_file" "$__resp_file" >/dev/null 2>&1 &
    set -g __server_pid $last_pid
    # wait for port file
    for i in (seq 1 100)
        if test -s "$__port_file"
            break
        end
        sleep 0.05
    end
    if not test -s "$__port_file"
        echo "mock server did not start" >&2
        exit 1
    end
    set -g __base_url "http://127.0.0.1:"(cat "$__port_file")
end

function __set_response --argument-names json
    printf '%s' "$json" > "$__resp_file"
end

function __clear_log
    : > "$__log_file"
end

function __last_request
    python3 -c 'import json,sys
path=sys.argv[1]
lines=open(path,encoding="utf-8").read().splitlines()
print(lines[-1] if lines else "")' "$__log_file"
end

function __request_count
    python3 -c 'import sys
path=sys.argv[1]
lines=open(path,encoding="utf-8").read().splitlines()
print(len(lines))' "$__log_file"
end

__start_server

# Test 1: low-level call sends Connect unary JSON request
function test_call_request
    set -l name "call sends Connect unary JSON request"
    __clear_log
    __set_response '{"status":200,"headers":{"Content-Type":"application/json"},"body":{"capabilities":{"passkeysAvailable":true}}}'
    set -l out (tokuly_call "tokuly.identity.v1.AuthService" "GetAuthCapabilities" '{}' --base-url $__base_url --access-token "test-token" --client-platform "web" 2>"$__tmpdir/err")
    set -l st $status
    if test $st -ne 0
        __fail "$name" "expected status 0, got $st, stderr: "(cat "$__tmpdir/err")
        return
    end
    set -l req (__last_request)
    set -l check (python3 -c 'import json,sys
req=json.loads(sys.argv[1])
out=sys.argv[2]
ok=True
errs=[]
if req["path"] != "/tokuly.identity.v1.AuthService/GetAuthCapabilities": errs.append("path="+req["path"])
h=req["headers"]
if h.get("content-type") != "application/json": errs.append("content-type="+str(h.get("content-type")))
if h.get("connect-protocol-version") != "1": errs.append("cpv="+str(h.get("connect-protocol-version")))
if h.get("authorization") != "Bearer test-token": errs.append("auth="+str(h.get("authorization")))
if h.get("x-tokuly-client") != "web": errs.append("client="+str(h.get("x-tokuly-client")))
if req.get("body") != {}: errs.append("body="+str(req.get("body")))
try:
    o=json.loads(out)
except Exception:
    o=None
if o != {"capabilities":{"passkeysAvailable":True}}: errs.append("out="+out)
print("OK" if not errs else "ERR:"+";".join(errs))' "$req" "$out")
    if test "$check" = "OK"
        __pass "$name"
    else
        __fail "$name" "$check"
    end
end

# Test 2: request alias and token provider
function test_request_alias_token_provider
    set -l name "request alias and token provider work"
    __clear_log
    __set_response '{"status":200,"headers":{"Content-Type":"application/json"},"body":{"ok":true,"echo":"hello"}}'

    function __test_token_provider
        printf 'dynamic-token'
    end

    set -l out (tokuly_request "tokuly.example.v1.EchoService" "Echo" '{"message":"hello"}' --base-url $__base_url --access-token-provider __test_token_provider 2>"$__tmpdir/err")
    set -l st $status
    functions -e __test_token_provider
    if test $st -ne 0
        __fail "$name" "expected status 0, got $st, stderr: "(cat "$__tmpdir/err")
        return
    end
    set -l req (__last_request)
    set -l check (python3 -c 'import json,sys
req=json.loads(sys.argv[1])
out=json.loads(sys.argv[2])
errs=[]
if req["headers"].get("authorization") != "Bearer dynamic-token": errs.append("auth="+str(req["headers"].get("authorization")))
if req.get("body") != {"message":"hello"}: errs.append("body="+str(req.get("body")))
if out != {"ok":True,"echo":"hello"}: errs.append("out="+str(out))
print("OK" if not errs else "ERR:"+";".join(errs))' "$req" "$out")
    if test "$check" = "OK"
        __pass "$name"
    else
        __fail "$name" "$check"
    end
end

# Test 3: convenience getAuthCapabilities
function test_auth_get_auth_capabilities
    set -l name "auth.getAuthCapabilities convenience method"
    __clear_log
    __set_response '{"status":200,"headers":{"Content-Type":"application/json"},"body":{"capabilities":{"passkeysAvailable":false}}}'
    set -l out (tokuly_auth_get_auth_capabilities --base-url $__base_url 2>"$__tmpdir/err")
    set -l st $status
    if test $st -ne 0
        __fail "$name" "expected status 0, got $st, stderr: "(cat "$__tmpdir/err")
        return
    end
    set -l req (__last_request)
    set -l check (python3 -c 'import json,sys
req=json.loads(sys.argv[1])
out=json.loads(sys.argv[2])
errs=[]
if req["path"] != "/tokuly.identity.v1.AuthService/GetAuthCapabilities": errs.append("path="+req["path"])
if req.get("body") != {}: errs.append("body="+str(req.get("body")))
if out != {"capabilities":{"passkeysAvailable":False}}: errs.append("out="+str(out))
print("OK" if not errs else "ERR:"+";".join(errs))' "$req" "$out")
    if test "$check" = "OK"
        __pass "$name"
    else
        __fail "$name" "$check"
    end
end

# Test 4: convenience checkHandle
function test_auth_check_handle
    set -l name "auth.checkHandle convenience method"
    __clear_log
    __set_response '{"status":200,"headers":{"Content-Type":"application/json"},"body":{"available":true,"normalized":"alice","reason":""}}'
    set -l out (tokuly_auth_check_handle --handle "alice" --base-url $__base_url 2>"$__tmpdir/err")
    set -l st $status
    if test $st -ne 0
        __fail "$name" "expected status 0, got $st, stderr: "(cat "$__tmpdir/err")
        return
    end
    set -l req (__last_request)
    set -l check (python3 -c 'import json,sys
req=json.loads(sys.argv[1])
out=json.loads(sys.argv[2])
errs=[]
if req["path"] != "/tokuly.identity.v1.AuthService/CheckHandle": errs.append("path="+req["path"])
if req.get("body") != {"handle":"alice"}: errs.append("body="+str(req.get("body")))
if out.get("available") != True: errs.append("out="+str(out))
print("OK" if not errs else "ERR:"+";".join(errs))' "$req" "$out")
    if test "$check" = "OK"
        __pass "$name"
    else
        __fail "$name" "$check"
    end
end

# Test 5: Connect error preservation with x-tokuly-error header
function test_connect_error_preservation
    set -l name "preserves Connect error and x-tokuly-error header"
    __clear_log
    __set_response '{"status":401,"headers":{"Content-Type":"application/json","x-tokuly-error":"AUTH_REQUIRED"},"body":{"code":"unauthenticated","message":"authentication required","details":[{"type":"type.googleapis.com/google.rpc.ErrorInfo","value":"CgVBVVRIAQ==","debug":{"reason":"AUTH_REQUIRED"}}]}}'
    set -l out (tokuly_call "tokuly.identity.v1.AccountService" "GetMe" '{}' --base-url $__base_url 2>"$__tmpdir/err")
    set -l st $status
    set -l err (cat "$__tmpdir/err")
    if test $st -eq 0
        __fail "$name" "expected non-zero status"
        return
    end
    set -l check (python3 -c 'import json,sys
err=json.loads(sys.argv[1])
errs=[]
if err.get("status") != 401: errs.append("status="+str(err.get("status")))
if err.get("code") != "unauthenticated": errs.append("code="+str(err.get("code")))
if err.get("message") != "authentication required": errs.append("message="+str(err.get("message")))
if err.get("tokulyError") != "AUTH_REQUIRED": errs.append("tokulyError="+str(err.get("tokulyError")))
details=err.get("details")
if not isinstance(details,list) or len(details)!=1: errs.append("details="+str(details))
else:
    d=details[0]
    if d.get("type") != "type.googleapis.com/google.rpc.ErrorInfo": errs.append("dtype="+str(d.get("type")))
    if d.get("value") != "CgVBVVRIAQ==": errs.append("dvalue="+str(d.get("value")))
    if d.get("debug") != {"reason":"AUTH_REQUIRED"}: errs.append("ddebug="+str(d.get("debug")))
print("OK" if not errs else "ERR:"+";".join(errs))' "$err")
    if test "$check" = "OK"
        __pass "$name"
    else
        __fail "$name" "$check"
    end
end

# Test 6: non-JSON HTTP error preservation
function test_http_error_preservation
    set -l name "preserves HTTP error when body is not Connect JSON"
    __clear_log
    __set_response '{"status":503,"headers":{"Content-Type":"text/plain","x-tokuly-error":"UPSTREAM_UNAVAILABLE"},"raw_body":"service unavailable"}'
    set -l out (tokuly_call "tokuly.identity.v1.AuthService" "GetAuthCapabilities" '{}' --base-url $__base_url 2>"$__tmpdir/err")
    set -l st $status
    set -l err (cat "$__tmpdir/err")
    if test $st -eq 0
        __fail "$name" "expected non-zero status"
        return
    end
    set -l check (python3 -c 'import json,sys
err=json.loads(sys.argv[1])
errs=[]
if err.get("status") != 503: errs.append("status="+str(err.get("status")))
if err.get("tokulyError") != "UPSTREAM_UNAVAILABLE": errs.append("tokulyError="+str(err.get("tokulyError")))
if err.get("message") != "service unavailable": errs.append("message="+str(err.get("message")))
if err.get("raw") != "service unavailable": errs.append("raw="+str(err.get("raw")))
print("OK" if not errs else "ERR:"+";".join(errs))' "$err")
    if test "$check" = "OK"
        __pass "$name"
    else
        __fail "$name" "$check"
    end
end

test_call_request
test_request_alias_token_provider
test_auth_get_auth_capabilities
test_auth_check_handle
test_connect_error_preservation
test_http_error_preservation

__cleanup

echo ""
echo "passed: $__test_pass, failed: $__test_fail"
if test $__test_fail -ne 0
    exit 1
end
