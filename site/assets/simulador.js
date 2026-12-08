/* Simulador: a tela do Sistema Pró por dentro (menu ao lado, catálogo, "Publicar produto"
   com a prévia no celular). As contas de preço são as do sistema
   (nfeautomatica: app/domain/publicacao/calculadora.py): o menor preço em que
   (o que você recebe - o que você paga) = margem% do preço. */
(function () {
  var dados;
  try { dados = JSON.parse(document.getElementById("simulador-dados").textContent); } catch (e) { return; }
  var P = dados.produtos, V = dados.vitrine || [], MIDIA = dados.midia, FATOR = 1 - dados.desconto / 100;

  // ---------- Regras dos marketplaces (tabela do sistema) ----------
  function faixa(de, ate, pct, o) { o = o || {}; return { de: de, ate: ate, pct: pct, fixa: o.fixa || 0, metade: !!o.metade, ateMetade: !!o.ateMetade, freteFixo: o.freteFixo || 0, fretePct: o.fretePct || 0, freteTeto: o.freteTeto }; }
  function pesoEm(tab, peso) { peso = peso > 0 ? peso : 0.3; for (var i = 0; i < tab.length; i++) if (peso <= tab[i][0]) return tab[i][1]; return tab[tab.length - 1][1]; }
  var FRETE_ML = [[0.3, 14.95], [0.5, 16.15], [1, 16.85], [2, 17.65], [5, 22.85], [9, 35.25], [1e9, 52.95]];
  var CUSTO_UN_ML = [[0.3, [5.65, 6.85, 8.15]], [1.5, [6.15, 7.35, 8.65]], [1e9, [6.55, 8.85, 10.25]]];
  var CANAIS = {
    tiktok: { nome: "TikTok Shop", cor: "#fe2c55", letra: "♪", fundo: "#111", limite: 100, envio: "Envio da TikTok (frete grátis do programa)",
      regra: function () { return [faixa(0, 50, 10, { fixa: 4, fretePct: 6, freteTeto: 50 }), faixa(50, null, 6, { fixa: 6, fretePct: 6, freteTeto: 50 })]; } },
    shopee: { nome: "Shopee", cor: "#ee4d2d", letra: "S", fundo: "#ee4d2d", limite: 120, envio: "Shopee Envios (frete grátis incluído na comissão)",
      regra: function () { return [faixa(0, 9, 20, { metade: true }), faixa(9, 80, 20, { fixa: 4.5 }), faixa(80, 100, 14, { fixa: 16 }), faixa(100, 200, 14, { fixa: 20 }), faixa(200, null, 14, { fixa: 26 })]; } },
    shein: { nome: "SHEIN", cor: "#222", letra: "S", fundo: "#000", limite: 100, envio: "Envio da SHEIN",
      regra: function () { return [faixa(0, null, 16)]; } },
    ml: { nome: "Mercado Livre", cor: "#3483fa", letra: "ML", fundo: "#ffe600", limite: 60, envio: "Mercado Envios (Clássico)",
      regra: function (peso) { var c = pesoEm(CUSTO_UN_ML, peso); return [faixa(0, 19, 13, { fixa: c[0], ateMetade: true }), faixa(19, 49, 13, { fixa: c[1] }), faixa(49, 79, 13, { fixa: c[2] }), faixa(79, null, 13, { freteFixo: pesoEm(FRETE_ML, peso) })]; } }
  };
  var ORDEM = ["tiktok", "shopee", "shein", "ml"];
  function naLoja(k) { return (k === "ml" ? "no " : "na ") + CANAIS[k].nome; }
  function contem(f, p) { return p >= f.de && (f.ate === null || p < f.ate); }
  function achar(regra, p) { for (var i = 0; i < regra.length; i++) if (contem(regra[i], p)) return regra[i]; return regra[regra.length - 1]; }
  function taxaFixa(f, p) { return f.metade ? p / 2 : f.ateMetade ? Math.min(f.fixa, p / 2) : f.fixa; }
  function frete(f, p) { var v = p * f.fretePct / 100; if (f.freteTeto != null) v = Math.min(v, f.freteTeto); return f.freteFixo + v; }
  function conta(regra, p, custo) {
    var f = achar(regra, p), taxa = p * f.pct / 100 + taxaFixa(f, p), fr = frete(f, p), recebe = p - taxa - fr;
    return { preco: p, taxa: taxa, frete: fr, recebe: recebe, lucro: recebe - custo, margem: p ? (recebe - custo) / p * 100 : 0 };
  }
  function precoParaMargem(regra, custo, margem) {
    var m = margem / 100, cand = [];
    regra.forEach(function (f) {
      var fretes = [[f.freteFixo, f.fretePct]];
      if (f.freteTeto != null && f.fretePct) fretes.push([f.freteFixo + f.freteTeto, 0]);
      var fixas = f.metade ? [[0, 0.5]] : f.ateMetade ? [[f.fixa, 0], [0, 0.5]] : [[f.fixa, 0]];
      fretes.forEach(function (fr) { fixas.forEach(function (fx) {
        var div = 1 - (f.pct / 100 + fr[1] / 100 + fx[1] + m);
        if (div <= 0) return;
        var p = Math.ceil((custo + fx[0] + fr[0]) / div * 100 - 1e-6) / 100;
        if (contem(f, p) && conta(regra, p, custo).lucro >= m * p - 0.01) cand.push(p);
      }); });
    });
    return cand.length ? Math.min.apply(null, cand) : null;
  }

  // ---------- Utilidades ----------
  function brl(v) { return "R$ " + (Math.round(v * 100) / 100).toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function num(v) { return (Math.round(v * 100) / 100).toFixed(2).replace(".", ","); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function foto(id) { return MIDIA + id; }
  function custoDe(p) { return Math.round(p.custo * FATOR * 100) / 100; }
  var I = {
    painel: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    pedidos: '<path d="M6 2h12l2 6H4Z"/><path d="M4 8v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M9 13h6"/>',
    manuais: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>',
    hoje: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    carteira: '<path d="M4 7a2 2 0 0 1 2-2h12v4"/><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M16 13.5h2.5"/>',
    catalogo: '<rect x="3" y="3" width="7.5" height="7.5" rx="1"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1"/>',
    marketing: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    dados: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
    canal: '<path d="M4 10v4h3l5 4V6L7 10z"/><path d="M16 9a4 4 0 0 1 0 6"/>',
    integracoes: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M17.5 14v7M14 17.5h7"/>',
    atendimento: '<path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/>',
    etiqueta: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/>',
    videoaulas: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z"/>',
    chamados: '<path d="M4 8a2 2 0 0 0 2-2h12a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H6a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/>',
    sugestoes: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    sair: '<path d="M10 17l-5-5 5-5M5 12h11"/><path d="M14 4h5v16h-5"/>',
    sacola: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    caixa: '<path d="M3 7l9-4 9 4-9 4z"/><path d="M3 7v10l9 4 9-4V7"/>',
    lista: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    busca: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    filtro: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M8 15h2M12 15h2"/>',
    mais: '<path d="M12 5v14M5 12h14"/>',
    enviar: '<path d="M21 3L10 14"/><path d="M21 3l-7 18-4-7-7-4z"/>',
    check: '<path d="M5 12l5 5L20 7"/>',
    cadeado: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    celular: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    pc: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    estrela: '<path d="M12 3l2.6 6 6.4.5-4.9 4.2 1.5 6.3L12 16.8 6.4 20l1.5-6.3L3 9.5 9.4 9z"/>',
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'
  };
  function ic(n, extra) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || "") + ">" + I[n] + "</svg>"; }
  var MENU = [
    ["painel", "Painel"], ["clark", "Clark"], ["pedidos", "Pedidos"], ["manuais", "Pedidos manuais"], ["hoje", "Vendidos hoje"],
    ["carteira", "Carteira"], ["catalogo", "Catálogo de produtos"], ["marketing", "Marketing"], ["dados", "Dados"], ["canal", "Canal Sistema Pro"],
    ["#", "Minha operação"], ["integracoes", "Minhas integrações"], ["atendimento", "Atendimento"], ["etiqueta", "Minha etiqueta"],
    ["videoaulas", "Videoaulas"], ["chamados", "Chamados"], ["sugestoes", "Sugestões"]
  ];
  var CATEGORIAS = ["Todas", "✨ Ligados à Beleza", "Produtos Capilares", "Maquiagem", "Unhas", "🏠 Casa e Cozinha", "Infantil", "Acessórios", "Pet", "Skin Care", "Body Splash", "Produtos Labiais", "Toucas", "Kits"];
  var PCTS = [0, 5, 10, 15, 20, 25, 30];

  document.querySelectorAll("[data-simulador]").forEach(function (sec) { var r = sec.querySelector("[data-app]"); if (r) iniciar(r); });

  function iniciar(raiz) {
    var st = { tela: "catalogo", calc: 15, prod: 0, canal: "shopee", margem: 15, precoManual: null, versaoTit: 0, versaoDesc: 0, versaoFoto: 0, capa: 0,
      promo: { desconto: false, relampago: false, cupom: false }, vista: "celular", menuAberto: false, publicado: false };

    function aviso(txt) {
      var t = raiz.querySelector(".sp-toast"); if (!t) return;
      t.textContent = txt; t.hidden = false; t.classList.remove("sp-toast-on"); void t.offsetWidth; t.classList.add("sp-toast-on");
      clearTimeout(t._h); t._h = setTimeout(function () { t.hidden = true; }, 3200);
    }

    // ---------- Partes fixas: menu ao lado e topo ----------
    function lateral() {
      var h = '<aside class="sp-lateral' + (st.menuAberto ? " aberto" : "") + '"><div class="sp-logo"><span class="sp-logo-ic">' + ic("caixa") + '</span>SISTEMA PRO</div>' +
        '<div class="sp-perfil"><span class="sp-avatar">SL</span><span><strong>Sua loja</strong><small>voce@email.com</small></span></div><div class="sp-grupo">Menu</div><nav class="sp-menu">';
      MENU.forEach(function (m) {
        if (m[0] === "#") { h += '<div class="sp-grupo">' + m[1] + "</div>"; return; }
        var icone = m[0] === "clark" ? '<span class="sp-clark"></span>' : ic(m[0]);
        var extra = m[0] === "canal" ? '<span class="sp-badge">13</span>' : "";
        h += '<button type="button" data-menu="' + m[0] + '" class="' + (m[0] === "catalogo" ? "ativo" : "") + '">' + icone + "<span>" + m[1] + "</span>" + extra + "</button>";
      });
      return h + '</nav><button type="button" class="sp-sair" data-menu="sair">' + ic("sair") + "<span>Sair</span></button></aside>";
    }
    function topo() {
      return '<header class="sp-topo"><button type="button" class="sp-hamb" data-hamb aria-label="Abrir o menu">' + ic("menu") + '</button>' +
        '<span class="sp-natal">Simulador do Sistema Pró</span><span class="sp-topo-dir"><span class="sp-saldo">Saldo <strong>R$ 0,00</strong></span>' +
        '<span class="sp-bandeira">🇧🇷</span><span class="sp-tema">' + ic("sol") + "</span></span></header>";
    }

    // ---------- Tela 1: Catálogo de produtos ----------
    function cartaoTestavel(p, i) {
      var custo = custoDe(p), venda = precoParaMargem(CANAIS.shopee.regra(p.peso), custo, st.calc);
      return '<article class="sp-card"><div class="sp-card-foto"><span class="sp-estoque">' + ic("check") + ' Em Estoque</span><img src="' + esc(foto(p.fotos[0])) + '" alt="" loading="lazy">' +
        (p.fotos.length > 1 ? '<span class="sp-pontos">' + p.fotos.map(function (_, k) { return "<i" + (k ? "" : ' class="on"') + "></i>"; }).join("") + "</span>" : "") +
        '<span class="sp-teste">Teste agora</span></div><div class="sp-card-corpo"><h4>' + esc(p.nome) + "</h4>" +
        (p.variacoes ? '<span class="sp-chip-q">Variações: ' + esc(p.variacoes) + "</span>" : '<span class="sp-chip-q">Quantidade: 1 unidade</span>') +
        '<div class="sp-valores"><div><small>Custo</small><strong>' + brl(custo) + '</strong></div><div><small>Venda sugerida</small><strong class="verde">' + (venda ? brl(venda) : "—") + "</strong></div></div>" +
        '<button type="button" class="sp-btn sp-btn-roxo" data-cadastrar="' + i + '">' + ic("mais") + " Cadastrar</button>" +
        '<button type="button" class="sp-btn sp-btn-contorno" data-todos="' + i + '">' + ic("enviar") + " Enviar para todos</button></div></article>";
    }
    function cartaoBloqueado(v) {
      return '<article class="sp-card sp-card-bloq"><div class="sp-card-foto"><span class="sp-estoque">' + ic("check") + ' Em Estoque</span><img src="' + esc(foto(v[0])) + '" alt="" loading="lazy"></div>' +
        '<div class="sp-card-corpo"><h4>' + esc(v[1]) + '</h4><div class="sp-valores sp-valores-bloq">' + ic("cadeado") + "<span>Valor de produtos do catálogo disponível apenas para usuários</span></div>" +
        '<button type="button" class="sp-btn sp-btn-roxo" data-bloq>' + ic("mais") + " Cadastrar</button>" +
        '<button type="button" class="sp-btn sp-btn-contorno" data-bloq>' + ic("enviar") + " Enviar para todos</button></div></article>";
    }
    function telaCatalogo() {
      var h = '<div class="sp-cab"><span class="sp-cab-ic">' + ic("sacola") + '</span><div><h3>Catálogo de produtos</h3><p>Escolha os produtos do galpão e envie para as suas lojas</p></div></div>' +
        '<div class="sp-abas1"><button type="button" class="on">' + ic("catalogo") + ' Catálogo individual</button><button type="button" data-aba>' + ic("caixa") + ' Kits do Sistema Pro</button><button type="button" data-aba>' + ic("lista") + " Catálogo com variação</button></div>" +
        '<div class="sp-abas2"><button type="button" class="on">' + ic("catalogo") + " Catálogo de produtos</button>" +
        ["Catálogo de kits", "Meus produtos do marketplace", "Sem vínculo", "Preço competitivo ML", "Sincronizar lojas", "Reservar estoque"].map(function (t) { return '<button type="button" data-aba>' + t + "</button>"; }).join("") +
        '<button type="button" class="sp-criar-kit" data-aba>' + ic("mais") + " Criar kit</button></div>" +
        '<div class="sp-busca"><span>' + ic("busca") + '<input type="search" placeholder="Buscar por nome, SKU, marca ou EAN" data-busca aria-label="Buscar produto"></span><button type="button" class="sp-btn-buscar" data-buscar>Buscar</button><button type="button" class="sp-filtros" data-aba>' + ic("filtro") + " Filtros</button></div>" +
        '<div class="sp-cats">' + CATEGORIAS.map(function (c, k) { return '<button type="button" data-cat class="' + (k ? "" : "on") + '">' + c + "</button>"; }).join("") + "</div>" +
        '<div class="sp-calc"><span>' + ic("calc") + ' Calculadora de lucro</span>' + PCTS.map(function (p) { return '<button type="button" data-calc="' + p + '" class="' + (p === st.calc ? "on" : "") + '">' + p + "%</button>"; }).join("") + "</div>" +
        '<p class="sp-dica">Os 5 primeiros produtos estão liberados para o teste: clique em <strong>Cadastrar</strong>.</p>' +
        '<div class="sp-grade">' + P.map(cartaoTestavel).join("") + V.map(cartaoBloqueado).join("") + "</div>";
      return h;
    }

    // ---------- Tela 2: Publicar produto ----------
    function custoAtual() { return custoDe(P[st.prod]); }
    function regraAtual() { return CANAIS[st.canal].regra(P[st.prod].peso); }
    var PROMO = { desconto: 20, relampago: 10, cupom: 5 };
    function fatorPromo() { var f = 1; Object.keys(PROMO).forEach(function (k) { if (st.promo[k]) f *= 1 - PROMO[k] / 100; }); return f; }
    function calcular() {
      var regra = regraAtual(), custo = custoAtual();
      var paga = st.precoManual != null ? st.precoManual : precoParaMargem(regra, custo, st.margem);
      if (paga == null) return null;
      var anuncio = Math.ceil(paga / fatorPromo() * 100 - 1e-6) / 100;
      var c = conta(regra, paga, custo);
      var linhas = [], atual = anuncio;
      Object.keys(PROMO).forEach(function (k) { if (st.promo[k]) { var d = atual * PROMO[k] / 100; linhas.push([k, PROMO[k], d]); atual -= d; } });
      return { anuncio: anuncio, paga: paga, linhas: linhas, c: c, custo: custo };
    }
    function titulo() { var p = P[st.prod], t = p.titulos[st.versaoTit % p.titulos.length], lim = CANAIS[st.canal].limite; return t.length > lim ? t.slice(0, lim).replace(/\s+\S*$/, "") : t; }
    function descricao() {
      var p = P[st.prod], n = st.versaoDesc % p.pontos.length, pts = p.pontos.slice(n).concat(p.pontos.slice(0, n));
      var abre = [p.nome + ": praticidade para o seu dia a dia.", "Mais vendido da categoria, com envio rápido e nota fiscal.", "Qualidade que você sente no primeiro uso.", "Perfeito para presentear.", "Oferta especial enquanto durar o estoque."][st.versaoDesc % 5];
      return abre + "\n\nDESTAQUES\n" + pts.map(function (x) { return "• " + x; }).join("\n") + (p.variacoes ? "\n\nOPÇÕES\n" + p.variacoes : "") + "\n\nCOMO USAR\nPronto para usar. Acompanha o produto na embalagem do galpão.";
    }
    var ESTILOS = ["", "sp-f-fundo", "sp-f-zoom", "sp-f-ambiente", "sp-f-destaque"];
    function fotosDoAnuncio() { var p = P[st.prod], r = []; for (var k = 0; k < (st.versaoFoto ? 5 : p.fotos.length); k++) r.push({ id: p.fotos[k % p.fotos.length], estilo: st.versaoFoto ? ESTILOS[k] : "" }); return r; }
    function passos(ativo) {
      return '<ol class="sp-passos">' + ["Informações", "Fotos", "Preço", "Detalhes"].map(function (t, k) { return '<li class="' + (k === ativo ? "on" : "") + '"><span>' + (k + 1) + "</span>" + t + "</li>"; }).join("") + "</ol>";
    }
    function telaPublicar() {
      var p = P[st.prod], c = CANAIS[st.canal], r = calcular(), tit = titulo(), fts = fotosDoAnuncio();
      var h = '<div class="sp-migalha"><button type="button" data-voltar>← Produtos</button> / <strong>' + esc(p.nome) + "</strong></div>" +
        '<div class="sp-pub-topo"><h3>Publicar produto <span class="sp-mk" style="background:' + c.cor + '">' + c.nome + '</span></h3><span class="sp-hoje">hoje: 0/10 ' + naLoja(st.canal) + "</span></div>" +
        '<p class="sp-sub">Organize os detalhes e acompanhe a prévia do anúncio.</p>' + passos(0) +
        '<div class="sp-pub"><div class="sp-form">' +
        // Informações
        '<section class="sp-bloco"><h4>Informações do produto</h4><label class="sp-rot">Em qual loja publicar</label>' +
        '<div class="sp-lojas">' + ORDEM.map(function (k) { return '<button type="button" data-canal="' + k + '" class="' + (k === st.canal ? "on" : "") + '"><span class="sp-mk-ic" style="background:' + CANAIS[k].fundo + ";color:" + (k === "ml" ? "#2d3277" : "#fff") + '">' + CANAIS[k].letra + "</span>" + CANAIS[k].nome + "</button>"; }).join("") + "</div>" +
        '<label class="sp-rot">Título <small>' + tit.length + "/" + c.limite + '</small></label><div class="sp-linha"><input type="text" readonly value="' + esc(tit) + '" aria-label="Título"><button type="button" class="sp-ia" data-ia="titulo">✦ Otimizar IA</button></div>' +
        '<label class="sp-rot">Descrição</label><textarea readonly rows="5" aria-label="Descrição">' + esc(descricao()) + '</textarea><button type="button" class="sp-ia" data-ia="descricao">✦ Gerar com IA</button>' +
        '<p class="sp-versao">Versão ' + (st.versaoTit % 5 + 1) + " de 5 do título · versão " + (st.versaoDesc % 5 + 1) + " de 5 da descrição</p></section>" +
        // Fotos
        '<section class="sp-bloco"><div class="sp-bloco-cab"><div><h4>Fotos que aparecem no anúncio</h4><p>Arraste para mudar a ordem. A primeira foto é a capa.</p></div><span class="sp-qtd">' + fts.length + " fotos no anúncio</span></div>" +
        '<div class="sp-fotos">' + fts.map(function (f, k) { return '<figure class="' + (k === st.capa ? "capa" : "") + '"><span class="sp-ft ' + f.estilo + '"><img src="' + esc(foto(f.id)) + '" alt="" loading="lazy"></span>' + (k === st.capa ? '<b>CAPA</b>' : "") + "<figcaption>" + (f.estilo ? "Criada com IA" : "Foto enviada pela equipe") + "</figcaption>" + (k === st.capa ? "" : '<button type="button" data-capa="' + k + '">✦ Usar como capa</button>') + "</figure>"; }).join("") +
        '<button type="button" class="sp-add" data-aba>' + ic("mais") + "Adicionar fotos</button></div>" +
        '<div class="sp-linha-btn"><button type="button" class="sp-ia" data-ia="melhorar">✦ Melhorar uma foto</button><button type="button" class="sp-ia sp-ia-cheio" data-ia="fotos">✦ Criar 5 fotos com IA</button></div></section>' +
        // Preço
        '<section class="sp-bloco"><h4>Defina o preço de venda</h4><label class="sp-rot">🏷 Por quanto você quer vender?</label>' +
        '<input class="sp-preco" type="text" inputmode="decimal" data-preco value="' + (r ? num(r.paga) : "") + '" aria-label="Preço de venda"><small class="sp-ajuda">Preço que o cliente verá no anúncio.</small>' +
        '<label class="sp-rot">💰 Margem de lucro desejada</label><div class="sp-pcts">' + PCTS.map(function (q) { return '<button type="button" data-margem="' + q + '" class="' + (st.precoManual == null && q === st.margem ? "on" : "") + '">' + q + "%</button>"; }).join("") +
        '<label class="sp-outro">outro <input type="number" min="0" max="80" data-outro value="' + (PCTS.indexOf(st.margem) < 0 ? st.margem : "") + '" aria-label="Outra margem"> %</label></div><small class="sp-ajuda">Percentual sobre o preço de venda.</small>' +
        '<label class="sp-rot">🚚 Como será o envio?</label><div class="sp-select">' + c.envio + "</div></section>" +
        '<section class="sp-bloco"><h4>🔒 Dados preenchidos automaticamente</h4><div class="sp-dois"><div><label class="sp-rot">SKU <small>🔒 do sistema</small></label><div class="sp-select">Gerado pelo sistema</div></div><div><label class="sp-rot">Estoque <small>🔒 do galpão</small></label><div class="sp-select">Enviado automaticamente</div></div></div></section>' +
        // Promoções
        '<section class="sp-bloco"><div class="sp-bloco-cab"><div><h4>Promoções</h4><p>O sistema calcula o preço do anúncio para que, depois dos descontos, ainda sobre o seu lucro.</p></div><button type="button" class="sp-ia" data-sugestao>✦ Sugestão</button></div>' +
        '<div class="sp-promo-grade"><div class="sp-promos">' +
        [["desconto", "Desconto", "O preço riscado do dia a dia (Minha Promoção)."], ["relampago", "Oferta relâmpago", "Desconto a mais por poucas horas, por cima do desconto."], ["cupom", "Cupom", "O cliente aplica no carrinho, por cima de tudo."]].map(function (x) {
          return '<label class="sp-promo"><input type="checkbox" data-promo="' + x[0] + '"' + (st.promo[x[0]] ? " checked" : "") + '><span class="sp-chave"></span><span><strong>' + x[1] + "</strong><small>" + x[2] + '</small></span><em>' + PROMO[x[0]] + " %</em></label>";
        }).join("") + "</div>" +
        '<div class="sp-sim"><h5>Simulação do preço</h5>' + (r ? (
          '<p><span>Preço do anúncio</span><b>' + brl(r.anuncio) + "</b></p>" +
          r.linhas.map(function (l) { return "<p><span>" + { desconto: "Desconto", relampago: "Oferta relâmpago", cupom: "Cupom" }[l[0]] + " " + l[1] + "%</span><b>− " + brl(l[2]) + "</b></p>"; }).join("") +
          '<div class="sp-paga"><span>Cliente paga</span><b>' + brl(r.paga) + "</b></div>" +
          "<p><span>Comissão e taxa " + (st.canal === "ml" ? "do " : "da ") + c.nome + "</span><b>− " + brl(r.c.taxa) + "</b></p>" +
          (r.c.frete ? "<p><span>Frete pago por você</span><b>− " + brl(r.c.frete) + "</b></p>" : "") +
          '<p class="forte"><span>Você recebe</span><b>' + brl(r.c.recebe) + "</b></p>" +
          "<p><span>Custo do produto</span><b>− " + brl(r.custo) + "</b></p>" +
          '<div class="sp-lucro ' + (r.c.lucro < 0 ? "neg" : "") + '"><span>Seu lucro</span><b>' + brl(r.c.lucro) + "</b><small>" + r.c.margem.toFixed(0) + "% do preço</small></div>"
        ) : "<p>Preço sem margem possível.</p>") + "</div></div>" +
        '<p class="sp-info">ⓘ As promoções ficam em rascunho até a ativação em Marketing.</p></section>' +
        '<div class="sp-rodape"><button type="button" class="sp-btn-cinza" data-voltar>Cancelar</button><span><button type="button" class="sp-btn-cinza" data-rascunho>Salvar rascunho</button><button type="button" class="sp-btn sp-btn-roxo sp-publicar" data-publicar>Publicar ' + naLoja(st.canal) + " ›</button></span></div>" +
        "</div>" + previa(r, tit, fts) + "</div>";
      return h;
    }
    function previa(r, tit, fts) {
      var c = CANAIS[st.canal], p = P[st.prod], capa = fts[st.capa] || fts[0];
      var preco = r ? brl(r.paga) : "—", riscado = r && r.anuncio > r.paga + 0.004 ? '<s>' + brl(r.anuncio) + "</s>" : "";
      var tela = '<div class="sp-app-mk" style="--mk:' + c.cor + '"><div class="sp-app-barra"><span>←</span><span>⤴ 🛒 ⋯</span></div>' +
        '<div class="sp-app-foto"><span class="sp-ft ' + capa.estilo + '"><img src="' + esc(foto(capa.id)) + '" alt=""></span><span class="sp-app-cont">' + (st.capa + 1) + "/" + fts.length + "</span>" +
        (st.promo.relampago ? '<span class="sp-app-relampago">⚡ Oferta relâmpago</span>' : "") + "</div>" +
        '<div class="sp-app-bloco"><div class="sp-app-preco">' + preco + " " + riscado + (st.promo.desconto ? ' <em>-' + PROMO.desconto + "%</em>" : "") + "</div>" +
        '<div class="sp-app-tit">' + esc(tit) + '</div><div class="sp-app-frete">Frete grátis · ' + c.nome + "</div>" +
        (st.promo.cupom ? '<div class="sp-app-cupom">Cupom de ' + PROMO.cupom + "% OFF</div>" : "") + "</div>" +
        '<div class="sp-app-bloco sp-app-loja"><span class="sp-app-av"></span><strong>Sua loja</strong><button type="button" tabindex="-1">Ver loja</button></div>' +
        '<div class="sp-app-bloco"><h6>Detalhes do produto</h6><dl><dt>Marca</dt><dd>Genérica</dd><dt>Peso</dt><dd>' + num(p.peso) + " kg</dd><dt>Envio</dt><dd>Do galpão, com nota fiscal</dd></dl></div>" +
        '<div class="sp-app-bloco"><h6>Descrição do produto</h6><p>' + esc(descricao()).replace(/\n/g, "<br>") + "</p></div>" +
        '<div class="sp-app-comprar"><span>🛒</span><b>Comprar agora</b></div></div>';
      return '<aside class="sp-previa"><div class="sp-previa-cab"><h4>Prévia do anúncio</h4><span><button type="button" data-vista="celular" class="' + (st.vista === "celular" ? "on" : "") + '">' + ic("celular") + ' Celular</button><button type="button" data-vista="pc" class="' + (st.vista === "pc" ? "on" : "") + '">' + ic("pc") + " Computador</button></span></div>" +
        '<p class="sp-sub">como o cliente vê ' + naLoja(st.canal) + "</p>" +
        '<div class="sp-aparelho ' + (st.vista === "pc" ? "pc" : "") + '"><span class="sp-notch"></span>' + tela + "</div>" +
        '<div class="sp-antes"><h5>ⓘ Antes de publicar</h5><ul>' +
        ["Imagens: pelo menos 5 fotos no anúncio", "Título de até " + c.limite + " caracteres", "Descrição com pelo menos 150 caracteres", "Categoria escolhida pelo sistema", "Preço preenchido", "Loja escolhida"].map(function (t, k) { var ok = k !== 0 || fts.length >= 5; return '<li class="' + (ok ? "ok" : "") + '">' + (ok ? "✓" : "○") + " " + t + "</li>"; }).join("") + "</ul></div></aside>";
    }

    // ---------- Janela: "Em qual loja cadastrar?" / "Enviar para todos" / publicando ----------
    function janela() {
      if (!st.janela) return "";
      var h = '<div class="sp-veu" data-fechar></div><div class="sp-janela" role="dialog" aria-modal="true">';
      if (st.janela === "loja") {
        h += '<button type="button" class="sp-x" data-fechar aria-label="Fechar">×</button><h4>Em qual loja cadastrar?</h4><p>Escolha o marketplace conectado.</p>' +
          ORDEM.map(function (k) { return '<button type="button" class="sp-op" data-escolher="' + k + '"><span class="sp-mk-ic" style="background:' + CANAIS[k].fundo + ";color:" + (k === "ml" ? "#2d3277" : "#fff") + '">' + CANAIS[k].letra + "</span>" + CANAIS[k].nome + "<i>→</i></button>"; }).join("");
      } else if (st.janela === "todos") {
        var p = P[st.prod], custo = custoDe(p);
        h += '<button type="button" class="sp-x" data-fechar aria-label="Fechar">×</button><h4>Enviar para todos</h4><p>' + esc(p.nome) + ": o sistema monta o anúncio de cada loja, com o preço certo de cada uma (margem " + st.calc + "%).</p>" +
          '<div class="sp-rolar"><table class="sp-tab"><thead><tr><th>Loja</th><th>Preço</th><th>Você recebe</th><th>Lucro</th></tr></thead><tbody>' +
          ORDEM.map(function (k) { var rg = CANAIS[k].regra(p.peso), pr = precoParaMargem(rg, custo, st.calc), cc = pr ? conta(rg, pr, custo) : null; return "<tr><th>" + CANAIS[k].nome + "</th><td>" + (pr ? brl(pr) : "—") + "</td><td>" + (cc ? brl(cc.recebe) : "—") + "</td><td>" + (cc ? brl(cc.lucro) : "—") + "</td></tr>"; }).join("") +
          '</tbody></table></div><button type="button" class="sp-btn sp-btn-roxo" data-publicar-todos>' + ic("enviar") + " Publicar nas 4 lojas</button>";
      } else if (st.janela === "subindo") {
        h += '<h4 class="sp-subindo-t">' + (st.subindoFim ? "✓ Anúncio pronto!" : "Subindo seu anúncio" + (st.todos ? " nas 4 lojas" : " " + naLoja(st.canal)) + "…") + '</h4><div class="sp-relogio">' + (st.relogio || "0:00") + '</div><ol class="sp-etapas">' +
          ["Título otimizado pela IA", "Descrição gerada pela IA", "Fotos organizadas (capa primeiro)", "Preço calculado com as taxas da loja", "Promoções prontas (desconto, relâmpago e cupom)", "Estoque e SKU ligados ao galpão", "Anúncio enviado para a loja"].map(function (t, k) { return '<li class="' + (k < (st.etapa || 0) ? "feito" : k === st.etapa ? "agora" : "") + '">' + t + "</li>"; }).join("") + "</ol>" +
          (st.subindoFim ? '<p class="sp-fim-txt">Em menos de 3 minutos, sem você calcular nada. Isto é uma simulação: na sua loja, o anúncio vai para o ar de verdade.</p><button type="button" class="sp-btn sp-btn-roxo" data-fechar>Testar outro produto</button>' : "");
      }
      return h + "</div>";
    }

    // ---------- Desenho ----------
    function desenhar() {
      var foco = document.activeElement && raiz.contains(document.activeElement) ? document.activeElement.getAttribute("data-preco") != null ? "preco" : document.activeElement.getAttribute("data-outro") != null ? "outro" : null : null;
      raiz.innerHTML = '<div class="sp-moldura">' + lateral() + '<div class="sp-principal">' + topo() + '<div class="sp-conteudo" data-conteudo>' +
        (st.tela === "catalogo" ? telaCatalogo() : telaPublicar()) + "</div></div>" + janela() + '<div class="sp-toast" hidden role="status"></div></div>';
      if (foco === "preco") { var i = raiz.querySelector("[data-preco]"); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
      if (foco === "outro") { var o = raiz.querySelector("[data-outro]"); o.focus(); }
      raiz.querySelectorAll("img").forEach(function (im) { im.addEventListener("error", function () { im.classList.add("sp-sem-foto"); }); });
    }
    function rolarTopo() { var c = raiz.querySelector("[data-conteudo]"); if (c) c.scrollTop = 0; var m = raiz.querySelector(".sp-moldura"); if (m && m.getBoundingClientRect().top < 0) m.scrollIntoView({ block: "start" }); }

    var timer = null;
    function subir(todos) {
      clearInterval(timer);
      st.janela = "subindo"; st.todos = !!todos; st.etapa = 0; st.subindoFim = false; st.relogio = "0:00";
      var seg = 0, total = 180, reduz = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      desenhar();
      timer = setInterval(function () {
        seg = Math.min(total, seg + (reduz ? 60 : 6));
        st.relogio = Math.floor(seg / 60) + ":" + String(seg % 60).padStart(2, "0");
        st.etapa = Math.floor(seg / total * 7);
        if (seg >= total) { clearInterval(timer); st.etapa = 7; st.subindoFim = true; }
        var j = raiz.querySelector(".sp-janela");
        if (j) { var tmp = document.createElement("div"); tmp.innerHTML = janela(); var nova = tmp.querySelector(".sp-janela"); j.replaceWith(nova); }
      }, 100);
    }

    raiz.addEventListener("click", function (ev) {
      var b = ev.target.closest("button, [data-fechar]"); if (!b || !raiz.contains(b)) return;
      var d = b.dataset;
      if (d.hamb != null) { st.menuAberto = !st.menuAberto; desenhar(); return; }
      if (d.menu) {
        st.menuAberto = false;
        if (d.menu === "catalogo") { st.tela = "catalogo"; desenhar(); rolarTopo(); return; }
        desenhar(); aviso("Na sua conta, esta aba abre de verdade. Neste simulador, teste o Catálogo de produtos."); return;
      }
      if (d.bloq != null) { aviso("Valor de produtos do catálogo disponível apenas para usuários. Teste um dos 5 primeiros."); return; }
      if (d.aba != null || d.cat != null) { aviso("Na sua conta, isto abre de verdade. Aqui, clique em Cadastrar num dos 5 primeiros produtos."); return; }
      if (d.buscar != null) { aviso("Na sua conta, a busca procura em mais de 1.300 produtos do catálogo."); return; }
      if (d.calc) { st.calc = +d.calc; desenhar(); return; }
      if (d.cadastrar) { st.prod = +d.cadastrar; st.janela = "loja"; desenhar(); return; }
      if (d.todos) { st.prod = +d.todos; st.janela = "todos"; desenhar(); return; }
      if (d.escolher) {
        st.canal = d.escolher; st.janela = null; st.tela = "publicar"; st.margem = st.calc; st.precoManual = null;
        st.versaoTit = 0; st.versaoDesc = 0; st.versaoFoto = 0; st.capa = 0; st.promo = { desconto: false, relampago: false, cupom: false };
        desenhar(); rolarTopo(); return;
      }
      if (d.fechar != null) { clearInterval(timer); st.janela = null; if (st.subindoFim) { st.tela = "catalogo"; st.subindoFim = false; desenhar(); rolarTopo(); } else desenhar(); return; }
      if (d.voltar != null) { st.tela = "catalogo"; desenhar(); rolarTopo(); return; }
      if (d.canal) { st.canal = d.canal; desenhar(); return; }
      if (d.ia === "titulo") { st.versaoTit++; desenhar(); aviso("A IA reescreveu o título (versão " + (st.versaoTit % 5 + 1) + " de 5)."); return; }
      if (d.ia === "descricao") { st.versaoDesc++; desenhar(); aviso("A IA gerou outra descrição (versão " + (st.versaoDesc % 5 + 1) + " de 5)."); return; }
      if (d.ia === "fotos") { st.versaoFoto = 1; st.capa = 0; desenhar(); aviso("Pronto: 5 fotos no anúncio. Na sua conta, a IA cria fotos novas a partir da foto do catálogo."); return; }
      if (d.ia === "melhorar") { aviso("Na sua conta, a IA melhora a luz, o fundo e o recorte da foto escolhida."); return; }
      if (d.capa) { st.capa = +d.capa; desenhar(); return; }
      if (d.margem) { st.margem = +d.margem; st.precoManual = null; desenhar(); return; }
      if (d.sugestao != null) { st.promo = { desconto: true, relampago: true, cupom: true }; desenhar(); aviso("O sistema ligou desconto, oferta relâmpago e cupom, e subiu o preço do anúncio para o seu lucro continuar o mesmo."); return; }
      if (d.vista) { st.vista = d.vista; desenhar(); return; }
      if (d.rascunho != null) { aviso("Rascunho salvo (simulação)."); return; }
      if (d.publicar != null) { subir(false); return; }
      if (d.publicarTodos != null) { subir(true); return; }
    });
    raiz.addEventListener("change", function (ev) {
      var t = ev.target;
      if (t.dataset.promo) { st.promo[t.dataset.promo] = t.checked; desenhar(); }
    });
    raiz.addEventListener("input", function (ev) {
      var t = ev.target;
      if (t.dataset.preco != null) {
        var v = parseFloat(t.value.replace(/\./g, "").replace(",", "."));
        if (v > 0) { st.precoManual = v; atualizarParcial(); }
      } else if (t.dataset.outro != null) {
        var m = parseFloat(t.value); if (m >= 0 && m < 80) { st.margem = m; st.precoManual = null; atualizarParcial(); }
      }
    });
    // Ao digitar, só a simulação e a prévia mudam (o campo não perde o cursor).
    function atualizarParcial() {
      var r = calcular(), tit = titulo(), fts = fotosDoAnuncio();
      var tmp = document.createElement("div"); tmp.innerHTML = telaPublicar();
      ["sp-sim", "sp-previa", "sp-pcts"].forEach(function (cl) { var a = raiz.querySelector("." + cl), n = tmp.querySelector("." + cl); if (a && n) {
        if (cl === "sp-pcts") { a.querySelectorAll("[data-margem]").forEach(function (x, k) { x.className = n.querySelectorAll("[data-margem]")[k].className; }); }
        else a.replaceWith(n);
      } });
      raiz.querySelectorAll(".sp-previa img").forEach(function (im) { im.addEventListener("error", function () { im.classList.add("sp-sem-foto"); }); });
      if (r && st.precoManual == null) { var i = raiz.querySelector("[data-preco]"); if (i && document.activeElement !== i) i.value = num(r.paga); }
      void tit; void fts;
    }
    raiz.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && st.janela && st.janela !== "subindo") { st.janela = null; desenhar(); } });
    desenhar();
  }
})();
