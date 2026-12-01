# Tokuly Fish SDK - minimal Connect RPC unary JSON client
# Requires: curl, python3

set -g __tokuly_dir (status dirname)

function __tokuly_resolve_token
    set -l token ""
    set -l provider ""
    set -l i 1
    # parse known args from caller context via globals/args passed in
    # args: --access-token X --access-token-provider X
    while test $i -le (count $argv)
        switch $argv[$i]
            case --access-token
                set i (math $i + 1)
                if test $i -le (count $argv)
                    set token $argv[$i]
                end
            case --access-token-provider
                set i (math $i + 1)
                if test $i -le (count $argv)
                    set provider $argv[$i]
                end
        end
        set i (math $i + 1)
    end

    if test -n "$token"
        printf '%s' "$token"
        return 0
    end
    if test -n "$provider"
        eval $provider
        return $status
    end
    if set -q TOKULY_ACCESS_TOKEN_PROVIDER; and test -n "$TOKULY_ACCESS_TOKEN_PROVIDER"
        eval $TOKULY_ACCESS_TOKEN_PROVIDER
        return $status
    end
    if set -q TOKULY_ACCESS_TOKEN; and test -n "$TOKULY_ACCESS_TOKEN"
        printf '%s' "$TOKULY_ACCESS_TOKEN"
        return 0
    end
    return 0
end

function __tokuly_json_escape
    # Escape a string for JSON using python3
    python3 -c 'import json,sys; print(json.dumps(sys.argv[1]))' $argv[1]
end

