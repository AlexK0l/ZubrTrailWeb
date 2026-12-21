#!/usr/bin/env bash
# Run from a fresh checkout, as root. No package manager, Docker, or external database.
set -Eeuo pipefail
umask 022
die() { printf '%s\n' "$*" >&2; exit 1; }
[[ $EUID -eq 0 ]] || die 'Запустите установку с правами root.'
host=${1:-}
[[ $host =~ ^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}$ && $host != *..* ]] || die 'Укажите поддомен без https:// и пути.'
port=${PORT:-8787}
[[ $port =~ ^[1-9][0-9]{3,4}$ ]] && ((port<65536)) || die 'Укажите свободный порт от 1000 до 65535.'
for cmd in caddy systemctl curl node ss getent flock; do command -v "$cmd" >/dev/null || die "Не найден $cmd"; done
exec 8>/run/zubrtrail-vote.lock
flock -n 8 || die 'Установка уже выполняется.'
systemctl is-active --quiet caddy || die 'Служба caddy не запущена.'
node -e "require('node:sqlite'); if (+process.versions.node.split('.')[0]<24)process.exit(1)" || die 'Нужен Node.js 24 или новее с node:sqlite.'
ip=$(getent ahostsv4 "$host" | awk 'NR==1 {print $1}') || die "Нет записи DNS для $host"
[[ -n "$ip" ]] || die "Нет адреса IPv4 для $host."
echo "DNS $host -> $ip"
if [[ $host =~ -([0-9]+)-([0-9]+)-([0-9]+)-([0-9]+)\.sslip\.io$ ]]; then
 [[ "$ip" == "${BASH_REMATCH[1]}.${BASH_REMATCH[2]}.${BASH_REMATCH[3]}.${BASH_REMATCH[4]}" ]] || die 'Ответ DNS не совпадает с адресом sslip.io.'
fi
app=/opt/zubrtrail-vote
cfg=/etc/caddy/Caddyfile
site=/etc/caddy/zubrtrail-vote.caddy
unit=/etc/systemd/system/zubrtrail-vote.service
svc=zubrtrail-vote.service
[[ -f $cfg && ! -L $cfg ]] || die "Ожидается обычный файл $cfg."
if [[ -f $app/.managed ]]; then
 [[ -L $app/current && -f $site && -f $unit ]] || die 'Неполная предыдущая установка. Проверьте конфигурацию.'
 [[ $(head -1 "$site") == "$host {" ]] || die 'Уже настроен другой домен голосования.'
else
 [[ ! -e $app && ! -e $site && ! -e $unit ]] || die 'Путь установки занят. Существующие файлы оставлены без изменений.'
 if ss -H -ltn "sport = :$port" | grep -q .; then die "Порт $port уже занят."; fi
 if grep -Fq "$host" "$cfg"; then die "Адрес $host уже есть в Caddyfile."; fi
fi
caddy validate --config "$cfg" --adapter caddyfile
cd "$(dirname "$0")/../.."
node build.mjs
node src/vote/build.mjs
node --test test/vote.test.mjs test/site.test.mjs
[[ -s dist-vote/public/cargo/index.html && -s dist-vote/public/motion/index.html ]] || die 'Неполная сборка.'
stamp=$(date -u +%Y%m%dT%H%M%SZ)-$$
backup=/var/backups/zubrtrail-vote/$stamp
release=$app/releases/$stamp
install -d -m 0700 "$backup"
cp -a "$cfg" "$backup/Caddyfile"
if [[ -e $unit ]]; then cp -a "$unit" "$backup/unit"; fi
if [[ -e $site ]]; then cp -a "$site" "$backup/site"; fi
old=$(readlink "$app/current" || true)
install -d -m 0755 "$app" "$release"
install -m 0644 dist-vote/server.mjs "$release/"
cp -R dist-vote/public "$release/"
chmod -R u=rwX,go=rX "$release/public"
# A login-shell Node installation (for example nvm under /root) is hidden by ProtectHome.
node_path=$(readlink -f "$(command -v node)")
case "$node_path" in
 /usr/bin/node|/usr/local/bin/node) ;;
 *) install -m 0755 "$node_path" "$release/node"; node_path=$app/current/node ;;
