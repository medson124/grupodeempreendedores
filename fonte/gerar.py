"""Gera o site estático a partir de fonte/conteudo.py.

    python3 fonte/gerar.py                              -> site/  (para o ar)
    python3 fonte/gerar.py --base=/grupodeempreendedores -> docs/  (GitHub Pages de teste)
    python3 fonte/gerar.py --previa                     -> previa/ (arquivos soltos, links .html)
"""
from __future__ import annotations

import html
import re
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


def versionado(nome: str) -> str:
    """CSS/JS com ?v=<pedaço do conteúdo>: mudou o arquivo, o navegador baixa de novo
    (sem isso ele junta a página nova com o estilo velho guardado)."""
    import hashlib
    v = hashlib.sha1((RAIZ / nome).read_bytes()).hexdigest()[:8]
    return f"{asset(nome)}?v={v}"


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


def video(chave: str, titulo: str, auto: bool = False) -> str:
    vid = C.VIDEOS[chave]
    auto_attr = ' data-auto="1"' if auto else ""
    return (f'<a class="video" href="#" role="button" data-yt="{vid}"{auto_attr} '
            f'aria-label="Assistir: {e(titulo)}">'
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

# Desenhos simples (traço) para o "como funciona".
PASSOS_ICONE = {
    "fabrica": '<path d="M3 21V10l6 4V10l6 4V6h6v15z"/><path d="M7 21v-3h3v3M14 21v-3h3v3"/>',
    "loja": '<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9h16v2a3 3 0 0 1-5.3 2 3 3 0 0 1-5.4 0A3 3 0 0 1 4 11z"/><path d="M5 13v8h14v-8"/>',
    "caixa": '<path d="M3 7l9-4 9 4-9 4z"/><path d="M3 7v10l9 4 9-4V7"/><path d="M12 11v10"/>',
    "raio": '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    "moeda": '<circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .8-3 2s1.3 1.7 3 2 3 .8 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.5M12 6.5v11"/>',
    "carteira": '<path d="M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 7l12-4v4"/><path d="M16 13.5h2"/>',
    "caminhao": '<path d="M2 6h11v10H2zM13 10h5l3 3v3h-8z"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
}


def icone(nome: str) -> str:
    return (f'<svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.6" '
            f'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{PASSOS_ICONE[nome]}</svg>')


def topo(destino_botao: str = "", texto_botao: str = "", *, externo: bool = False, extra: str = "") -> str:
    b = botao(texto_botao, destino_botao, classe="pequeno", externo=externo, levar_origem=False) if destino_botao else ""
    if extra:
        b = f'<nav class="topo-acoes">{extra}{b}</nav>'

    return (f'<header class="topo"><a class="marca-topo" href="{link("")}" data-levar-origem>'
            f'Samuel <span>Importador</span></a>{b}</header>')


def rodape() -> str:
    redes = "".join(
        f'<a href="{e(u)}" target="_blank" rel="noopener" aria-label="{n}">'
        f'<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">{ICONES[n]}</svg></a>'
        for n, u in C.REDES)
    return (f'<footer class="rodape"><div class="faixa rodape-dentro">'
            f'<div><p class="marca-topo">Samuel <span>Importador</span></p>'
            f'<p class="miudo">© 2026. Todos os direitos reservados.</p></div>'
            f'<div class="redes">{redes}</div>'
            f'{botao("Suporte do cliente", C.SUPORTE_CLIENTE, classe="contorno pequeno", externo=True, levar_origem=False)}'
            f'</div></footer>')


def pagina(titulo: str, descricao: str, corpo: str, *, origem: str, imagem_social: str, historia: str = "") -> str:
    extra_js = f'<script src="{versionado("assets/simulador.js")}"></script>' if "data-simulador" in corpo else ""
    return f"""<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
{'<meta name="robots" content="noindex">' if TESTE or PREVIA else ''}
<title>{e(titulo)}</title>
<meta name="description" content="{e(descricao)}">
<meta name="theme-color" content="#0b0f14">
<meta property="og:title" content="{e(titulo)}">
<meta property="og:description" content="{e(descricao)}">
<meta property="og:image" content="{e(imagem_social)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{versionado('assets/site.css')}">
</head>
<body data-origem="{e(origem)}" data-padrao="site"{f' data-historia="{e(historia)}"' if historia else ""}>
{corpo}
<script src="{versionado('assets/site.js')}"></script>
{extra_js}
</body>
</html>
"""


# --- Home ------------------------------------------------------------------

def livro_bloco(h: dict) -> str:
    """Seção do livro na home (12/12/2026), com o texto do Samuel. Na /instagram (link da bio) o botão
    leva para a página de vendas /livro; nas outras compra direto e tem o link "Conhecer o livro"."""
    texto = f"""<p class="selo">O livro</p>
    <h2>Do Zero ao Improvável</h2>
    <p class="lead">Do menino mais pobre da cidade ao improvável milionário. A história completa do Samuel, com as decisões que podem mudar a sua vida. Livro digital + audiolivro narrado.</p>
    <p class="livro-preco">R$ {C.LIVRO_PRECO}</p>"""
    if h["origem"] == "instagram":
        return texto + f"""
    <div class="botoes">{botao("Quero o livro", link("livro") + "?utm_source=ig&utm_medium=bio&utm_content=livro", classe="ir-livro", levar_origem=False)}</div>"""
    fonte = h["origem"] or "site"
    return texto + f"""
    <div class="botoes">{botao("Quero o livro", C.LIVRO_CHECKOUT + "?utm_source=" + fonte + "&utm_medium=home&utm_content=livro", classe="ir-livro", externo=True)}
      <a class="livro-saber" href="{link("livro")}?utm_source={fonte}&amp;utm_medium=home&amp;utm_content=conhecer-livro">Conhecer o livro</a></div>"""


def home(h: dict) -> str:
    plataforma = link(h["plataforma"])
    # Outros serviços (Comunidade, Network) voltam quando existirem: "ativo" em C.CAMINHOS.
    extras = [c for c in C.CAMINHOS if c.get("ativo", True) and c["destino"] != "plataforma"]
    extras_html = ""
    if extras:
        itens = "".join(
            f'<li class="caminho"><div><h2>{e(c["titulo"])}</h2><p>{e(c["texto"])}</p></div>'
            f'{botao(c["botao"], getattr(C, c["destino"]), classe="contorno")}</li>' for c in extras)
        extras_html = f'<section class="faixa"><h2>Outros caminhos</h2><ul class="caminhos">{itens}</ul></section>'
    reels_html = ""
    if C.REELS_HISTORIA:
        reels_html = (f'<a class="reels" href="https://www.instagram.com/reel/{C.REELS_HISTORIA}/" data-ig="{C.REELS_HISTORIA}" '
                      f'target="_blank" rel="noopener" aria-label="Assistir: como tudo começou"><span class="play" aria-hidden="true"></span>'
                      f'<span class="reels-texto"><strong>Assista: como tudo começou</strong>O Samuel conta a história</span></a>')
    numeros = "".join(f"<li><strong>{e(n)}</strong>{e(t)}</li>" for n, t in C.NUMEROS)
    corpo = f"""
{topo()}  
<main>
<section class="faixa home-hero">
  <div class="home-texto">
    <h1>Você vende. Nós fazemos o resto.</h1>
    <p class="lead"><strong>Sua loja online com preço de fábrica</strong>, mesmo sem nunca ter vendido. Estoque, embalagem, nota fiscal e envio dos produtos ficam por nossa conta.</p>
    <p class="nao-curso">Não é curso nem mentoria: é uma estrutura de verdade, com galpão, estoque e equipe.</p>
    <div class="botoes">
      {botao("Conhecer a Plataforma Pró", plataforma, classe="ir-plataforma")}
    </div>
  </div>
  <figure class="home-foto">
    <img src="{img('samuel')}" alt="Samuel Importador" width="1200" height="1600">
    <figcaption><strong>Samuel Importador</strong>Empresário e importador</figcaption>
  </figure>
</section>

<section class="numeros-faixa"><ul class="faixa numeros">{numeros}</ul></section>

<section class="faixa quem-e">
  <div>
    <p class="selo">Quem é o Samuel</p>
    <h2>Do zero à fábrica</h2>
    {reels_html}
  </div>
  <div>
    <p class="lead">Em 2016, o Samuel prestava serviços para uma loja que comprava direto da fábrica e viu essa loja virar uma grande empresa. Em 2020, na pandemia, perdeu tudo e foi atrás de quem fabricava. Foi aí que entendeu o que trava a maioria das pessoas: a fábrica tem o preço, mas só vende em grande volume.</p>
    <details class="historia">
      <summary>Ler a história completa</summary>
      <p>Em 2020, na pandemia, ele perdeu o único cliente que tinha. Vendeu a caminhonete e a casa para pagar os 20 funcionários e recomeçou do zero, sem fornecedor e sem crédito. Em vez de desistir, foi atrás de quem fabricava.</p>
      <p>Por indicação de um desconhecido, chegou a uma fábrica em São Paulo e aprendeu a comprar direto. Descobriu que um produto vendido por R$ 10 mil custava R$ 2.800 na fábrica, e prometeu a si mesmo que, se dominasse esse caminho, abriria a porta para outras pessoas.</p>
      <p>Começou a mostrar na internet como trabalhava, e muita gente quis fazer o mesmo. Mas as fábricas só vendem em grande volume, e ter estoque e operação própria está fora do alcance de quem está começando. Então ele montou a estrutura: galpão, estoque, compra direto da fábrica e uma equipe que faz a operação.</p>
    </details>
    <blockquote class="frase">“Quem está começando não precisa de mais conteúdo, precisa de acesso. Por isso criei a plataforma: para que qualquer pessoa tenha preço de fábrica, mesmo vendendo uma única unidade.”</blockquote>
  </div>
</section>

<section class="faixa galpao-real">
  <figure class="galpao-foto">
    <img src="{img('galpao')}" alt="Samuel no mezanino de um dos galpões, com o estoque ao fundo" width="960" height="1280" loading="lazy">
  </figure>
  <div>
    <p class="selo">Quem somos</p>
    <h2>A estrutura por trás de cada venda</h2>
    <p class="lead">Dos nossos galpões em São Paulo saem, todos os dias, os pedidos dos lojistas que vendem com a Plataforma Pró. Compramos direto das fábricas, guardamos o estoque, embalamos, emitimos a nota e enviamos para o cliente final em todo o Brasil.</p>
    <ul class="checks grandes">
      <li>Produtos direto da fábrica, com preço de fábrica</li>
      <li>Estoque, embalagem, nota fiscal e envio com a nossa equipe</li>
      <li>Lojistas em todo o Brasil e também fora dele</li>
      <li>Quem é usuário pode visitar os galpões</li>
    </ul>
  </div>
</section>

<section class="faixa-clara"><div class="faixa final">
  <div>
    <h2>Quer vender online com preço de fábrica?</h2>
    <p>Conheça a Plataforma Pró: você vende, e o nosso time faz o resto.</p>
  </div>
  <div class="botoes">{botao("Conhecer a Plataforma Pró", plataforma, classe="ir-plataforma")}</div>
</div></section>
<section class="faixa livro-home" id="livro">
  <figure class="livro-capa">
    <img src="{img('livro')}" alt="Capa do livro Do Zero ao Improvável, de Samuel Araujo" width="640" height="1024" loading="lazy">
  </figure>
  <div>
{livro_bloco(h)}
  </div>
</section>

<section class="faixa grupo-aberto">
  <div>
    <h2>Ainda não é o momento?</h2>
    <p>Entre no grupo e seja o primeiro a saber quando abrirem novas vagas, antes de todo mundo.</p>
  </div>
  {botao("Entrar no grupo", C.GRUPO, classe="contorno", externo=True)}
</section>
{extras_html}
</main>
{rodape()}"""
    return pagina("Samuel Importador | Grupo de Empreendedores",
                  "Empresário aprende vendo empresário trabalhar. Plataforma Pró, Comunidade Pro, grupos de network e eventos.",
                  corpo, origem=h["origem"], imagem_social=social("samuel"))


# --- Plataforma Pró ------------------------------------------------------------

def reais(texto: str) -> int:
    """'1.497,00' -> 1497"""
    return int(texto.split(",")[0].replace(".", ""))


def fmt(valor: int) -> str:
    return f"R$ {valor:,.0f}".replace(",", ".")


def quiz(o: dict, form: str, links: dict | None = None) -> str:
    links = links or {}
    total = {k: reais(o[k]) + C.GIRO[k] for k in ("basico", "intermediario", "premium")}
    nomes = {"basico": "Básico", "intermediario": "Intermediário", "premium": "Premium"}
    planos = "".join(
        f'<template data-plano-info="{k}" data-nome="{nomes[k]}" data-total="{fmt(total[k])}" '
        f'data-preco="R$ {o[k]}" data-giro="{fmt(C.GIRO[k])}" data-lojas="{C.LOJAS[k]}" data-link="{e(links.get(k, ""))}"></template>'
        for k in total)
    return f"""
  <form class="quiz" data-form="{e(form)}">
    {planos}
    <fieldset>
      <legend><span>1</span> Quanto você pode investir no total, contando o plano e o capital de giro para os primeiros pedidos?</legend>
      <p class="quiz-nota">Com o plano Básico e {fmt(C.GIRO['basico'])} de giro (cerca de {fmt(total['basico'])} no total) você já começa. O giro roda várias vezes no mês, porque o marketplace libera o dinheiro em cerca de 10 dias depois da venda (na Shopee, cerca de 8; no Mercado Livre, cerca de 13).</p>
      <label><input type="radio" name="dinheiro" value="basico" required> De {fmt(total['basico'])} a {fmt(total['intermediario'] - 1)}</label>
      <label><input type="radio" name="dinheiro" value="intermediario"> De {fmt(total['intermediario'])} a {fmt(total['premium'] - 1)}</label>
      <label><input type="radio" name="dinheiro" value="premium"> {fmt(total['premium'])} ou mais</label>
    </fieldset>
    <fieldset>
      <legend><span>2</span> Quanto tempo por dia você tem para cuidar da loja?</legend>
      <label><input type="radio" name="tempo" value="premium" required> Quase nenhum: quero que o time faça tudo por mim</label>
      <label><input type="radio" name="tempo" value="intermediario"> Umas 2 horas por dia</label>
      <label><input type="radio" name="tempo" value="basico"> Tenho tempo e gosto de colocar a mão na massa</label>
    </fieldset>
    <fieldset>
      <legend><span>3</span> Em quantos marketplaces você quer vender?</legend>
      <label><input type="radio" name="lojas" value="basico" required> Em 1, para começar (Shopee ou Mercado Livre)</label>
      <label><input type="radio" name="lojas" value="intermediario"> Em 2</label>
      <label><input type="radio" name="lojas" value="premium"> Em 3 ou 4, com Full e pedido manual</label>
    </fieldset>
    <button type="submit" class="botao">Ver o meu plano</button>
    <div class="quiz-resultado" role="status" aria-live="polite" hidden></div>
  </form>
"""


def giro(sufixo: str, com_video: bool = False) -> str:
    """Calculadora: quanto o caixa para produtos gira em vendas por mês (06/12/2026)."""
    lo, hi = C.GIRO_VEZES
    chips = "".join(
        f'<button type="button" data-giro-v="{v}"{" aria-pressed=\"true\"" if v == 2000 else ""}>R$ {v // 1000} mil</button>'
        for v in C.GIRO_OPCOES)
    lado = (f'<aside class="giro-video"><p class="giro-pergunta">Assista: como funciona o giro</p>'
            f'{video("giro", "como funciona o giro")}</aside>') if com_video else ""
    ancora = ' id="simulador"' if com_video else ""
    return f"""<details class="giro{' com-video' if com_video else ''}"{ancora} data-calc-giro data-lo="{lo}" data-hi="{hi}">
  <summary><span class="botao contorno">Simular o meu giro e o meu lucro</span><span class="giro-dica">Veja quanto o seu caixa para produtos gira em vendas no mês, quanto sobra de lucro e por que margem de lucro é diferente de giro.</span></summary>
  <div class="giro-corpo">
  <div class="giro-caixa">
    <p class="giro-pergunta">Quanto você tem de caixa para comprar produtos?</p>
    <div class="giro-chips">{chips}</div>
    <label class="giro-outro" for="giro-valor-{sufixo}">Outro valor: R$ <input id="giro-valor-{sufixo}" type="number" min="100" step="100" inputmode="numeric" value="2000"></label>
    <div class="giro-barras" aria-hidden="true">
      <div><span>Seu caixa</span><i class="giro-b-caixa"></i></div>
      <div><span>Giro no mês</span><i class="giro-b-mes"></i></div>
    </div>
    <p class="giro-resultado" role="status" aria-live="polite">Com <strong>R$ 2.000</strong> de caixa, você gira de <strong>R$ 7.000 a R$ 8.000</strong> em vendas por mês, com a loja em processo de escala.</p>
    <div class="giro-lucros">
      <p class="giro-pergunta">E quanto sobra de lucro no fim do mês?</p>
      <p class="giro-sub">Escolha a sua margem de lucro por venda:</p>
      <div class="giro-chips giro-margens">{"".join(f'<button type="button" data-margem="{m}" aria-pressed="{str(m == C.GIRO_MARGEM_PADRAO).lower()}">{m}%</button>' for m in C.GIRO_MARGENS)}</div>
      <ul class="giro-duas" role="status" aria-live="polite">
        <li><span><strong>Margem do produto</strong>o que você ganha em cada venda</span><b><span class="giro-m">{C.GIRO_MARGEM_PADRAO}%</span><small class="giro-por100">R$ {C.GIRO_MARGEM_PADRAO} a cada R$ 100 vendidos</small></b></li>
        <li><span><strong>Margem do giro no mês</strong>a mesma margem repetida a cada volta do dinheiro</span><b><span class="giro-lucro">—</span><small>de lucro no mês</small></b></li>
      </ul>
      <p class="giro-sub giro-media">Na média, os sellers da plataforma ganham cerca de 9% por venda, depois das taxas do marketplace, do frete e do custo do produto (antes do imposto e do plano).</p>
      <p class="aviso-vendas"><strong>Importante: as vendas dependem 100% dos marketplaces.</strong> Quem traz o cliente e faz a venda acontecer são os marketplaces (Shopee, Mercado Livre, TikTok Shop e outros). A nossa empresa realiza apenas os envios e os serviços: produto, estoque, embalagem, nota fiscal e envio. Não garantimos quantidade de vendas nem lucro. Os valores acima são só uma simulação.</p>
    </div>
    <div class="giro-explica">
      <p><strong>Margem de lucro não é a mesma coisa que giro.</strong> A margem de lucro é quanto você ganha em cada venda. O giro é quantas vezes o mesmo dinheiro volta para o seu caixa no mês.</p>
      <p>Como o mesmo dinheiro gira cerca de 3 vezes ou mais no mês, a margem de cada venda se repete a cada volta. Por isso uma margem de 10% por venda pode render bem mais do que 10% sobre o seu caixa no fim do mês.</p>
    </div>
    <p class="miudo">Simulação com a loja em processo de escala, e não no primeiro mês de loja nova. No começo, a loja nova tende a vender menos, até as plataformas conhecerem a sua loja e terem confiança de que você trabalha corretamente. Quando a loja é trabalhada do jeito certo, os marketplaces tendem a aumentar as vendas mês a mês, e muitas vezes elas chegam a dobrar de um mês para o outro, até a loja escalar. Quanto tempo isso leva depende de quantas lojas você tem e de quais marketplaces usa, porque cada um funciona de um jeito. O marketplace libera o dinheiro em cerca de 10 dias depois da venda (na Shopee, cerca de 8; no Mercado Livre, cerca de 13), e o mesmo dinheiro volta para comprar produtos várias vezes no mês. As vendas dependem da demanda dos marketplaces: são eles que trazem os clientes. A nossa empresa é responsável pelo produto e pelo envio, não pela quantidade de vendas. Não é promessa de ganho.</p>
  </div>
  {lado}
  </div>
</details>"""


def simulador(sufixo: str = "") -> str:
    """Simulador de subida de anúncios (08/12/2026, dono): a tela do Sistema Pró por dentro
    (menu ao lado, catálogo, "Publicar produto" com a prévia no celular), com produtos reais do
    catálogo e as contas de cada marketplace iguais às do sistema. A tela é montada por
    assets/simulador.js; os dados vão em #simulador-dados."""
    return f"""
<section class="faixa simulador" id="simule-anuncio{sufixo}" data-simulador aria-labelledby="sim-h{sufixo}">
  <div class="sim-cabeca">
    <div>
      <p class="selo">Simulador · escolha um produto e veja como nosso sistema trabalha</p>
      <h2 id="sim-h{sufixo}">Simule como realizar um anúncio dentro da sua loja</h2>
    </div>
    <p class="lead">Em <strong>até 3 minutos</strong> o seu anúncio está no ar. O Sistema Pró é uma ferramenta completa, feita para marketplace por um grupo de <strong>mais de 6.600 lojas</strong>. Título, fotos, descrição, preço, oferta relâmpago e cupom: <strong>todo o trabalho de precificação e de desconto é do sistema</strong>. Você só escolhe o produto.</p>
  </div>
  <p class="sim-missao">Esse sistema foi criado para <strong>quem nunca vendeu online</strong> conseguir realizar todas as etapas de forma simples e funcional. <span>Um sistema que simplifica a sua vida.</span></p>
  <div class="sp-entrada" data-entrada>
    <div class="sp-entrada-txt">
      <p class="sp-entrada-selo">Simulação do Sistema Pró</p>
      <h3>Veja o sistema por dentro, do jeito que o seller vê no celular</h3>
      <p>Escolha um produto, publique o anúncio, coloque saldo e pague pedidos. Nada é publicado de verdade.</p>
      <button type="button" class="botao" data-entrar>Entrar na simulação</button>
    </div>
    <div class="sp-entrada-tela" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
  </div>
  <div class="sp-palco" data-palco hidden>
    <div class="sp-palco-topo"><span>Simulação do Sistema Pró</span><button type="button" data-sair>Sair da simulação ✕</button></div>
    <div class="sp-app" data-app>
      <noscript><p class="sp-sem-js">Abra esta página com o JavaScript ligado para usar o simulador.</p></noscript>
    </div>
    <div class="sp-palco-fim"><button type="button" class="botao" data-sair>Sair da simulação</button></div>
  </div>
  <p class="miudo sim-nota">Simulação: a tela é igual à do Sistema Pró, com produtos e fotos do catálogo real. Os custos e preços são ilustrativos; os valores reais aparecem dentro do sistema. Os 5 primeiros produtos estão liberados para testar; o valor dos demais fica disponível apenas para usuários. As contas usam as tabelas de taxas que o sistema usa (loja CNPJ, Mercado Livre Clássico). Nada é publicado de verdade.</p>
  <div class="botoes sim-fim">{botao("Quero o sistema trabalhando para mim", "#planos", levar_origem=False)}</div>
</section>
"""


def simulador_dados() -> str:
    import json
    # O custo real nunca vai para a página: cada produto leva só o custo ilustrativo.
    produtos = [{**x, "custo": C.SIMULADOR_CUSTO_EXEMPLO[x["id"]]} for x in C.SIMULADOR]
    return json.dumps({"produtos": produtos, "vitrine": C.SIMULADOR_VITRINE, "midia": C.MIDIA_SISTEMA,
                       "desconto": 0,
                       "margem": C.SIMULADOR_MARGEM_PADRAO}, ensure_ascii=False).replace("</", "<\\/")


def fmt_rs(v: float) -> str:
    return "R$ " + f"{v:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


def cena_galpao() -> str:
    """Desenho animado do galpão (12/12/2026): estantes com caixas coloridas, esteira com a NF-e e o
    caminhão saindo para os marketplaces. Vem do Sistema Pró (landing), em versão colorida."""
    svg = (RAIZ / "fonte" / "cena_galpao.svg").read_text(encoding="utf-8")
    return (f'<link rel="stylesheet" href="{versionado("assets/cena-galpao.css")}">'
            f'<div class="cg cg-cena-fundo plat-cena" data-cena-galpao><div class="cg-palco" aria-hidden="true">{svg}</div></div>'
            f'<script src="{versionado("assets/cena-galpao.js")}" defer></script>')


def plataforma(p: dict) -> str:
    o = {**C.OFERTAS[p["oferta"]], **{k: v for k, v in p.items() if k in ("mensal", "marca", "mensal_de")}}
    direto = p.get("direto") or {}
    form = C.CRM_FORM + p["form"]
    destino = {k: direto.get(k) or form for k in ("basico", "intermediario", "premium")}
    if direto:
        qualifica_txt = ("<strong>Condição do lançamento: 30% de desconto.</strong> Vagas limitadas: "
                         "escolha o seu plano e garanta a sua vaga direto no pagamento.")
        aplicacao_txt = ("<strong>Condição exclusiva do lançamento.</strong> Escolha o plano e vá direto "
                         "para o pagamento, já com o desconto. Vagas limitadas.")
    else:
        qualifica_txt = ("<strong>Vagas limitadas: entrada por qualificação.</strong> Preencha o formulário "
                         "e descubra na hora se o seu perfil se qualifica.")
        aplicacao_txt = ("<strong>A entrada é por qualificação.</strong> Escolha o plano e preencha o "
                         "formulário: a nossa equipe analisa as suas respostas e você descobre na hora se o "
                         "seu perfil se qualifica para participar.")
    nome = o["marca"].title()
    full = "<li><strong>Full do Mercado Livre e Turbo da Shopee</strong></li>" if o["full_ml"] else ""
    passos = [
        ("loja", "Sua loja nos marketplaces", "No Básico e no Intermediário, você cria a sua loja com o passo a passo do sistema. No Premium, nossa equipe cria e configura para você."),
        ("fabrica", "Produtos já validados", "No sistema, os produtos já vêm separados por nicho, testados e validados. É só clicar."),
        ("raio", "Anúncios no automático", "Os anúncios sobem sozinhos todos os dias, com título, fotos, descrição e as estratégias de venda."),
        ("moeda", "Vendeu, paga o custo de fábrica", "Quando sai uma venda, você paga só o valor de custo do produto na fábrica."),
        ("caminhao", "A gente embala e envia", "Nossa equipe embala e envia direto para o seu cliente, com nota fiscal."),
        ("carteira", "Você recebe com a sua margem", "Assim que o cliente recebe o produto, o valor cai na sua loja com a sua margem de lucro."),
    ]
    def item(nome: str, selo: str = "") -> str:
        logo = C.LOGOS.get(nome)
        if logo:
            src = logo if logo.startswith("http") else asset("assets/img/logos/" + logo)
            return f'<li class="com-logo"><img src="{e(src)}" alt="{e(nome)}" height="36"></li>'
        s_ = f' <small>{e(selo)}</small>' if selo else ""
        return f"<li>{e(nome)}{s_}</li>"
    principais = C.MARKETPLACES[:C.MARKETPLACES_NA_FAIXA]
    outros = C.MARKETPLACES[C.MARKETPLACES_NA_FAIXA:]

    def esteira(nomes: list[str], botao_html: str, classe: str, escondida: bool) -> str:
        itens = "".join(item(m) for m in nomes) + f'<li class="mais">{botao_html}</li>'
        h = " hidden" if escondida else ""
        # A lista vai duas vezes para a faixa girar sem emenda; a cópia é escondida dos leitores de tela.
        return (f'<div class="esteira {classe}"{h}><ul class="esteira-trilho">{itens}</ul>'
                f'<ul class="esteira-trilho" aria-hidden="true">{itens}</ul></div>')

    chips = (esteira(principais, f'<button type="button" data-mk="outros">+ {len(outros)} marketplaces</button>', "mk-principais", False)
             + esteira(outros, '<button type="button" data-mk="principais">Ver os principais</button>', "mk-outros", True))
    quiz_html = quiz(o, form, direto)

    def duvida(d: tuple) -> str:
        q, r, *resto = d
        vid = resto[0] if resto else ""
        acao = resto[1] if len(resto) > 1 else None
        extra = ""
        if acao and acao[0] == "__quiz__":
            extra += quiz_html
        elif acao and acao[0] == "__simulador__":
            extra += simulador("-duvida").replace('class="faixa simulador"', 'class="simulador simulador-dentro"')
        elif acao and acao[0] == "__giro__":
            extra += giro("duvida")
        elif acao:
            extra += botao(acao[0], acao[1], classe="contorno pequeno", externo=acao[1].startswith("http"),
                           levar_origem=acao[1].startswith(C.CRM_FORM))
        if vid:
            extra += (f'<a class="video" href="#" role="button" data-yt="{vid}" '
                     f'aria-label="Assistir: {e(q)}">'
                     f'<img src="https://i.ytimg.com/vi/{vid}/hqdefault.jpg" alt="" loading="lazy">'
                     f'<span class="play" aria-hidden="true"></span></a>')
        selo = '<span class="tem-video">vídeo</span>' if vid else ""
        return f'<details><summary><span>{e(q)} {selo}</span></summary><p>{e(r)}</p>{extra}</details>'
    duvidas = "".join(duvida(d) for d in C.DUVIDAS if not (direto and d[0] == "Qualquer pessoa pode entrar?"))
    dores_html = "".join(
        f'<li><h3>{e(d)}</h3><p>{e(r)}</p></li>' for d, r in C.DORES)
    comparar_html = "".join(
        f'<tr><th scope="row">{e(a)}</th><td>{e(b)}</td><td>{e(c)}</td></tr>' for a, b, c in C.COMPARAR)
    time_faz = "".join(f"<li>{e(x)}</li>" for x in C.TIME_FAZ)
    voce_faz = "".join(f"<li>{e(x)}</li>" for x in C.VOCE_FAZ)
    objecoes_html = "".join(
        f'<li><strong>{e(q)}</strong><span>{e(r)}</span></li>' for q, r in C.OBJECOES)
    passos_html = "".join(
        f'<li><span class="passo-icone">{icone(i)}</span><h3>{e(t)}</h3><p>{e(d)}</p></li>' for i, t, d in passos)
    corpo = f"""
{topo("#planos", "Ver planos", extra='<a class="topo-link" href="#simule-anuncio"><span class="so-pc">Simule um anúncio</span><span class="so-cel">Simular</span></a>')}
<main>
<section class="faixa plat-hero">
  <div class="plat-texto">
    <p class="selo">{e(nome)}</p>
    <h1>Você vende. Nós fazemos o resto.</h1>
    <p class="lead">Venda os produtos mais baratos do Brasil, com <strong>preço de fábrica mesmo vendendo 1 unidade</strong>. Anúncios, estoque, embalagem, nota fiscal e envio: o nosso time faz tudo, enquanto você vive a sua vida.</p>
    <p class="ferramenta">Não é curso. Não é mentoria. <strong>É uma ferramenta que trabalha por você.</strong></p>
    <p class="qualifica"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><span>{qualifica_txt}</span></p>
    <ul class="fatos">
      <li><strong>Preço de fábrica</strong>Mesmo comprando 1 unidade</li>
      <li><strong>Sem estoque parado</strong>Você só paga o produto depois que vende</li>
      <li><strong>Zero trabalho braçal</strong>Nosso time embala, emite a nota e envia</li>
    </ul>
  </div>
  {cena_galpao()}
  <ol class="plat-passos" aria-label="Como funciona">
    <li><b>1</b>Você vende pelo celular</li>
    <li><b>2</b>Paga só o que vendeu</li>
    <li><b>3</b>Separamos no galpão</li>
    <li><b>4</b>Embalamos + nota fiscal</li>
    <li><b>5</b>Sai para o seu cliente</li>
  </ol>
</section>

<section class="oferta">
  <div class="faixa oferta-dentro">
    <p class="oferta-titulo"><span>Fature de</span> <strong><span class="junto">R$&nbsp;5&nbsp;mil</span> a <span class="junto">R$&nbsp;30&nbsp;mil</span></strong> <span>todos os meses com vendas online</span></p>
    {botao("Quero começar", "#planos", levar_origem=False)}
  </div>
</section>

<section class="faixa" id="dores">
  <h2>Por que vender online sozinho é tão difícil</h2>
  <p class="lead">Quase todo mundo que tenta trava nos mesmos pontos. A {e(nome)} foi montada para tirar cada um deles do seu caminho.</p>
  <ul class="dores">{dores_html}</ul>
</section>

<section class="faixa" id="apresentacao">
  <div class="um-video">
    <div>
      <h2>Veja a plataforma por dentro</h2>
      <p class="lead">Conheça como funciona a plataforma por dentro: os produtos por nicho, a subida automática dos anúncios e o galpão funcionando.</p>
    </div>
    {video("live", "conheça como funciona a plataforma por dentro", auto=True)}
  </div>
</section>

{simulador()}
<script type="application/json" id="simulador-dados">{simulador_dados()}</script>
<section class="faixa faixa-clara" id="preco-de-fabrica">
  <div class="grupo-compra">
    <div>
      <p class="selo">A diferença</p>
      <h2>Sozinho, você compra como varejo. No grupo, você compra como fábrica.</h2>
      <p class="lead">A fábrica só vende barato para quem compra em grande volume. Sozinho, você não tem esse volume. Aqui, milhares de lojistas compram juntos, direto da fábrica, e por isso <strong>você paga preço de fábrica mesmo vendendo uma única unidade</strong>.</p>
      <p>A demanda já existe dentro do grupo. Você não precisa comprar lote, não precisa ter estoque e não fica com dinheiro parado: quando sai uma venda, você paga só o custo daquele produto.</p>
      <figure class="escada">
        <figcaption>O mesmo produto, três preços <small>(valores ilustrativos)</small></figcaption>
        <ul>
          <li style="--w:100%"><span class="escada-quem">Como consumidor final</span><span class="escada-barra"><strong>R$ 100</strong></span></li>
          <li style="--w:50%"><span class="escada-quem">Com distribuidor</span><span class="escada-barra"><strong>R$ 50</strong></span></li>
          <li class="nosso" style="--w:20%"><span class="escada-quem">No grupo, direto da fábrica</span><span class="escada-barra"><strong>R$ 20</strong></span></li>
        </ul>
        <p class="escada-conta">Você compra a <strong>R$ 20</strong> e vende pelo preço do mercado. A diferença é a sua margem.</p>
      </figure>
    </div>
    <div class="tabela-rolar">
      <table class="comparar">
        <caption>Sozinho × na {e(nome)}</caption>
        <thead><tr><th scope="col"></th><th scope="col">Sozinho</th><th scope="col">Na {e(nome)}</th></tr></thead>
        <tbody>{comparar_html}</tbody>
      </table>
    </div>
  </div>
</section>

<section class="faixa" id="sua-vida">
  <h2>Nosso time trabalha. Você vive a sua vida.</h2>
  <div class="vida">
    <div class="vida-time">
      <h3>O que o nosso time faz por você</h3>
      <ul class="checks grandes">{time_faz}</ul>
    </div>
    <div class="vida-voce">
      <h3>O que fica com você</h3>
      <ul class="checks grandes">{voce_faz}</ul>
      <p>Tudo pelo celular, de onde você estiver.</p>
    </div>
  </div>
</section>

<section class="faixa galpao-real" id="galpao">
  <figure class="galpao-foto">
    <img src="{img('galpao')}" alt="Samuel no mezanino de um dos galpões, com o estoque ao fundo" width="960" height="1280" loading="lazy">
  </figure>
  <div>
    <p class="selo">Quem somos</p>
    <h2>A estrutura por trás de cada venda</h2>
    <p class="lead">Este é um dos nossos galpões em São Paulo. É deles que saem, todos os dias, os pedidos dos lojistas da {e(nome)}: o estoque fica com a gente, a embalagem é feita por nós e a nota fiscal sai daqui.</p>
    <ul class="checks grandes">
      <li>Galpões próprios, com estoque e equipe de expedição</li>
      <li>Empresa com CNPJ, nota fiscal em todos os pedidos</li>
    </ul>
  </div>
</section>

<section class="faixa">
  <h2>Como funciona</h2>
  <ol class="passos">{passos_html}</ol>
</section>

<section class="marketplaces">
  <div class="faixa mk-cabeca">
    <h2>Venda onde o cliente já compra</h2>
    <p>Os maiores do Brasil e mais {len(C.MARKETPLACES) - C.MARKETPLACES_NA_FAIXA}. Quantos você usa depende do plano.</p>
  </div>
  {chips}
</section>

<section class="faixa dois para-quem">
  <div>
    <h2>É para você que</h2>
    <ul class="checks grandes">
      <li>Quer os produtos mais baratos do Brasil, com preço de fábrica, sem montar estoque</li>
      <li>Quer comprar barato, direto da fábrica, e lucrar de verdade na revenda</li>
      <li>Não tem tempo para cuidar de anúncio, embalagem, nota fiscal e envio</li>
      <li>Busca resultado em escala, com produtos que já vendem</li>
    </ul>
  </div>
  <div class="nota">
    <h3>Não é curso nem mentoria. É uma ferramenta.</h3>
    <p>Você não compra aulas para depois fazer tudo sozinho. Você ganha acesso a um sistema ligado às fábricas e aos nossos galpões, que sobe os anúncios, guarda o estoque, emite a nota e envia os pedidos. As videoaulas são curtas e só ensinam a usar a ferramenta.</p>
  </div>
</section>

<section class="faixa" id="investimento">
  <h2>Antes de escolher o seu plano</h2>
  <ul class="objecoes">{objecoes_html}</ul>
  {giro("planos", com_video=True)}
</section>

<section class="faixa planos-faixa" id="planos">
  <div class="planos-cabeca">
    <h2>Planos</h2>
    <p class="aviso-vagas">{"Condição do lançamento: vagas limitadas." if direto else "As vagas são limitadas e só para quem se qualifica."}</p>
    <p class="garantia"><strong>7 dias de garantia.</strong> Entrou e não era para você? Você pode desistir em até 7 dias.</p>
  </div>
  <p class="aplicacao">{aplicacao_txt}</p>
  <div class="planos">
    <article class="plano">
      <h3>Básico</h3>
      <p class="para">Para dar o primeiro passo</p>
      <p class="preco">R$ {o['basico']}</p>
      <p class="preco-nota">{f"pagamento único + mensalidade de <s>R$ {o['mensal_de']}</s> por <strong>R$ {o['mensal']}/mês</strong>, só depois dos primeiros R$ 1.000 de lucro da sua operação" if o.get('mensal_de') else f"pagamento único + R$ {o['mensal']}/mês" + (f" (R$ {o['mensal_cupom']}/mês com o cupom de desconto)" if o.get('mensal_cupom') else "") + ", só depois que a sua operação bater R$ 1.000 de lucro"}</p>
      <ul class="checks">
        <li>Conta em 1 marketplace (Shopee ou Mercado Livre)</li>
        <li>Você cria a sua loja e nós subimos os anúncios para você</li>
        <li>200 anúncios, subindo 2 por dia automaticamente</li>
        <li>Títulos, fotos e descrições otimizados</li>
        <li>Suporte por dentro do sistema, com atendimento no WhatsApp</li>
      </ul>
      {botao("Quero o Básico", destino["basico"], classe="contorno", plano="basico")}
    </article>
    <article class="plano">
      <h3>Intermediário</h3>
      <p class="para">Para crescer mais rápido</p>
      <p class="preco">R$ {o['intermediario']}</p>
      <p class="preco-nota">pagamento único, válido por 1 ano</p>
      <ul class="checks">
        <li>{e(o['marketplaces_intermediario'])}</li>
        <li>Você cria a sua loja e nós subimos os anúncios para você</li>
        <li>400 anúncios, subindo 5 por dia em cada loja</li>
        <li>Títulos, fotos e descrições otimizados</li>
        <li><strong>Preferência na fila de suporte</strong>: atendimento por dentro do sistema, no WhatsApp</li>
      </ul>
      {botao("Quero o Intermediário", destino["intermediario"], classe="contorno", plano="intermediario")}
    </article>
    <article class="plano destaque">
      <p class="fita">Mais completo</p>
      <h3>Premium</h3>
      <p class="para">Para entrar na escala</p>
      <p class="preco">R$ {o['premium']}</p>
      <p class="preco-nota">pagamento anual</p>
      <ul class="checks">
        <li>Até 4 lojas, criadas e configuradas pela nossa equipe</li>
        <li><strong>Um funcionário dedicado dentro da empresa</strong>, que cuida das suas contas por você</li>
        <li>Todos os marketplaces: Shopee, Mercado Livre, SHEIN, Kwai e TikTok Shop</li>
        <li>Pedido manual</li>
        <li>600 anúncios, subindo 8 por dia em cada loja</li>
        <li>Produtos exclusivos</li>
        <li>Inteligência Artificial avançada nos anúncios</li>
        {full}
        <li>Análise dos anúncios mais vendidos e otimização automática</li>
        <li>Espaço reservado no galpão (1 palete)</li>
        <li>Cobrança automática dos pedidos com os fornecedores</li>
        <li><strong>Preferência na fila de suporte</strong>: você é atendido antes, por dentro do sistema, no WhatsApp</li>
      </ul>
      {botao("Quero o Premium", destino["premium"], plano="premium")}
    </article>
  </div>
</section>

<section class="faixa" id="duvidas">
  <h2>Dúvidas frequentes</h2>
  <div class="duvidas">{duvidas}</div>
</section>

<section class="faixa faixa-clara"><div class="final">
  <div>
    <h2>Ficou alguma dúvida?</h2>
    <p>Fale com a equipe no WhatsApp antes de escolher o plano.</p>
  </div>
  <div class="botoes">
    {botao("Tirar dúvidas no WhatsApp", C.SUPORTE_DUVIDAS, classe="contorno", externo=True, levar_origem=False)}
    {botao("Ver planos", "#planos", levar_origem=False)}
  </div>
</div></section>
<section class="faixa grupo-aberto">
  <div>
    <h2>Ainda não é o momento?</h2>
    <p>Entre no grupo e seja o primeiro a saber quando abrirem novas vagas, antes de todo mundo.</p>
  </div>
  {botao("Entrar no grupo", C.GRUPO, classe="contorno", externo=True)}
</section>
</main>
{rodape()}"""
    # 07/12/2026 (dono): as páginas com 30% abrem direto, sem passar pela inicial.
    # 06/12/2026 (dono): todo mundo vê a história primeiro. Quem abre a plataforma sem ter passado pela
    # página inicial da rede é levado para ela (assets/site.js), e o botão devolve para esta página.
    if p.get("ir_planos"):  # 15/12/2026: o link já abre na parte dos planos
        corpo += '<script>if(!location.hash)location.replace("#planos");</script>'
    casa = next((h for h in C.HOMES if h["origem"] == p["origem"]), C.HOMES[0])
    return pagina(f"{nome} | Samuel Importador",
                  "Venda nos marketplaces com produtos de fábrica: nós cuidamos de estoque, embalagem, nota fiscal e envio.",
                  corpo, origem=p["origem"], imagem_social=social(o["capa"]),
                  historia="" if (direto or p["oferta"] == "30off") else link(casa["caminho"]))


# --- Links só dos simuladores (08/12/2026, dono: "um link de cada parte para mandar ao cliente") ---
SIMULADOR_SISTEMA = "simulador"
SIMULADOR_MARGENS = "simulador-de-margens"


def topo_simples() -> str:
    return '<header class="topo topo-simples"><span class="marca-topo">Samuel <span>Importador</span></span></header>'


def pagina_simulador_sistema() -> str:
    corpo = f"""
{topo_simples()}
<main class="so-simulador">
<section class="simulador simulador-direto" id="simule-anuncio" data-simulador aria-label="Simulação do Sistema Pró">
  <div class="sp-palco sp-palco-direto" data-palco>
    <div class="sp-app" data-app>
      <noscript><p class="sp-sem-js">Abra esta página com o JavaScript ligado para usar o simulador.</p></noscript>
    </div>
  </div>
  <p class="miudo sim-nota">Simulação: a tela é igual à do Sistema Pró, com produtos e fotos do catálogo real. Os custos e preços são ilustrativos; os valores reais aparecem dentro do sistema. Nada é publicado de verdade.</p>
</section>
<script type="application/json" id="simulador-dados">{simulador_dados()}</script>
</main>"""
    return pagina("Simulador do Sistema Pró | Samuel Importador",
                  "Veja o Sistema Pró por dentro: escolha um produto, publique o anúncio, coloque saldo e pague pedidos.",
                  corpo, origem="", imagem_social=social("samuel"))


def pagina_simulador_margens() -> str:
    calc = giro("link").replace("<details ", "<details open ", 1)
    corpo = f"""
{topo_simples()}
<main class="so-simulador">
<section class="faixa so-margens">
  <h1 class="so-titulo">Simulador de giro e de margem</h1>
  <p class="lead">Veja quanto o seu caixa para produtos gira em vendas no mês e quanto sobra de lucro.</p>
  {calc}
</section>
</main>"""
    return pagina("Simulador de margens | Samuel Importador",
                  "Simule quanto o seu caixa gira em vendas no mês e quanto sobra de lucro.",
                  corpo, origem="", imagem_social=social("samuel"))


def pagina_grupo() -> str:
    """Grupo de Empreendedores (19/12/2026): página completa em si, como a do livro. Textos em fonte/grupo.html."""
    html = (RAIZ / "fonte" / "grupo.html").read_text(encoding="utf-8")
    html = re.sub(r"%%IMG%%([\w.-]+)", lambda m: asset(f"assets/img/{m[1]}"), html)
    return html.replace("%%FORM%%", C.CRM_FORM + C.FORM_GRUPO).replace("%%SOCIAL%%", social("samuel"))


def htaccess() -> str:
    linhas = ["# Gerado por fonte/gerar.py", "Options -Indexes", "DirectoryIndex index.html",
              "RewriteEngine On", "RewriteCond %{HTTPS} off",
              "RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]"]
    linhas.append("ErrorDocument 404 /404.html")
    # 15/12/2026: o navegador do TikTok/Instagram guardava a página velha. HTML sempre conferido de novo
    # (os .css/.js já têm ?v= no nome, então podem ficar guardados).
    linhas += ['<IfModule mod_headers.c>', '<FilesMatch "\\.html$">',
               'Header set Cache-Control "no-cache, must-revalidate"', '</FilesMatch>', '</IfModule>']
    for velho, novo in C.REDIRECIONAR.items():
        linhas.append(f"RedirectMatch 301 ^/{velho}/?$ /{novo}")
    # 06/12/2026: o celular escreve "/TikTok" com maiúscula e o servidor diferencia. Qualquer forma
    # de escrever um endereço conhecido vai para o endereço certo (minúsculo).
    linhas.append("# Maiúsculas e minúsculas: /TikTok, /Instagram... vão para o endereço certo")
    for velho, novo in C.REDIRECIONAR.items():
        linhas.append(f"RewriteRule ^{re.escape(velho)}/?$ /{novo} [NC,R=301,L]")
    caminhos = ([h["caminho"] for h in C.HOMES if h["caminho"]] + [p["caminho"] for p in C.PLATAFORMAS]
                + [SIMULADOR_SISTEMA, SIMULADOR_MARGENS, "grupo"])
    for c in caminhos:
        linhas.append(f"RewriteCond %{{REQUEST_URI}} !^/{re.escape(c)}(/.*)?$")
        linhas.append(f"RewriteRule ^{re.escape(c)}(/.*)?$ /{c}/ [NC,R=301,L]")
    return "\n".join(linhas) + "\n"


def pagina_404() -> str:
    corpo = f"""
{topo(link(""), "Página inicial")}
<main>
<section class="faixa nao-achou">
  <h1>Essa página não existe</h1>
  <p class="lead">O endereço pode ter sido digitado errado. Comece pela página inicial ou vá direto para a Plataforma Pró.</p>
  <div class="botoes">
    {botao("Ir para a página inicial", link(""), levar_origem=False)}
    {botao("Conhecer a Plataforma Pró", link("atravessadorproadesao30percentdedesconto"), classe="contorno", levar_origem=False)}
  </div>
</section>
</main>
{rodape()}"""
    return pagina("Página não encontrada | Samuel Importador", "Página não encontrada.", corpo,
                  origem="", imagem_social=social("samuel"))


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
    escrever(SIMULADOR_SISTEMA, pagina_simulador_sistema())
    escrever(SIMULADOR_MARGENS, pagina_simulador_margens())
    # Página de vendas do livro (12/12/2026): o HTML do Samuel, completo em si (sem topo/rodapé do site)
    escrever("livro", (RAIZ / "fonte" / "livro.html").read_text(encoding="utf-8"))
    escrever("grupo", pagina_grupo())
    if TESTE:
        (SAIDA / ".nojekyll").write_text("")
    if not PREVIA and not TESTE:
        (SAIDA / ".htaccess").write_text(htaccess(), encoding="utf-8")
        (SAIDA / "404.html").write_text(pagina_404(), encoding="utf-8")
    n = len(C.HOMES) + len(C.PLATAFORMAS)
    print(f"{n} páginas em {SAIDA.relative_to(RAIZ)}/")


if __name__ == "__main__":
    main()