function tokuly_call --description 'Call Tokuly Connect RPC unary JSON endpoint'
    set -l service ""
    set -l method ""
    set -l body "{}"
    set -l base_url ""
    set -l access_token ""
    set -l access_token_provider ""
    set -l timeout ""
    set -l client_platform ""

    # positional: service method body
    set -l positional
    set -l i 1
    while test $i -le (count $argv)
        switch $argv[$i]
            case --base-url
                set i (math $i + 1)
                test $i -le (count $argv); and set base_url $argv[$i]
            case --access-token
                set i (math $i + 1)
                test $i -le (count $argv); and set access_token $argv[$i]
            case --access-token-provider
                set i (math $i + 1)
                test $i -le (count $argv); and set access_token_provider $argv[$i]
            case --timeout
                set i (math $i + 1)
                test $i -le (count $argv); and set timeout $argv[$i]
            case --client-platform
                set i (math $i + 1)
                test $i -le (count $argv); and set client_platform $argv[$i]
            case '--*'
                echo "tokuly_call: unknown option: $argv[$i]" >&2
                return 2
            case '*'
                set -a positional $argv[$i]
        end
        set i (math $i + 1)
    end

    if test (count $positional) -lt 2
        echo "Usage: tokuly_call SERVICE METHOD [JSON_BODY] [options]" >&2
        return 2
    end
    set service $positional[1]
    set method $positional[2]
    if test (count $positional) -ge 3
        set body $positional[3]
    end

    if test -z "$base_url"
        if set -q TOKULY_BASE_URL
            set base_url $TOKULY_BASE_URL
        end
    end
    if test -z "$timeout"
        if set -q TOKULY_TIMEOUT; and test -n "$TOKULY_TIMEOUT"
            set timeout $TOKULY_TIMEOUT
        end
    end
    if test -z "$client_platform"
        if set -q TOKULY_CLIENT_PLATFORM; and test -n "$TOKULY_CLIENT_PLATFORM"
            set client_platform $TOKULY_CLIENT_PLATFORM
        end
    end

    if test -z "$base_url"
        echo '{"status":0,"code":"invalid_argument","message":"base URL is required","details":[],"tokulyError":null,"raw":null}' >&2
        set -g TOKULY_LAST_ERROR '{"status":0,"code":"invalid_argument","message":"base URL is required","details":[],"tokulyError":null,"raw":null}'
        return 1
    end

    # trim trailing slash
    set base_url (string replace -r '/+$' '' -- $base_url)
    set -l url "$base_url/$service/$method"

    set -l token (__tokuly_resolve_token --access-token "$access_token" --access-token-provider "$access_token_provider")
    set -l token_status $status

    set -l curl_args -sS -X POST
    set -a curl_args -H 'Content-Type: application/json'
    set -a curl_args -H 'Connect-Protocol-Version: 1'
    if test -n "$client_platform"
        set -a curl_args -H "X-Tokuly-Client: $client_platform"
    end
    if test -n "$token"
        set -a curl_args -H "Authorization: Bearer $token"
    end
    if test -n "$timeout"
        set -a curl_args --max-time "$timeout"
    end

    # Capture response body and headers+status via python helper
    set -l tmp_headers (mktemp)
    set -l tmp_body (mktemp)
    set -l curl_status 0

    curl $curl_args -D "$tmp_headers" -o "$tmp_body" --data "$body" "$url"
    set curl_status $status

    if test $curl_status -ne 0
        set -l err_msg "curl failed with exit code $curl_status"
        set -l err_json (python3 -c 'import json,sys; print(json.dumps({"status":0,"code":"network_error","message":sys.argv[1],"details":[],"tokulyError":None,"raw":None}))' "$err_msg")
        echo $err_json >&2
        set -g TOKULY_LAST_ERROR $err_json
        rm -f "$tmp_headers" "$tmp_body"
        return 1
    end

    set -l result (python3 -c '
import json, sys
headers_path, body_path = sys.argv[1], sys.argv[2]
with open(headers_path, "rb") as f:
    raw_headers = f.read().decode("iso-8859-1")
with open(body_path, "rb") as f:
    raw_body = f.read()
body_text = raw_body.decode("utf-8", errors="replace")
# Parse status from last HTTP response header block (handles redirects/proxies)
status = 0
header_lines = raw_headers.splitlines()
blocks = []
current = []
for line in header_lines:
    if line.startswith("HTTP/"):
        if current:
            blocks.append(current)
        current = [line]
    else:
        current.append(line)
if current:
    blocks.append(current)
final = blocks[-1] if blocks else []
tokuly_error = None
for line in final:
    if line.upper().startswith("HTTP/"):
        parts = line.split(" ", 2)
        if len(parts) >= 2:
            try:
                status = int(parts[1])
            except Exception:
                status = 0
    elif ":" in line:
        k, v = line.split(":", 1)
        if k.strip().lower() == "x-tokuly-error":
            tokuly_error = v.strip()
# Parse body
parsed = None
if body_text != "":
    try:
        parsed = json.loads(body_text)
    except Exception:
        parsed = None

is_success = 200 <= status < 300
if is_success:
    # Output body as-is (or null if empty)
    if body_text == "":
        print("OK")
        print("null")
    else:
        print("OK")
        print(body_text)
else:
    err = {
        "status": status,
        "code": None,
        "message": body_text if parsed is None else None,
        "details": [],
        "tokulyError": tokuly_error,
        "raw": parsed if parsed is not None else body_text,
    }
    if isinstance(parsed, dict):
        if "code" in parsed:
            err["code"] = parsed.get("code")
        if "message" in parsed:
            err["message"] = parsed.get("message")
        if "details" in parsed and isinstance(parsed.get("details"), list):
            err["details"] = parsed.get("details")
    if err["message"] is None:
        err["message"] = body_text
    print("ERR")
    print(json.dumps(err, ensure_ascii=False))
' "$tmp_headers" "$tmp_body")
    set -l py_status $status
    rm -f "$tmp_headers" "$tmp_body"

    if test $py_status -ne 0
        set -l err_json '{"status":0,"code":"internal_error","message":"failed to parse response","details":[],"tokulyError":null,"raw":null}'
        echo $err_json >&2
        set -g TOKULY_LAST_ERROR $err_json
        return 1
    end

    set -l kind $result[1]
    set -l payload ""
    if test (count $result) -ge 2
        set payload (string join \n -- $result[2..-1])
    end

    if test "$kind" = "OK"
        printf '%s\n' "$payload"
        set -e TOKULY_LAST_ERROR
        return 0
    else
        printf '%s\n' "$payload" >&2
        set -g TOKULY_LAST_ERROR "$payload"
        return 1
    end
end

function tokuly_request --description 'Alias for tokuly_call'
    tokuly_call $argv
end

# Convenience methods

function tokuly_auth_get_auth_capabilities --description 'tokuly.identity.v1.AuthService/GetAuthCapabilities'
    tokuly_call "tokuly.identity.v1.AuthService" "GetAuthCapabilities" '{}' $argv
end

function tokuly_auth_check_handle --description 'tokuly.identity.v1.AuthService/CheckHandle'
    set -l handle ""
    set -l pass_args
    set -l i 1
    while test $i -le (count $argv)
        switch $argv[$i]
            case --handle
                set i (math $i + 1)
                test $i -le (count $argv); and set handle $argv[$i]
            case '--*'
                set -a pass_args $argv[$i]
                set i (math $i + 1)
                # pass option value through if present
                if test $i -le (count $argv)
                    switch $argv[$i]
                        case '--*'
                            # next is another option, do not consume
                            set i (math $i - 1)
                        case '*'
                            set -a pass_args $argv[$i]
                    end
                end
            case '*'
                if test -z "$handle"
                    set handle $argv[$i]
                else
                    set -a pass_args $argv[$i]
                end
        end
        set i (math $i + 1)
    end
    set -l body (python3 -c 'import json,sys; print(json.dumps({"handle": sys.argv[1]}))' "$handle")
    tokuly_call "tokuly.identity.v1.AuthService" "CheckHandle" "$body" $pass_args
end

function tokuly_auth_request_password_reset --description 'tokuly.identity.v1.AuthService/RequestPasswordReset'
    set -l email ""
    set -l pass_args
    set -l i 1
    while test $i -le (count $argv)
        switch $argv[$i]
            case --email
                set i (math $i + 1)
                test $i -le (count $argv); and set email $argv[$i]
            case '--*'
                set -a pass_args $argv[$i]
                set i (math $i + 1)
                if test $i -le (count $argv)
                    switch $argv[$i]
                        case '--*'
                            set i (math $i - 1)
                        case '*'
                            set -a pass_args $argv[$i]
                    end
                end
            case '*'
                if test -z "$email"
                    set email $argv[$i]
                else
                    set -a pass_args $argv[$i]
                end
        end
        set i (math $i + 1)
    end
    set -l body (python3 -c 'import json,sys; print(json.dumps({"email": sys.argv[1]}))' "$email")
    tokuly_call "tokuly.identity.v1.AuthService" "RequestPasswordReset" "$body" $pass_args
end
