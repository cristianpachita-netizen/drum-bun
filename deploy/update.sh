#!/usr/bin/env bash
# Actualizare la ultima versiune de pe GitHub: drum-bun-update (ca root)
set -euo pipefail
cd /opt/drum-bun
sudo -u drumbun git pull --ff-only
sudo -u drumbun npm ci --omit=dev
install -m 644 deploy/drum-bun.service /etc/systemd/system/drum-bun.service
systemctl daemon-reload
systemctl restart drum-bun
sleep 4
systemctl --no-pager --lines=5 status drum-bun
