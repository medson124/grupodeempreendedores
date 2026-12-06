"""Gera o site estático a partir de fonte/conteudo.py.

    python3 fonte/gerar.py            -> site/  (para o ar: /instagram, /plataforma-pro-...)
    python3 fonte/gerar.py --previa   -> previa/ (arquivos soltos, links .html, para testar)
"""
from __future__ import annotations

import html
import shutil
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import conteudo as C  # noqa: E402

RAIZ = Path(__file__).resolve().parent.parent
PREVIA = "--previa" in sys.argv
# --base=/grupodeempreendedores quando o site fica numa subpasta (ex.: GitHub Pages de teste).
BASE = next((a.split("=", 1)[1].rstrip("/") for a in sys.argv if a.startswith("--base=")), "")
TESTE = bool(BASE)
SAIDA = RAIZ / ("previa" if PREVIA else "docs" if TESTE else "site")
e = html.escape


def link(caminho: str, ancora: str = "") -> str:
    """Link entre páginas do próprio site."""
    if PREVIA:
        return f"{caminho or 'index'}.html{ancora}"
    return f"{BASE}/{caminho}{ancora}"


def asset(nome: str) -> str:
    return nome if PREVIA else f"{BASE}/{nome}"


def img(chave: str) -> str:
    arquivo = C.IMAGENS[chave]
    if (RAIZ / "assets" / "img" / arquivo).exists():
        return asset(f"assets/img/{arquivo}")
    return C.ZYRO + arquivo


def social(chave: str) -> str:
    """Imagem do link compartilhado (WhatsApp, redes): precisa do endereço completo."""
    u = img(chave)
    if u.startswith("http"):
        return u
    dominio = "https://medson124.github.io" if TESTE else "https://grupodeempreendedores.com.br"
    return dominio + (u if u.startswith("/") else "/" + u)


def video(chave: str, titulo: str) -> str:
    vid = C.VIDEOS[chave]
    return (f'<a class="video" href="https://www.youtube.com/watch?v={vid}" data-yt="{vid}" '
            f'aria-label="Assistir: {e(titulo)}" target="_blank" rel="noopener">'
            f'<img src="https://i.ytimg.com/vi/{vid}/hqdefault.jpg" alt="" loading="lazy">'
            f'<span class="play" aria-hidden="true"></span></a>')


def botao(texto: str, href: str, *, classe: str = "", plano: str = "", externo: bool = False,
          levar_origem: bool = True) -> str:
    attrs = [f'href="{e(href)}"', f'class="{("botao " + classe).strip()}"']
    if levar_origem:
        attrs.append("data-levar-origem")
    if plano:
        attrs.append(f'data-plano="{plano}"')
    if externo:
        attrs.append('target="_blank" rel="noopener"')
    return f"<a {' '.join(attrs)}>{e(texto)}</a>"


ICONES = {
    "Facebook": '<path d="M14 8h3V4h-3c-2.8 0-4 1.7-4 4.3V10H7v4h3v8h4v-8h3l1-4h-4V8.6c0-.4.3-.6.7-.6z"/>',
    "Instagram": '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/>'
                 '<circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.2"/>',
    "TikTok": '<path d="M15 3c.4 2.3 1.8 3.8 4 4v3.2c-1.5 0-2.9-.4-4-1.2V15a6 6 0 1 1-6-6v3.3A2.8 2.8 0 1 0 11.8 15V3z"/>',
    "YouTube": '<path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8zM10 15V9l5.2 3z"/>',
}


def rodape() -> str:
    redes = "".join(
        f'<a href="{e(u)}" target="_blank" rel="noopener" aria-label="{n}">'
        f'<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">{ICONES[n]}</svg></a>'
        for n, u in C.REDES)
    return (f'<footer class="rodape"><div class="redes">{redes}</div>'
            f'{botao("Suporte do cliente", C.SUPORTE_CLIENTE, classe="contorno", externo=True, levar_origem=False)}'
            f'<p class="copy">© 2026. Todos os direitos reservados</p></footer>')


