#!/usr/bin/env fish

set root (realpath (status dirname)/..)
source "$root/lib/tokuly.fish"

set base_url $TOKULY_BASE_URL
if test -z "$base_url"
    set base_url "http://127.0.0.1:8080"
end

set response (tokuly_auth_get_auth_capabilities --base-url "$base_url")
or begin
    echo "呼び出しに失敗しました" >&2
    exit 1
end

printf '%s\n' "$response"
