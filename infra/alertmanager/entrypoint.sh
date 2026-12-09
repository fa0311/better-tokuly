#!/bin/sh
# Writes Alertmanager's configuration from the settings in `.env` and starts it
# (docs/operate/monitoring.md): Alertmanager reads no environment variables itself.
#
#   TOKULY_ALERT_DISCORD_WEBHOOK_URL   a Discord channel's webhook
#   TOKULY_ALERT_SLACK_WEBHOOK_URL     a Slack incoming webhook
#   TOKULY_ALERT_WEBHOOK_URL           any address that takes Alertmanager's JSON (ntfy: `…/topic?template=alertmanager`)
#   TOKULY_ALERT_EMAIL_TO              e-mail addresses, comma-separated, sent through TOKULY_SMTP_URL
#   TOKULY_ALERT_EMAIL_FROM            the sender (default: TOKULY_MAIL_FROM, then the first recipient)
#
# With none of them set, alerts are still kept and shown (Alertmanager's page, the staff console).
set -eu

config="${TOKULY_ALERTMANAGER_CONFIG:-/tmp/alertmanager.yml}"

# A YAML single-quoted scalar.
q() { printf "'%s'" "$(printf '%s' "$1" | sed "s/'/''/g")"; }
# Percent-decoding, for the user and password of a URL.
decode() { printf '%b' "$(printf '%s' "$1" | sed 's/\\/\\\\/g; s/%\([0-9A-Fa-f][0-9A-Fa-f]\)/\\x\1/g')"; }

receivers=""
# One alert: its summary. Several of a kind (they are grouped by name): the name and how many.
title='{{ if .CommonAnnotations.summary }}{{ .CommonAnnotations.summary }}{{ else }}{{ .GroupLabels.alertname }} ({{ len .Alerts }}){{ end }}'

if [ -n "${TOKULY_ALERT_DISCORD_WEBHOOK_URL:-}" ]; then
  receivers="$receivers
    discord_configs:
      - webhook_url: $(q "$TOKULY_ALERT_DISCORD_WEBHOOK_URL")
        send_resolved: true"
fi

if [ -n "${TOKULY_ALERT_SLACK_WEBHOOK_URL:-}" ]; then
  receivers="$receivers
    slack_configs:
      - api_url: $(q "$TOKULY_ALERT_SLACK_WEBHOOK_URL")
        send_resolved: true
        title: '$title'
        text: '{{ range .Alerts }}{{ .Annotations.description }}{{ \"\\n\" }}{{ end }}'"
fi

if [ -n "${TOKULY_ALERT_WEBHOOK_URL:-}" ]; then
  receivers="$receivers
    webhook_configs:
      - url: $(q "$TOKULY_ALERT_WEBHOOK_URL")
        send_resolved: true"
fi

if [ -n "${TOKULY_ALERT_EMAIL_TO:-}" ]; then
  url="${TOKULY_SMTP_URL:-}"
  [ -n "$url" ] || { echo "alertmanager: TOKULY_ALERT_EMAIL_TO is set but TOKULY_SMTP_URL is not" >&2; exit 1; }
  scheme="${url%%://*}"
  rest="${url#*://}"; rest="${rest%%[/?]*}"
  credentials=""; hostport="$rest"
  case "$rest" in *@*) credentials="${rest%@*}"; hostport="${rest##*@}" ;; esac
  host="${hostport%:*}"; port=""
  case "$hostport" in *:*) port="${hostport##*:}" ;; esac
  # As the backend reads the URL: smtps is TLS from the first byte (465), smtp is plain unless `tls=required` (587).
  case "$scheme" in
    smtps) port="${port:-465}"; implicit=true; starttls=false ;;
    smtp)
      implicit=false
      case "$url" in *tls=required*) port="${port:-587}"; starttls=true ;; *) port="${port:-25}"; starttls=false ;; esac ;;
    *) echo "alertmanager: TOKULY_SMTP_URL must start with smtp:// or smtps://" >&2; exit 1 ;;
  esac
  from="${TOKULY_ALERT_EMAIL_FROM:-${TOKULY_MAIL_FROM:-${TOKULY_ALERT_EMAIL_TO%%,*}}}"
  auth=""
  if [ -n "$credentials" ]; then
    user="$(decode "${credentials%%:*}")"; password=""
    case "$credentials" in *:*) password="$(decode "${credentials#*:}")" ;; esac
    auth="
        auth_username: $(q "$user")
        auth_password: $(q "$password")"
  fi
  receivers="$receivers
    email_configs:
      - to: $(q "$TOKULY_ALERT_EMAIL_TO")
        from: $(q "$from")
        smarthost: $(q "$host:$port")
        require_tls: $starttls
        force_implicit_tls: $implicit$auth
        send_resolved: true
        headers:
          subject: '[Tokuly] {{ .Status | toUpper }}: $title'"
fi

umask 077
cat >"$config" <<YAML
# Written by infra/alertmanager/entrypoint.sh at start; edits here are lost.
route:
  receiver: operator
  group_by: [alertname]
  group_wait: 30s
  group_interval: 5m
  repeat_interval: ${TOKULY_ALERT_REPEAT_INTERVAL:-12h}

# A critical alert about something silences the warning about the same thing.
inhibit_rules:
  - source_matchers: [severity="critical"]
    target_matchers: [severity="warning"]
    equal: [alertname, instance, service, mountpoint]
  - source_matchers: [alertname="DiskSpaceCritical"]
    target_matchers: [alertname=~"DiskSpaceLow|DiskFullWithinAWeek"]
    equal: [mountpoint]
  - source_matchers: [alertname="ValkeyAtMaxMemory"]
    target_matchers: [alertname="ValkeyNearMaxMemory"]
  - source_matchers: [alertname="CertificateExpiresVerySoon"]
    target_matchers: [alertname="CertificateExpiresSoon"]

receivers:
  - name: operator$receivers
YAML

[ -n "$receivers" ] || echo "alertmanager: no TOKULY_ALERT_* address is set; alerts are shown but sent nowhere" >&2

exec /bin/alertmanager --config.file="$config" --storage.path=/alertmanager \
  --web.external-url="${TOKULY_ALERTMANAGER_EXTERNAL_URL:-http://localhost:9093}" "$@"
