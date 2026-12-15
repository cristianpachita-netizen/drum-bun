#!/usr/bin/env bash
# Copie de siguranță zilnică (cron, 03:30): baza de date în fiecare zi, pozele duminica.
# Copiile stau în /var/backups/drum-bun: bazele de date 14 zile, pozele 5 săptămâni.
set -euo pipefail
DATA=/var/lib/drum-bun
OUT=/var/backups/drum-bun
D=$(date +%F)
mkdir -p "$OUT"

# .backup face o copie corectă și cât timp aplicația scrie în bază
sqlite3 "$DATA/drumbun.db" ".backup '$OUT/drumbun-$D.db'"
gzip -f "$OUT/drumbun-$D.db"

if [ "$(date +%u)" = 7 ] && [ -d "$DATA/photos" ]; then
  tar -czf "$OUT/photos-$D.tar.gz" -C "$DATA" photos
fi

find "$OUT" -name 'drumbun-*.db.gz' -mtime +14 -delete
find "$OUT" -name 'photos-*.tar.gz' -mtime +35 -delete
