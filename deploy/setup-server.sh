#!/usr/bin/env bash
# One-time setup of a fresh Ubuntu or Debian server. Safe to run again.
#   ssh root@SERVER "CI_KEY='ssh-ed25519 ...' bash -s" < deploy/setup-server.sh
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive
: "${CI_KEY:?public key GitHub Actions deploys with}"
[ "$(id -u)" = 0 ] || { echo "Run as root"; exit 1; }
# Password login is switched off below; without a key nobody could get back in.
[ -s /root/.ssh/authorized_keys ] || { echo "Add your SSH key for root first"; exit 1; }
. /etc/os-release

apt-get update
apt-get -y -o Dpkg::Options::=--force-confold upgrade
apt-get install -y ca-certificates curl ufw unattended-upgrades

install -d -m 755 /etc/apt/keyrings
curl -fsSL "https://download.docker.com/linux/$ID/gpg" -o /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/$ID $VERSION_CODENAME stable" > /etc/apt/sources.list.d/docker.list
apt-get update
apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

if [ ! -f /swapfile ] && [ -z "$(swapon --noheadings)" ]; then
  fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
  echo "/swapfile none swap sw 0 0" >> /etc/fstab
fi

printf 'APT::Periodic::Update-Package-Lists "1";\nAPT::Periodic::Unattended-Upgrade "1";\n' > /etc/apt/apt.conf.d/20auto-upgrades

id deploy >/dev/null 2>&1 || adduser --disabled-password --gecos "" deploy
usermod -aG docker deploy
install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
{ cat /root/.ssh/authorized_keys; echo "$CI_KEY"; } | sort -u > /home/deploy/.ssh/authorized_keys
chown deploy:deploy /home/deploy/.ssh/authorized_keys
chmod 600 /home/deploy/.ssh/authorized_keys
install -d -o deploy -g deploy /srv/siybt
[ -f /srv/siybt/app.env ] || install -m 600 -o deploy -g deploy /dev/null /srv/siybt/app.env

ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443
ufw --force enable

printf 'PasswordAuthentication no\nKbdInteractiveAuthentication no\nPermitRootLogin prohibit-password\n' > /etc/ssh/sshd_config.d/00-siybt.conf
sshd -t
systemctl reload ssh
echo "Server ready"