def pagina(titulo: str, descricao: str, corpo: str, *, origem: str, imagem_social: str) -> str:
    return f"""<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
{'<meta name="robots" content="noindex">' if TESTE or PREVIA else ''}
<title>{e(titulo)}</title>
<meta name="description" content="{e(descricao)}">
<meta property="og:title" content="{e(titulo)}">
<meta property="og:description" content="{e(descricao)}">
<meta property="og:image" content="{e(imagem_social)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&family=Oswald:wght@500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{asset('assets/site.css')}">
</head>
<body data-origem="{e(origem)}" data-padrao="site">
{corpo}
<script src="{asset('assets/site.js')}"></script>
</body>
</html>
"""


# --- Home ------------------------------------------------------------------

def home(h: dict) -> str:
    corpo = f"""
<main>
<section class="home-topo" style="--fundo-img:url('{img('fundo-estrelas')}')">
  <img class="home-foto" src="{img('samuel')}" alt="Samuel Importador" width="1200" height="1600">
  <div>
    <h1 class="nome"><span>Samuel</span> <span class="destaque">Importador</span></h1>
    <p class="frase">Empresário aprende vendo empresário trabalhar.</p>
  </div>
</section>

<section class="caminhos">
  <article class="caminho">
    <h2>Quero entrar no grupo</h2>
    <p>Entre no nosso grupo de informações para participar desse grande evento!</p>
    {botao("Entrar no grupo", C.GRUPO)}
  </article>
  <article class="caminho">
    <h2>Quero ter uma loja online que vende</h2>
    <p>Comprando direto da fábrica e revendendo com margem real, sem depender de atravessador.</p>
    {botao("Conhecer a plataforma", link(h["plataforma"]))}
  </article>
  <article class="caminho">
    <h2>Já tenho empresa e quero crescer com pessoas reais</h2>
    <p>Ambiente fechado de empresários faturando R$ 10 mil a R$ 200 mil/mês, com minha atuação direta.</p>
    {botao("Conhecer a Comunidade Pro", C.COMUNIDADE)}
  </article>
</section>

<section class="gratis">
  <h2>Conteúdo gratuito</h2>
  <div class="botoes">
    {botao("Podcast É Comigo Cast", C.TELEGRAM_PODCAST, classe="contorno", externo=True, levar_origem=False)}
    {botao("Canal de cortes do Samuel Importador", C.TELEGRAM_CORTES, classe="contorno", externo=True, levar_origem=False)}
  </div>
  <p class="frase-final">Empreendedor não aprende em sala. Aprende vendo empresário real trabalhar.</p>
</section>
</main>
{rodape()}"""
    return pagina("Samuel Importador | Grupo de Empreendedores",
                  "Empresário aprende vendo empresário trabalhar. Grupo de informações, Plataforma Pró e Comunidade Pro.",
                  corpo, origem=h["origem"], imagem_social=social("samuel"))


# --- Plataforma Pró ------------------------------------------------------------

