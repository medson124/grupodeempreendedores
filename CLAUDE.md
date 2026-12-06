# Site grupodeempreendedores.com.br

Site estático (HTML + CSS + JS, sem PHP). O conteúdo fica em `fonte/conteudo.py`; as páginas são geradas por `fonte/gerar.py`.

- `python3 fonte/gerar.py` gera `site/` (o que vai para o ar).
- `python3 fonte/gerar.py --base=/grupodeempreendedores` gera `teste/` (GitHub Pages, para testar antes).
- `python3 fonte/gerar.py --previa` gera `previa/` (arquivos soltos, não vai para o Git).

Regras:
- Páginas "cheia" = preço de ancoragem (o checkout mostra cupom). Páginas "30off" = já com desconto (sem cupom). Cada página manda para o seu formulário do CRM (`crm.intermediacaologistica.com.br/f/...`). Não troque o formulário de uma página sem combinar.
- `assets/site.js` leva os utm_* da visita até o formulário do CRM (e daí ao checkout). Os botões de plano mandam `utm_content=basico|intermediario|premium`.
- Mantenha os endereços antigos que já foram divulgados (`/instagram`, `/plataforma-pro-tiktok-30off`...).

O dono não é programador: explique em português simples e mande comandos em bloco de código.
