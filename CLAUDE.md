# Site grupodeempreendedores.com.br

Site estático (HTML + CSS + JS, sem PHP). O conteúdo fica em `fonte/conteudo.py`; as páginas são geradas por `fonte/gerar.py`.

- `python3 fonte/gerar.py` gera `site/` (o que vai para o ar).
- `python3 fonte/gerar.py --base=/grupodeempreendedores` gera `docs/` (GitHub Pages, para testar antes).
- `python3 fonte/gerar.py --previa` gera `previa/` (arquivos soltos, não vai para o Git).

Como vai para o ar:
- Tudo que entra na `main` vai para o ar sozinho em até 2 minutos: a VPS (187.127.25.216) roda `deploy/publicar-hostinger.sh` pelo cron e envia a pasta `site/` para a Hostinger (`domains/grupodeempreendedores.com.br/public_html`). Log: `/var/log/site-deploy.log` na VPS. Por isso, rode `python3 fonte/gerar.py` (e o `--base=/grupodeempreendedores`) antes de cada commit.
- Nunca edite pelo Gerenciador de arquivos da Hostinger: a próxima publicação sobrescreve.
- A capa da plataforma ainda vem do construtor antigo (assets.zyrosite.com): não apague o site antigo do construtor até copiá-la para `assets/img`.

Regras:
- Páginas "cheia" = preço de ancoragem (o checkout mostra cupom). Páginas "30off" = já com desconto (sem cupom). Cada página manda para o seu formulário do CRM (`crm.intermediacaologistica.com.br/f/...`). Não troque o formulário de uma página sem combinar.
- `assets/site.js` leva os utm_* da visita até o formulário do CRM (e daí ao checkout). Os botões de plano mandam `utm_content=basico|intermediario|premium`.
- Mantenha os endereços antigos que já foram divulgados (`/instagram`, `/plataforma-pro-tiktok-30off`...).

O dono não é programador: explique em português simples e mande comandos em bloco de código.
