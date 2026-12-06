#!/bin/sh
# Publica o site grupodeempreendedores.com.br na Hostinger sempre que a branch main muda.
# Roda na VPS pelo cron (a cada 2 minutos), a partir do clone em /opt/site-deploy.
# Mesmo jeito do checkout (medson124/checkout, deploy/publicar-hostinger.sh).
#
# Configuração em /etc/site-deploy.conf (não fica no GitHub):
#   HOSTINGER_HOST=...        (o mesmo do checkout)
#   HOSTINGER_PORTA=65002
#   HOSTINGER_USUARIO=u123456789
#   HOSTINGER_PASTA=domains/grupodeempreendedores.com.br/public_html
#   SITE_URL=https://grupodeempreendedores.com.br
#
# Envia só a pasta site/ (o que o fonte/gerar.py gera). Não usa --delete: arquivo que só
# existe na Hostinger fica lá. Se depois de publicar a home não responder, volta sozinho.
# Log: /var/log/site-deploy.log
. /etc/site-deploy.conf || exit 1
cd /opt/site-deploy || exit 1
exec 9>/tmp/site-deploy.lock
flock -n 9 || exit 0
LOG=/var/log/site-deploy.log
git fetch -q origin main 2>>"$LOG" || exit 1
ANTES=$(git rev-parse HEAD)
DEPOIS=$(git rev-parse origin/main)
[ "$ANTES" = "$DEPOIS" ] && [ "$1" != "--forcar" ] && exit 0
publicar() {
  rsync -rlt --checksum -e "ssh -p ${HOSTINGER_PORTA:-65002} -i /root/.ssh/hostinger -o BatchMode=yes" \
    site/ "$HOSTINGER_USUARIO@$HOSTINGER_HOST:$HOSTINGER_PASTA/" >> "$LOG" 2>&1
}
echo "$(date '+%d/%m %H:%M') publicando $(git rev-parse --short "$ANTES") -> $(git rev-parse --short "$DEPOIS"): $(git log -1 --format=%s "$DEPOIS")" >> "$LOG"
git reset -q --hard "$DEPOIS"
if publicar; then
  sleep 3
  if curl -fsL "$SITE_URL/" | grep -q 'Samuel <span>Importador'; then
    echo "$(date '+%d/%m %H:%M') OK, no ar" >> "$LOG"
    exit 0
  fi
fi
echo "$(date '+%d/%m %H:%M') FALHOU: voltando para $(git rev-parse --short "$ANTES")" >> "$LOG"
git reset -q --hard "$ANTES"
publicar
