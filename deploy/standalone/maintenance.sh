#!/usr/bin/env bash
# Run on the host. The API only sees the read-only report, never the Docker socket.
set -euo pipefail
umask 077
cd "$(dirname "$0")/../.."
root=/opt/wynterlabs/cards-standalone
report="$root/maintenance"
install -d -m 755 "$report"
exec 8>"$root/.maintenance.lock"
flock -n 8 || exit 75
case "${1:-status}" in
  enable)
    [[ "$PWD" == /opt/cardvault ]] || exit 2
    cat >/etc/systemd/system/cardvault-backup.service <<'EOF'
[Unit]
Description=CardVault daily backup and isolated restore check
After=docker.service network-online.target
Requires=docker.service
[Service]
Type=oneshot
ExecStart=/bin/bash /opt/cardvault/deploy/standalone/maintenance.sh backup
EOF
    cat >/etc/systemd/system/cardvault-backup.timer <<'EOF'
[Unit]
Description=Daily CardVault backup
[Timer]
OnCalendar=*-*-* 03:30:00 America/Indiana/Indianapolis
Persistent=true
[Install]
WantedBy=timers.target
EOF
    systemctl daemon-reload
    systemctl enable --now cardvault-backup.timer
    ;;
  update)
    # Only an explicitly reviewed full commit ID may be installed.
    [[ "${2:-}" =~ ^[0-9a-f]{40}$ && -z "$(git status --porcelain)" ]] || exit 2
    git fetch origin development
    [[ "$(git rev-parse origin/development)" == "$2" ]] || exit 3
    git merge --ff-only "$2"
    bash deploy/standalone/upgrade.sh
    ;;
  backup|status) ;;
  *) echo "Use enable, backup, status or update FULL_COMMIT_ID"; exit 2 ;;
esac
backup(){
  local output location
  output=$(bash "$root/current/deploy/standalone/backup.sh") || return 1
  location=$(sed -n 's/^Standalone backup complete: //p' <<<"$output")
  CARDS_RESTORE_BACKUP_ROOT="$(dirname "$location")" bash "$root/current/deploy/standalone/verify-backup.sh" "$location" || return 1
  date -u +%FT%TZ > "$root/.verified"
}
rc=0
if [[ "${1:-}" == backup ]]; then
  if backup; then echo verified > "$root/.result"; else echo failed > "$root/.result"; rc=1; fi
fi
latest=unknown
if timeout 30 git fetch -q origin development; then
  latest=$(git show origin/development:VERSION || echo unknown)
  [[ "$latest" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || latest=unknown
fi
services=$(docker ps --filter label=com.docker.compose.project=wynterlabs-cards-standalone --filter health=healthy -q | wc -l)
free=$(df -BG --output=avail "$root" |tail -1|tr -dc 0-9)
printf '{"checked":"%s","verified":"%s","available":"%s","services":%d,"free_gb":%d,"backup":"%s"}\n' \
  "$(date -u +%FT%TZ)" "$(cat "$root/.verified" 2>/dev/null || echo pending)" "$latest" "$services" "$free" "$(cat "$root/.result" 2>/dev/null || echo pending)" > "$report/.next"
chmod 644 "$report/.next"
mv "$report/.next" "$report/status.json"
cat "$report/status.json"
exit "$rc"
