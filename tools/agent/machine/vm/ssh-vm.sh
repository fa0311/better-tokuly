#!/usr/bin/env bash
vm=$(dirname "$0")
exec ssh -q -i "$vm/id_vm" -p "$(cat "$vm/ssh-port")" -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o ConnectTimeout=10 -o ServerAliveInterval=30 dev@127.0.0.1 "$@"
