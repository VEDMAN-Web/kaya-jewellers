#!/bin/bash
# Runs every two minutes. When main has something new, builds it next to the live copy and then switches over.
set -euo pipefail
exec 9>/run/kaya-update.lock; flock -n 9 || exit 0
B=/srv/kaya; export PATH=$(cat $B/node-path):$PATH HOME=$B
cd $B/repo
git fetch -q origin main
NEW=$(git rev-parse origin/main)
[ "$NEW" = "$(cat $B/live-commit 2>/dev/null)" ] && exit 0
[ "$NEW" = "$(cat $B/bad-commit 2>/dev/null)" ] && exit 0
echo "$NEW" > $B/bad-commit
git reset -q --hard "$NEW"
R=$B/releases/$(date +%Y%m%d-%H%M%S); mkdir -p "$R"
git archive "$NEW" | tar x -C "$R"
cd "$R"
npm ci --no-audit --no-fund --loglevel=error
ln -s $B/env .env.production.local
node --env-file=$B/env db/setup.mjs
nice -n 10 npm run build
chown -R kaya:kaya "$R"
ln -sfn "$R" $B/live
systemctl restart kaya
for i in $(seq 1 30); do curl -fs -o /dev/null http://127.0.0.1:$(cat $B/port)/track && break; sleep 1; done
curl -fs -o /dev/null http://127.0.0.1:$(cat $B/port)/track
echo "$NEW" > $B/live-commit; rm -f $B/bad-commit
ls -1dt $B/releases/* | tail -n +4 | xargs -r rm -rf
echo "Live: $NEW"
