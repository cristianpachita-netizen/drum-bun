#!/usr/bin/env bash
# Instalare Drum bun pe un server nou cu Ubuntu 24.04 sau 26.04. Se rulează o singură dată, ca root:
#   bash setup.sh                         (ramura main)
#   BRANCH=preturi-reale bash setup.sh    (altă ramură)
# Poate fi rulat din nou fără griji: sare peste ce e deja făcut.
set -euo pipefail

DOMAIN="${DOMAIN:-drum-bun.eu}"
# Repo public: descărcare prin HTTPS. Pentru un repo privat: REPO=git@github.com:... (cu deploy key)
REPO="${REPO:-https://github.com/cristianpachita-netizen/drum-bun.git}"
BRANCH="${BRANCH:-main}"
APP_DIR=/opt/drum-bun
DATA_DIR=/var/lib/drum-bun
ENV_DIR=/etc/drum-bun
ENV_FILE=$ENV_DIR/drum-bun.env
APP_USER=drumbun
APP_HOME=/home/$APP_USER

[ "$(id -u)" = 0 ] || { echo "Rulează scriptul ca root."; exit 1; }
export DEBIAN_FRONTEND=noninteractive

echo "== 1/8 Actualizări de sistem"
apt-get update
apt-get -y upgrade
apt-get install -y git curl ufw sqlite3 gnupg debian-keyring debian-archive-keyring apt-transport-https unattended-upgrades
# actualizările de securitate se instalează singure
dpkg-reconfigure -f noninteractive unattended-upgrades

# Memorie de rezervă pe disc (2 GB): serverele mici (1 GB RAM) nu se blochează la poze mari sau la npm
if ! swapon --show | grep -q .; then
  fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
  grep -q "^/swapfile" /etc/fstab || echo "/swapfile none swap sw 0 0" >> /etc/fstab
  echo "vm.swappiness=10" > /etc/sysctl.d/90-drum-bun-swap.conf && sysctl -q -p /etc/sysctl.d/90-drum-bun-swap.conf
fi

echo "== 2/8 Firewall: doar SSH, HTTP, HTTPS"
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 443/udp
ufw --force enable

echo "== 3/8 Node.js (minim 22.13, pentru baza de date node:sqlite)"
node_ok() {
  command -v node >/dev/null && node -e 'const [a,b]=process.versions.node.split(".").map(Number); process.exit(a>22||(a===22&&b>=13)?0:1)'
}
if ! node_ok; then
  # întâi Node 24 de la NodeSource; dacă nu suportă încă versiunea de Ubuntu, pachetul din Ubuntu
  if curl -fsSL https://deb.nodesource.com/setup_24.x | bash -; then
    apt-get install -y nodejs
  else
    echo "NodeSource indisponibil pentru acest Ubuntu; folosesc Node.js din Ubuntu"
    apt-get install -y nodejs npm
  fi
fi
node_ok || { echo "EROARE: e nevoie de Node.js 22.13 sau mai nou; acum: $(node -v 2>/dev/null || echo lipsă)"; exit 1; }
command -v npm >/dev/null || apt-get install -y npm
node -v

echo "== 4/8 Caddy (HTTPS automat)"
if ! command -v caddy >/dev/null; then
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' > /etc/apt/sources.list.d/caddy-stable.list
  apt-get update
  apt-get install -y caddy
fi

echo "== 5/8 Utilizatorul aplicației și folderele"
id "$APP_USER" >/dev/null 2>&1 || useradd --system --create-home --home-dir "$APP_HOME" --shell /usr/sbin/nologin "$APP_USER"
mkdir -p "$APP_DIR" "$DATA_DIR" "$ENV_DIR" /var/backups/drum-bun
chown "$APP_USER:$APP_USER" "$APP_DIR" "$DATA_DIR"
chmod 750 "$DATA_DIR"
chmod 700 "$ENV_DIR" /var/backups/drum-bun

echo "== 6/8 Codul de pe GitHub"
KEY=$APP_HOME/.ssh/id_ed25519
if [ "${REPO#git@}" != "$REPO" ] && [ ! -f "$KEY" ]; then
  sudo -u "$APP_USER" mkdir -p "$APP_HOME/.ssh"
  sudo -u "$APP_USER" chmod 700 "$APP_HOME/.ssh"
  sudo -u "$APP_USER" ssh-keygen -q -t ed25519 -N "" -f "$KEY" -C "drum-bun-server"
  ssh-keyscan -t ed25519 github.com 2>/dev/null | sudo -u "$APP_USER" tee -a "$APP_HOME/.ssh/known_hosts" >/dev/null
fi
if [ ! -d "$APP_DIR/.git" ] && [ "${REPO#git@}" = "$REPO" ]; then
  sudo -u "$APP_USER" git clone --branch "$BRANCH" "$REPO" "$APP_DIR"
elif [ ! -d "$APP_DIR/.git" ]; then
  echo
  echo "Adaugă cheia de mai jos pe GitHub: repo drum-bun → Settings → Deploy keys → Add deploy key"
  echo "(titlu: server drum-bun.eu; NU bifa „Allow write access”):"
  echo
  cat "$KEY.pub"
  echo
  read -rp "Apasă Enter după ce ai adăugat cheia pe GitHub... " _
  sudo -u "$APP_USER" git clone --branch "$BRANCH" "$REPO" "$APP_DIR"
fi
cd "$APP_DIR"
sudo -u "$APP_USER" npm ci --omit=dev

echo "== 7/8 Setări"
if [ ! -f "$ENV_FILE" ]; then
  install -m 600 "$APP_DIR/.env.example" "$ENV_FILE"
  sed -i "s|^PUBLIC_URL=.*|PUBLIC_URL=https://$DOMAIN|" "$ENV_FILE"
  NEW_ENV=1
fi

echo "== 8/8 Serviciu, HTTPS, copii de siguranță"
install -m 644 "$APP_DIR/deploy/drum-bun.service" /etc/systemd/system/drum-bun.service
sed "s/drum-bun\.eu/$DOMAIN/g" "$APP_DIR/deploy/Caddyfile" > /etc/caddy/Caddyfile
install -m 755 "$APP_DIR/deploy/backup.sh" /usr/local/bin/drum-bun-backup
install -m 755 "$APP_DIR/deploy/update.sh" /usr/local/bin/drum-bun-update
echo "30 3 * * * root /usr/local/bin/drum-bun-backup" > /etc/cron.d/drum-bun-backup
systemctl daemon-reload
systemctl enable drum-bun
systemctl reload caddy 2>/dev/null || systemctl restart caddy

echo
if [ "${NEW_ENV:-}" = 1 ]; then
  echo "Aproape gata. Completează cheile, apoi pornește aplicația:"
  echo "  nano $ENV_FILE"
  echo "  systemctl restart drum-bun"
else
  systemctl restart drum-bun
  echo "Gata: https://$DOMAIN"
fi
echo "Jurnal: journalctl -u drum-bun -f   ·   Actualizare: drum-bun-update"
