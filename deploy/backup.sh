#!/bin/bash
# Every night: the whole database and all photos, kept for 14 days.
set -euo pipefail
D=/srv/kaya/backup; mkdir -p $D; chmod 700 $D; T=$(date +%F)
runuser -u postgres -- pg_dump -Fc --exclude-table-data='ip_city' kaya > $D/kaya-$T.dump
tar czf $D/photos-$T.tgz -C /srv/kaya media
find $D -type f -mtime +14 -delete