esac
stage=$(mktemp /etc/caddy/.zubrtrail-XXXXX)
rollback(){
 trap - ERR
 set +e
 echo "Ошибка. Восстанавливаем предыдущую конфигурацию из $backup" >&2
 rm -f "$stage"
 cp -a "$backup/Caddyfile" "$cfg"
 if [[ -f $backup/site ]]; then cp -a "$backup/site" "$site"; else rm -f "$site"; fi
 if [[ -n $old ]]; then
   ln -sfn "$old" "$app/current"
   cp -a "$backup/unit" "$unit"
   systemctl daemon-reload
   systemctl restart "$svc"
 else
   systemctl disable --now "$svc" 2>/dev/null
   rm -f "$unit" "$app/current"
   systemctl daemon-reload
   mv "$release" "$backup/failed-release"
   rmdir "$app/releases" "$app" 2>/dev/null
 fi
 systemctl reload caddy
 exit 1
}
trap rollback ERR
cat > "$site" <<CADDY
$host {
    encode zstd gzip
    reverse_proxy 127.0.0.1:$port
}
CADDY
chmod 0644 "$site"
cp -p "$cfg" "$stage"
if ! grep -Eq '^import[[:space:]]+(/etc/caddy/)?(zubrtrail-vote\.caddy|\*\.caddy)[[:space:]]*$' "$cfg"; then
 printf '\nimport %s\n' "$site" >>"$stage"
fi
caddy validate --config "$stage" --adapter caddyfile
cat >"$unit" <<UNIT
[Unit]
Description=ZubrTrail design vote
After=network.target

[Service]
Type=simple
DynamicUser=yes
StateDirectory=zubrtrail-vote
StateDirectoryMode=0700
WorkingDirectory=$app/current
Environment=PORT=$port
Environment=PUBLIC_ORIGIN=https://$host
ExecStart=$node_path $app/current/server.mjs
Restart=on-failure
RestartSec=3
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true
NoNewPrivileges=true
RestrictSUIDSGID=true
UMask=0077

[Install]
WantedBy=multi-user.target
UNIT
chmod 0644 "$unit"
ln -sfn "$release" "$app/current"
systemctl daemon-reload
systemctl enable "$svc"
systemctl restart "$svc"
check_service(){
 for _ in {1..12}; do
   if curl -fs --noproxy '*' --max-time 4 "http://127.0.0.1:$port/api/vote" | grep -q '"cargo"'; then return 0; fi
   sleep 1
 done
 systemctl status "$svc" --no-pager || true
 return 1
}
check_service
for path in cargo/sat500-p10.html motion/sat500-p10.html photos/drawings/sheet-09.jpeg photos/drawings/sheet-40.png; do
 curl -fsS --noproxy '*' --max-time 5 "http://127.0.0.1:$port/$path" -o /dev/null
done
mv -f "$stage" "$cfg"
systemctl reload caddy
touch "$app/.managed"
trap - ERR
echo "Резервная копия Caddyfile — $backup/Caddyfile"
echo "База — /var/lib/zubrtrail-vote/votes.sqlite"
echo "Голосование — https://$host/"
for _ in {1..20}; do
 if curl -fs --max-time 4 --resolve "$host:443:127.0.0.1" "https://$host/api/vote" | grep -q '"motion"'; then
   echo 'HTTPS и подсчёт голосов работают.'
   exit 0
 fi
 sleep 3
done
echo 'Сервис работает локально. HTTPS пока не подтверждён. Проверьте выпуск сертификата в журнале Caddy.'
exit 2