def plataforma(p: dict) -> str:
    o = {**C.OFERTAS[p["oferta"]], **{k: v for k, v in p.items() if k in ("mensal", "marca")}}
    form = C.CRM_FORM + p["form"]
    marca = o["marca"]
    full = "<li>Full do Mercado Livre</li>" if o["full_ml"] else ""
    corpo = f"""
<main>
<section class="hero">
  <img class="hero-capa" src="{img(o['capa'])}" alt="{e(marca)}" width="1009" height="585">
  <h1 class="marca">{e(marca)}</h1>
  <p class="sub">A plataforma que une você às maiores fábricas e fornecedores.</p>
  <p>Venda de forma automática todos os dias com apenas poucos cliques.</p>
  <p>Ganhe acesso aos produtos mais vendidos do Brasil, fature de R$ 5.000 a R$ 30.000 todos os meses e tenha mais tempo livre sem dor de cabeça.</p>
  {video("apresentacao", "apresentação da plataforma")}
</section>

<section class="bloco">
  <h2>Transforme seu negócio com intermediação logística completa</h2>
  <p>Já imaginou vender produtos sem se preocupar com estoque, embalagem ou envio? Com a Atravessador Pró, isso é possível! Nós conectamos empreendedores às melhores fábricas e importadores do Brasil, garantindo um processo otimizado e sem burocracia. Além disso, temos os melhores preços porque somos parte do maior grupo de compras do Brasil!</p>
  {botao("Quero obter a plataforma", "#planos", levar_origem=False)}
</section>

<section class="bloco">
  <h2 class="grande">Você vende, nós fazemos o resto!</h2>
  {video("como-funciona", "como funciona")}
  <img class="largo" src="{img('dropshipping')}" alt="Dropshipping na prática" loading="lazy">
</section>

<section class="bloco">
  <h2>A {e(marca.title())} foi desenvolvida especialmente para você que:</h2>
  <div class="tres">
    <img src="{img('para-voce-1')}" alt="" loading="lazy">
    <img src="{img('para-voce-2')}" alt="" loading="lazy">
    <img src="{img('para-voce-3')}" alt="" loading="lazy">
  </div>
</section>

<section class="bloco aviso">
  <h2>🚨 Atenção! Esta plataforma não é curso!</h2>
  <p>Nesta empresa não tem curso. Somos uma plataforma de conexão direta entre você e as fábricas.</p>
  <p>🔗 Aqui, você realmente encontra produtos com preços de fábrica e oportunidades reais de negócio. Sem enrolação, sem promessas vazias.</p>
  <p>💡 O nosso papel é encurtar o caminho entre quem quer empreender e quem realmente fabrica. Se quer comprar barato para revender e lucrar de verdade, seja bem-vindo!</p>
  <p>✅ Se o seu objetivo é pagar barato e lucrar alto na revenda, você está no lugar certo!</p>
  <p class="legenda">Gravação da última live: veja como é por dentro da nossa plataforma.</p>
  {video("live", "gravação da última live")}
</section>

<section class="bloco">
  <h2 class="grande">Comece a vender de forma 100% automática agora</h2>
  <h3>🌍 Venda de qualquer lugar do mundo: nós cuidamos do resto!</h3>
  <p>Já imaginou vender produtos direto da sua casa, sem se preocupar com estoque, embalagem ou envio? Com nossa ferramenta, você se conecta aos melhores fornecedores do Brasil e vende para todo o país enquanto a empresa cuida de tudo:</p>
  <ul class="checks">
    <li>Conexão direta com fábricas</li>
    <li>Embalagem, nota fiscal e transporte inclusos</li>
    <li>Você vende de onde quiser, sem burocracia!</li>
  </ul>
  <p class="forte">💰 Comece agora e transforme sua renda!</p>
</section>

<section class="planos" id="planos">
  <article class="plano">
    <h3>Plano Pro Básico</h3>
    <p class="preco"><small>Aquisição</small>R$ {o['basico']}<small>pagamento único</small></p>
    <p class="mensal">Mensalidade: R$ {o['mensal']} (a partir de 30 dias)</p>
    <p class="incluso">📦 O que está incluso?</p>
    <ul class="checks">
      <li>Conta em 1 marketplace (Shopee ou Mercado Livre)</li>
      <li>Subida automática de 200 produtos</li>
      <li>Uploads automáticos com títulos, fotos e descrições otimizadas</li>
      <li>Suporte básico via FAQ e e-mail (sem precisar abrir chamado)</li>
    </ul>
    {botao("Quero o Básico", form, plano="basico")}
  </article>
  <article class="plano">
    <h3>Plano Pro Intermediário</h3>
    <p class="preco"><small>Aquisição</small>R$ {o['intermediario']}<small>pagamento único, por um ano</small></p>
    <p class="incluso">📦 O que está incluso?</p>
    <ul class="checks">
      <li>{e(o['marketplaces_intermediario'])}</li>
      <li>Subida automática de 300 produtos</li>
      <li>Uploads automáticos com títulos, fotos e descrições otimizadas</li>
      <li>Suporte humanizado no WhatsApp, FAQ e e-mail (sem precisar abrir chamado)</li>
    </ul>
    {botao("Quero o Intermediário", form, plano="intermediario")}
  </article>
  <article class="plano destaque-plano">
    <h3>Plano Premium</h3>
    <p class="preco">R$ {o['premium']}<small>pagamento anual</small></p>
    <p class="incluso">📦 O que está incluso?</p>
    <ul class="checks">
      <li>Cadastro em todos os marketplaces (Shopee, Mercado Livre, SHEIN, Kwai, TikTok Shop e pedido manual)</li>
      <li>Subida automática de 400 produtos</li>
      <li>Produtos exclusivos</li>
      <li>Criação automática de títulos, fotos e descrições otimizadas</li>
      <li>Inteligência Artificial avançada</li>
      {full}
      <li>Análise profunda dos anúncios mais vendidos</li>
      <li>Otimização automática de anúncios, com troca de fotos, títulos e descrições para vender mais</li>
    </ul>
    <p class="incluso">⚡ Benefícios exclusivos</p>
    <ul class="checks">
      <li>Espaço reservado de 1 palete no galpão</li>
      <li>Monitoramento e cobrança automática dos pedidos direto com os fornecedores</li>
      <li>Suporte prioritário e direcionado no WhatsApp ou e-mail</li>
    </ul>
    {botao("Quero o Premium", form, plano="premium")}
  </article>
</section>

<section class="bloco comunicado">
  <h2>🎉 Comunicado importante!</h2>
  <p>São apenas 200 vagas com desconto para a plataforma Atravessador Pró.</p>
  <p>Depois que todas forem preenchidas, o grupo será fechado novamente e ninguém mais poderá entrar.</p>
  <p>Se você quer lucrar como atravessador e garantir seu lugar, essa pode ser sua última chance!</p>
  <p class="forte">⏳ Vagas limitadas: não deixe para depois!</p>
  {botao("Garanta a sua agora", "#planos", levar_origem=False)}
</section>

<section class="bloco">
  <h2>⏳ Não deixe para amanhã o que pode mudar sua vida hoje.</h2>
  <p>A diferença entre quem chega lá e quem fica parado é agir agora. Esperar o momento perfeito só faz você perder tempo, oportunidade e dinheiro.</p>
  <p>👉 Oportunidade não espera. As vagas são limitadas.</p>
  <p>Você já sabe o que precisa fazer. Agora é só decidir se vai continuar adiando… ou vai agir hoje.</p>
  <p class="forte">🚀 Tome uma atitude agora. Seu futuro agradece.</p>
  <img class="suporte-img" src="{img('suporte')}" alt="" loading="lazy">
  {botao("Tirar dúvidas no WhatsApp", C.SUPORTE_DUVIDAS, classe="contorno", externo=True, levar_origem=False)}
</section>
</main>
{rodape()}"""
    titulo = f"{marca.title()} | Grupo de Empreendedores"
    return pagina(titulo, "Venda nos marketplaces com produtos de fábrica: nós cuidamos de estoque, embalagem, nota fiscal e envio.",
                  corpo, origem=p["origem"], imagem_social=social(o["capa"]))


