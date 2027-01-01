#!/bin/bash
# Sets up Kaya Jewellery once on an Ubuntu or Debian server. Touches nothing that belongs to another site.
# Use as root: HOST=kaya.1-2-3-4.sslip.io PORT=3061 REPO=git@github.com:VEDMAN-Web/kaya-jewellers.git NODE=/opt/node24/bin bash install.sh
set -euo pipefail
: "${HOST:?}" "${PORT:?}" "${REPO:?}" "${NODE:?}"
B=/srv/kaya; export PATH=$NODE:$PATH
ss -ltn | grep -q ":$PORT " && ! systemctl is-active -q kaya && { echo "Port $PORT is busy"; exit 1; }
command -v psql >/dev/null || { apt-get update -qq; DEBIAN_FRONTEND=noninteractive NEEDRESTART_SUSPEND=1 NEEDRESTART_MODE=l apt-get install -y -qq postgresql >/dev/null; }
id kaya >/dev/null 2>&1 || useradd --system --home-dir $B --shell /usr/sbin/nologin kaya
mkdir -p $B/media $B/releases; chown kaya:kaya $B/media; echo "$NODE" > $B/node-path; echo "$PORT" > $B/port
if [ ! -f $B/env ]; then
  PW=$(openssl rand -hex 24)
  runuser -u postgres -- psql -qv ON_ERROR_STOP=1 -c "create role kaya login password '$PW'" -c "create database kaya owner kaya"
  umask 077
  printf 'DATABASE_URL=postgres://kaya:%s@127.0.0.1:5432/kaya\nAPP_KEY=%s\nSITE_URL=https://%s\nMEDIA_DIR=%s/media\nOWNER_NAME=Vipul Patel\nOWNER_LOGIN=owner\n' "$PW" "$(openssl rand -hex 32)" "$HOST" "$B" > $B/env
  umask 022; chown root:kaya $B/env; chmod 640 $B/env
fi
[ -d $B/repo/.git ] || git clone -q --branch main "$REPO" $B/repo
cp $B/repo/deploy/{update,backup}.sh $B/; chmod 700 $B/update.sh $B/backup.sh
cat > /etc/systemd/system/kaya.service <<U
[Unit]
Description=Kaya Jewellery shop and admin panel
After=network.target postgresql.service
[Service]
User=kaya
WorkingDirectory=$B/live
EnvironmentFile=$B/env
Environment=NODE_ENV=production
ExecStart=$NODE/node node_modules/next/dist/bin/next start -H 127.0.0.1 -p $PORT
SuccessExitStatus=143
Restart=always
RestartSec=3
MemoryMax=900M
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true
ReadWritePaths=$B/media $B/releases
[Install]
WantedBy=multi-user.target
U
cat > /etc/systemd/system/kaya-update.service <<U
[Unit]
Description=Kaya: take the newest version from GitHub
[Service]
Type=oneshot
ExecStart=$B/update.sh
U
printf '[Unit]\nDescription=Kaya: look for a new version\n[Timer]\nOnBootSec=3min\nOnUnitInactiveSec=2min\n[Install]\nWantedBy=timers.target\n' > /etc/systemd/system/kaya-update.timer
printf '[Unit]\nDescription=Kaya: nightly backup\n[Service]\nType=oneshot\nExecStart=%s/backup.sh\n' $B > /etc/systemd/system/kaya-backup.service
printf '[Unit]\nDescription=Kaya: nightly backup\n[Timer]\nOnCalendar=*-*-* 21:40:00 UTC\nPersistent=true\n[Install]\nWantedBy=timers.target\n' > /etc/systemd/system/kaya-backup.timer
systemctl daemon-reload; systemctl enable -q kaya
$B/update.sh
( cd $B/live && node --env-file=$B/env db/cities.mjs ) || echo 'City list skipped'
systemctl restart kaya; systemctl enable -q --now kaya-update.timer kaya-backup.timer
cat > /etc/nginx/sites-available/kaya <<N
server {
    listen 80;
    server_name $HOST;
    client_max_body_size 30m;
    location / {
        proxy_pass http://127.0.0.1:$PORT;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$remote_addr;
        proxy_set_header X-Forwarded-Host \$host;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_read_timeout 60s;
    }
}
server {
    listen 80;
    server_name ${HOST/./-admin.};
    location / { return 302 https://$HOST/admin; }
}
N
ln -sfn /etc/nginx/sites-available/kaya /etc/nginx/sites-enabled/kaya
nginx -t && systemctl reload nginx
certbot --nginx -n --redirect -d "$HOST" -d "${HOST/./-admin.}"
echo "Ready on https://$HOST"