def htaccess() -> str:
    linhas = ["# Gerado por fonte/gerar.py", "Options -Indexes", "DirectoryIndex index.html",
              "RewriteEngine On", "RewriteCond %{HTTPS} off",
              "RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]"]
    for velho, novo in C.REDIRECIONAR.items():
        linhas.append(f"RedirectMatch 301 ^/{velho}/?$ /{novo}")
    return "\n".join(linhas) + "\n"


def escrever(caminho: str, conteudo: str) -> None:
    if PREVIA:
        destino = SAIDA / f"{caminho or 'index'}.html"
    else:
        destino = SAIDA / caminho / "index.html" if caminho else SAIDA / "index.html"
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(conteudo, encoding="utf-8")


def main() -> None:
    if SAIDA.exists():
        shutil.rmtree(SAIDA)
    SAIDA.mkdir()
    shutil.copytree(RAIZ / "assets", SAIDA / "assets")
    for h in C.HOMES:
        escrever(h["caminho"], home(h))
    for p in C.PLATAFORMAS:
        escrever(p["caminho"], plataforma(p))
    if TESTE:
        (SAIDA / ".nojekyll").write_text("")
    if not PREVIA and not TESTE:
        (SAIDA / ".htaccess").write_text(htaccess(), encoding="utf-8")
    n = len(C.HOMES) + len(C.PLATAFORMAS)
    print(f"{n} páginas em {SAIDA.relative_to(RAIZ)}/")


if __name__ == "__main__":
    main()
