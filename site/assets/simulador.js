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
  var FRETE_ML_ABAIXO_79 = [[0.3, 8.15], [0.5, 8.25], [1, 8.45], [2, 8.75], [5, 10.25], [9, 10.65], [1e9, 11.65]];
  var CUSTO_UN_ML = [[0.3, [5.65, 6.85, 8.15]], [1.5, [6.15, 7.35, 8.65]], [1e9, [6.55, 8.85, 10.25]]];
  var CANAIS = {
    tiktok: { nome: "TikTok Shop", cor: "#fe2c55", letra: "♪", fundo: "#111", limite: 100,
      envios: [["programa", "Envio da TikTok (programa de frete grátis: + 6%, até R$ 50)"], ["vendedor", "Envio pelo vendedor (sem o programa de frete grátis)"]],
      regra: function (peso, envio) { var fr = envio === "vendedor" ? {} : { fretePct: 6, freteTeto: 50 }; return [faixa(0, 50, 10, Object.assign({ fixa: 4 }, fr)), faixa(50, null, 6, Object.assign({ fixa: 6 }, fr))]; } },
    shopee: { nome: "Shopee", cor: "#ee4d2d", letra: "S", fundo: "#ee4d2d", limite: 120,
      envios: [["cnpj", "Shopee Envios · loja CNPJ (frete grátis incluído na comissão)"], ["cpf450", "Shopee Envios · loja CPF com mais de 450 pedidos em 90 dias (+ R$ 3 por item)"]],
      regra: function (peso, envio) { if (envio === "cpf450") return [faixa(0, 9, 20, { metade: true }), faixa(9, 80, 20, { fixa: 7.5 }), faixa(80, 100, 14, { fixa: 19 }), faixa(100, 200, 14, { fixa: 23 }), faixa(200, null, 14, { fixa: 29 })]; return [faixa(0, 9, 20, { metade: true }), faixa(9, 80, 20, { fixa: 4.5 }), faixa(80, 100, 14, { fixa: 16 }), faixa(100, 200, 14, { fixa: 20 }), faixa(200, null, 14, { fixa: 26 })]; } },
    shein: { nome: "SHEIN", cor: "#222", letra: "S", fundo: "#000", limite: 100,
      envios: [["shein", "Envio da SHEIN (comissão de 16%)"]],
      regra: function () { return [faixa(0, null, 16)]; } },
    ml: { nome: "Mercado Livre", cor: "#3483fa", letra: "ML", fundo: "#ffe600", limite: 60,
      envios: [["classico", "Mercado Envios · anúncio Clássico (13%)"], ["premium", "Mercado Envios · anúncio Premium (18%, parcelado sem juros)"],
               ["classico_gratis", "Frete grátis em tudo · anúncio Clássico (13%)"], ["premium_gratis", "Frete grátis em tudo · anúncio Premium (18%)"]],
      regra: function (peso, envio) {
        envio = envio || "classico";
        var pct = envio.indexOf("premium") === 0 ? 18 : 13, gratis = /gratis/.test(envio), c = pesoEm(CUSTO_UN_ML, peso), fa = gratis ? pesoEm(FRETE_ML_ABAIXO_79, peso) : 0;
        return [faixa(0, 19, pct, { fixa: c[0], ateMetade: true, freteFixo: fa }), faixa(19, 49, pct, { fixa: c[1], freteFixo: fa }), faixa(49, 79, pct, { fixa: c[2], freteFixo: fa }), faixa(79, null, pct, { freteFixo: pesoEm(FRETE_ML, peso) })];
      } }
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
    sino: '<path d="M6 9a6 6 0 0 1 12 0c0 5 2 7 2 7H4s2-2 2-7"/><path d="M10 19a2 2 0 0 0 4 0"/>',
    lua: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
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

  document.querySelectorAll("[data-simulador]").forEach(function (sec) {
    var r = sec.querySelector("[data-app]"), palco = sec.querySelector("[data-palco]"), entrada = sec.querySelector("[data-entrada]");
    if (!r) return;
    // Página só do simulador (/simulador): abre direto, sem "Entrar" e sem "Sair".
    if (!entrada) { iniciar(r); return; }
    var iniciado = false;
    // "Entrar na simulação" abre o sistema em tela cheia, como no celular do seller; "Sair" volta à página.
    function entrar() {
      if (!iniciado) { iniciar(r); iniciado = true; }
      palco.hidden = false; document.documentElement.classList.add("sp-travado");
      var b = palco.querySelector(".sp-palco-topo [data-sair]"); if (b) b.focus({ preventScroll: true });
      try { history.pushState({ simulador: 1 }, ""); } catch (e) {}
    }
    function sair(voltouPeloHistorico) {
      if (palco.hidden) return;
      palco.hidden = true; document.documentElement.classList.remove("sp-travado");
      if (!voltouPeloHistorico) { try { if (history.state && history.state.simulador) history.back(); } catch (e) {} }
      entrada.scrollIntoView({ block: "center" });
      var e2 = entrada.querySelector("[data-entrar]"); if (e2) e2.focus({ preventScroll: true });
    }
    entrada.querySelector("[data-entrar]").addEventListener("click", entrar);
    palco.querySelectorAll("[data-sair]").forEach(function (b) { b.addEventListener("click", function () { sair(false); }); });
    window.addEventListener("popstate", function () { sair(true); });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && !palco.hidden && !r.querySelector(".sp-janela")) sair(false); });
  });

  function iniciar(raiz) {
    var st = { tela: "catalogo", calc: 15, prod: 0, canal: "shopee", margem: 15, precoManual: null, versaoTit: 0, versaoDesc: 0, versaoFoto: 0, capa: 0,
      promo: { desconto: false, relampago: false, cupom: false }, vista: "celular", menuAberto: false, publicado: false,
      publicados: [], vendasAoVivo: 0, saldo: 0, valorPix: 200, autoPag: false, varOff: {}, comVar: false, extrato: [], pedidos: null, selecionados: {} };
    var N_PEDIDO = 2600417;
    function novoPedido(i, q, canal, preco, lucro) { return { n: "#" + (N_PEDIDO++), i: i, q: q, canal: canal, status: "pagar", preco: preco, lucro: lucro }; }
    st.pedidos = [novoPedido(0, 1, "shopee"), novoPedido(2, 2, "ml"), novoPedido(4, 1, "tiktok"), novoPedido(3, 3, "shein")];
    // Toda movimentação da carteira guarda o saldo antes e o saldo depois (extrato).
    function mov(desc, valor) { var antes = st.saldo; st.saldo = Math.round((st.saldo + valor) * 100) / 100; st.extrato.push({ d: desc, v: valor, antes: antes, depois: st.saldo }); }
    function valorPedido(pd) { return Math.round(custoDe(P[pd.i]) * pd.q * 100) / 100; }

    function aviso(txt) {
      var t = raiz.querySelector(".sp-toast"); if (!t) return;
      t.textContent = "💡 " + txt; t.hidden = false; t.classList.remove("sp-toast-on"); void t.offsetWidth; t.classList.add("sp-toast-on");
      clearTimeout(t._h); t._h = setTimeout(function () { t.hidden = true; }, Math.max(3800, txt.length * 55));
    }

    function menuAtivo() { return st.tela === "carteira" ? "carteira" : st.tela === "pedidos" ? "pedidos" : st.tela === "painel" ? "painel" : "catalogo"; }
    var INFO_MENU = {
      painel: "Painel: o resumo do dia, com as vendas, os pedidos e os avisos.",
      clark: "Clark: o assistente de IA do sistema, que responde dúvidas e faz tarefas por você.",
      pedidos: "Pedidos: as vendas das suas lojas chegam aqui. Você paga o custo e o galpão despacha.",
      manuais: "Pedidos manuais: para registrar uma venda feita fora do marketplace.",
      hoje: "Vendidos hoje: os produtos que mais venderam hoje no grupo, para você anunciar também.",
      carteira: "Carteira: coloque saldo por Pix e pague os pedidos com um clique.",
      catalogo: "Catálogo de produtos: os produtos do galpão, prontos para virar anúncio na sua loja.",
      marketing: "Marketing: onde você ativa as promoções, ofertas relâmpago e cupons dos anúncios.",
      dados: "Dados: os números da sua loja, como faturamento, lucro e produtos que mais vendem.",
      canal: "Canal Sistema Pro: as novidades e os avisos da equipe.",
      integracoes: "Minhas integrações: onde você conecta as suas lojas da Shopee, Mercado Livre, TikTok e SHEIN.",
      atendimento: "Atendimento: as perguntas e mensagens dos clientes das suas lojas, num lugar só.",
      etiqueta: "Minha etiqueta: o modelo da etiqueta e da declaração que vão no pacote.",
      videoaulas: "Videoaulas: o passo a passo em vídeo de cada parte do sistema.",
      chamados: "Chamados: para pedir ajuda à equipe e acompanhar a resposta.",
      sugestoes: "Sugestões: mande ideias de melhoria para o sistema.",
      sair: "Sair: encerra o acesso à sua conta."
    };
    var INFO_PROMO = {
      desconto: "Desconto: o preço riscado que aparece no anúncio todo dia.",
      relampago: "Oferta relâmpago: um desconto a mais por poucas horas, que puxa visitas.",
      cupom: "Cupom: o cliente aplica no carrinho e ganha um desconto por cima de tudo."
    };
    // Instruções de uso (08/12/2026, dono): aparecem na primeira vez; o "?" do topo abre de novo.
    var TOUR = [
      // 09/12/2026 (dono): antes do passo a passo, o que a equipe faz em cada plano
      ["Este é o simulador da Plataforma Pró", "Por ele você sobe os produtos nas suas lojas. Mas você não faz isso sozinho: <strong>nossa equipe sobe os anúncios para você, automaticamente</strong>." +
        '<div class="sp-planos">' +
        '<div class="sp-plano"><b>Básico</b><span class="sp-plano-n">200 anúncios</span><p>Nossa equipe sobe <strong>200 anúncios</strong> na sua loja, com títulos, fotos e descrições exclusivas e a <strong>logomarca da sua loja</strong>.</p><p class="sp-plano-voce">Você cria a loja, integra no sistema e cuida de subir e baixar os preços e as ofertas.</p></div>' +
        '<div class="sp-plano"><b>Intermediário</b><span class="sp-plano-n">400 por loja · 2 lojas</span><p>Nas <strong>duas lojas que você escolher</strong>, nossa equipe sobe <strong>400 anúncios em cada uma</strong>, exclusivos e com a sua logomarca.</p><p class="sp-plano-voce">Você cria as lojas, integra no sistema e cuida dos preços e das ofertas.</p></div>' +
        '<div class="sp-plano sp-plano-top"><b>Premium</b><span class="sp-plano-n">600 por loja · todos os marketplaces</span><p>Nossa equipe <strong>cria a sua loja em todos os marketplaces</strong>, sobe <strong>600 anúncios em cada uma</strong> e faz as operações de margem, oferta relâmpago e descontos.</p><p class="sp-plano-voce">Você tem um <strong>funcionário dentro da empresa</strong> à sua disposição para cuidar de tudo na sua loja.</p></div>' +
        "</div>"],
      ["Bem-vindo ao Sistema Pró", "Esta é uma simulação do sistema por dentro, igual ao que o seller usa. Pode clicar à vontade: nada é publicado de verdade."],
      ["1. Escolha um produto", "No <strong>Catálogo de produtos</strong>, os 5 primeiros estão liberados para o teste. Clique em <strong>Cadastrar</strong> em um deles."],
      ["2. Escolha a loja", "Escolha Shopee, Mercado Livre, TikTok Shop ou SHEIN. O sistema já preenche título, descrição, fotos e preço."],
      ["3. Mexa e veja o preço mudar", "Troque a <strong>margem</strong>, o <strong>envio</strong> e as <strong>promoções</strong>: o preço, o lucro e a prévia no celular mudam na hora."],
      ["4. Publique", "Clique em <strong>Publicar</strong> e veja o anúncio subir em até 3 minutos. Depois, chega uma venda em <strong>Pedidos</strong>."],
      ["5. Carteira e Pedidos", "No menu ao lado: em <strong>Carteira</strong> você coloca saldo por Pix; em <strong>Pedidos</strong> você paga e o galpão despacha."],
      ["Dica", "Cada botão mostra uma mensagem 💡 explicando o que ele faz. Para ver estas instruções de novo, toque no <strong>?</strong> lá em cima."],
      ["Você também pode subir os seus", "Além dos anúncios que a nossa equipe sobe automaticamente, <strong>você também pode subir anúncios manualmente</strong>, por dentro do sistema, quando quiser: escolhe o produto, a loja e a margem e publica, como neste simulador."]
    ];
    function abrirTour() { st.tourPasso = 0; st.janela = "tour"; desenhar(); }
    function fecharTour() { st.janela = null; try { localStorage.setItem("sp_tour_visto", "1"); } catch (e) {} desenhar(); }
    // ---------- Partes fixas: menu ao lado e topo ----------
    function lateral() {
      var h = '<aside class="sp-lateral' + (st.menuAberto ? " aberto" : "") + '"><div class="sp-logo"><span class="sp-logo-ic">' + ic("caixa") + '</span>SISTEMA PRO</div>' +
        '<div class="sp-perfil"><span class="sp-avatar">SL</span><span><strong>Sua loja</strong><small>voce@email.com</small></span></div><div class="sp-grupo">Menu</div><nav class="sp-menu">';
      MENU.forEach(function (m) {
        if (m[0] === "#") { h += '<div class="sp-grupo">' + m[1] + "</div>"; return; }
        var icone = m[0] === "clark" ? '<span class="sp-clark"></span>' : ic(m[0]);
        var aPagarN = st.pedidos.filter(function (x) { return x.status === "pagar"; }).length;
        var extra = m[0] === "canal" ? '<span class="sp-badge">13</span>' : m[0] === "pedidos" && aPagarN ? '<span class="sp-badge">' + aPagarN + "</span>" : "";
        h += '<button type="button" data-menu="' + m[0] + '" class="' + (m[0] === menuAtivo() ? "ativo" : "") + '">' + icone + "<span>" + m[1] + "</span>" + extra + "</button>";
      });
      return h + '</nav><button type="button" class="sp-sair" data-menu="sair">' + ic("sair") + "<span>Sair</span></button></aside>";
    }
    function topo() {
      return '<header class="sp-topo"><button type="button" class="sp-hamb" data-hamb aria-label="Abrir o menu">' + ic("menu") + '</button>' +
        '<span class="sp-natal">Simulador do Sistema Pró</span><span class="sp-topo-dir"><button type="button" class="sp-sino' + (st.sinoToca ? " tocando" : "") + '" data-sino aria-label="Notificações de vendas">' + ic("sino") + (st.sinoN ? '<span class="sp-sino-n">' + st.sinoN + "</span>" : "") + '</button><button type="button" class="sp-ajuda-btn" data-tour aria-label="Como usar o simulador">?</button><button type="button" class="sp-saldo" data-menu="carteira">Saldo <strong>' + brl(st.saldo) + '</strong></button>' +
        '<span class="sp-bandeira">🇧🇷</span><button type="button" class="sp-tema" data-tema aria-label="' + (st.claro ? "Usar o tema escuro" : "Usar o tema claro") + '">' + ic(st.claro ? "lua" : "sol") + "</button></span></header>";
    }

    // ---------- Tela 1: Catálogo de produtos ----------
    function cartaoTestavel(p, i) {
      var custo = custoDe(p), venda = precoParaMargem(CANAIS.shopee.regra(p.peso), custo, st.calc);
      return '<article class="sp-card"><div class="sp-card-foto"><span class="sp-estoque">' + ic("check") + ' Em Estoque</span><img src="' + esc(foto(p.fotos[0])) + '" alt="" loading="lazy">' +
        (p.fotos.length > 1 ? '<span class="sp-pontos">' + p.fotos.map(function (_, k) { return "<i" + (k ? "" : ' class="on"') + "></i>"; }).join("") + "</span>" : "") +
        '<span class="sp-teste">Teste agora</span></div><div class="sp-card-corpo"><h4>' + esc(p.nome) + "</h4>" +
        (p.variacoes ? '<span class="sp-chip-q">Variações: ' + esc(p.variacoes) + "</span>" : '<span class="sp-chip-q">Quantidade: 1 unidade</span>') +
        '<div class="sp-valores"><div><small>Custo (exemplo)</small><strong>' + brl(custo) + '</strong></div><div><small>Venda sugerida</small><strong class="verde">' + (venda ? brl(venda) : "—") + "</strong></div></div>" +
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
        abas1("catalogo") +
        '<div class="sp-abas2"><button type="button" class="on">' + ic("catalogo") + " Catálogo de produtos</button><button type=\"button\" data-ir=\"kits\">Catálogo de kits</button>" +
        ["Meus produtos do marketplace", "Sem vínculo", "Preço competitivo ML", "Sincronizar lojas", "Reservar estoque"].map(function (t) { return '<button type="button" data-aba>' + t + "</button>"; }).join("") +
        '<button type="button" class="sp-criar-kit" data-ir="criar">' + ic("mais") + " Criar kit</button></div>" +
        '<div class="sp-busca"><span>' + ic("busca") + '<input type="search" placeholder="Buscar por nome, SKU, marca ou EAN" data-busca aria-label="Buscar produto"></span><button type="button" class="sp-btn-buscar" data-buscar>Buscar</button><button type="button" class="sp-filtros" data-aba>' + ic("filtro") + " Filtros</button></div>" +
        '<div class="sp-cats">' + CATEGORIAS.map(function (c, k) { return '<button type="button" data-cat class="' + (k ? "" : "on") + '">' + c + "</button>"; }).join("") + "</div>" +
        '<div class="sp-calc"><span>' + ic("calc") + ' Calculadora de lucro</span>' + PCTS.map(function (p) { return '<button type="button" data-calc="' + p + '" class="' + (p === st.calc ? "on" : "") + '">' + p + "%</button>"; }).join("") + "</div>" +
        '<p class="sp-dica">Os 5 primeiros produtos estão liberados para o teste: clique em <strong>Cadastrar</strong>.</p>' +
        '<div class="sp-grade">' + P.map(cartaoTestavel).join("") + V.map(cartaoBloqueado).join("") + "</div>" + FIM_CATALOGO;
      return h;
    }

    // ---------- Carteira: colocar saldo por Pix ----------
    function qrFalso() {
      // Desenho de QR só ilustrativo (não é cobrança nem código Pix).
      var n = 25, h = "", sem = 7;
      function r() { sem = (sem * 9301 + 49297) % 233280; return sem / 233280; }
      function canto(x, y) { return '<rect x="' + x + '" y="' + y + '" width="7" height="7" fill="#111"/><rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="5" height="5" fill="#fff"/><rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="3" height="3" fill="#111"/>'; }
      for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) { var noCanto = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9); if (!noCanto && r() > 0.52) h += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="#111"/>'; }
      return '<svg class="sp-qr" viewBox="-2 -2 29 29" role="img" aria-label="QR Code ilustrativo"><rect x="-2" y="-2" width="29" height="29" fill="#fff"/>' + h + canto(0, 0) + canto(n - 7, 0) + canto(0, n - 7) + "</svg>";
    }
    function telaCarteira() {
      var h = '<div class="sp-cab"><span class="sp-cab-ic">' + ic("carteira") + '</span><div><h3>Carteira</h3><p>Coloque saldo por Pix e pague os pedidos com um clique</p></div></div>' +
        '<div class="sp-cart"><section class="sp-bloco sp-saldo-box"><small>Saldo disponível</small><strong>' + brl(st.saldo) + '</strong><p>O saldo paga o custo dos pedidos. Pagou, o galpão separa e despacha.</p><button type="button" class="sp-btn sp-btn-contorno" data-menu="pedidos">' + ic("pedidos") + " Ir para Pedidos</button></section>" +
        '<section class="sp-bloco"><h4>Colocar saldo</h4>';
      if (st.pix === "gerado") {
        h += '<div class="sp-pix"><div class="sp-pix-qr">' + qrFalso() + '<span class="sp-pix-sim">SIMULAÇÃO</span></div><div><p class="sp-pix-valor">' + brl(st.valorPix) + '</p><p>Escaneie o QR Code no app do seu banco ou use o Pix copia e cola.</p><div class="sp-select sp-mono">Código de exemplo: não é uma cobrança</div><p class="sp-pix-espera"><span class="sp-gira"></span> Aguardando o pagamento…</p><button type="button" class="sp-btn sp-btn-roxo" data-pix-pago>Já paguei (simular)</button><button type="button" class="sp-btn-cinza" data-pix-cancelar>Cancelar</button></div></div>';
      } else if (st.pix === "pago") {
        h += '<div class="sp-pix-ok"><span>' + ic("check") + '</span><h4>Pagamento recebido!</h4><p><strong>' + brl(st.ultimoPix) + "</strong> caiu na sua carteira.</p>" + recibo(st.reciboPix) + "<div class=\"sp-linha-btn\"><button type=\"button\" class=\"sp-btn sp-btn-roxo\" data-menu=\"pedidos\">" + (st.pedidos.some(function (p) { return p.status === "pagar"; }) ? "Pagar meus pedidos" : "Ver meus pedidos") + "</button><button type=\"button\" class=\"sp-btn-cinza\" data-pix-novo>Colocar mais saldo</button></div></div>";
      } else {
        h += '<label class="sp-rot">Quanto você quer colocar?</label><div class="sp-pcts sp-valores-pix">' + [50, 100, 200, 500, 1000].map(function (v) { return '<button type="button" data-pix-valor="' + v + '" class="' + (v === st.valorPix ? "on" : "") + '">' + brl(v) + "</button>"; }).join("") +
          '<label class="sp-outro">outro R$ <input type="number" min="10" max="50000" data-pix-outro value="' + ([50, 100, 200, 500, 1000].indexOf(st.valorPix) < 0 ? st.valorPix : "") + '" aria-label="Outro valor"></label></div>' +
          '<button type="button" class="sp-btn sp-btn-roxo" data-pix-gerar>Gerar QR Code Pix de ' + brl(st.valorPix) + "</button>";
      }
      h += "</section></div>" +
        '<section class="sp-bloco sp-auto' + (st.autoPag ? " on" : "") + '"><div class="sp-bloco-cab"><div><h4>Pagamento automático ' + (st.autoPag ? "ligado" : "desligado") + "</h4><p>" + (st.autoPag ? "Cada pedido é pago sozinho quando chega, se houver saldo." : "Ligado, cada pedido é pago sozinho quando chega, se houver saldo.") + '</p></div><button type="button" class="sp-btn ' + (st.autoPag ? "sp-btn-contorno" : "sp-btn-roxo") + ' sp-publicar" data-auto>' + (st.autoPag ? "Desligar" : "Ligar") + "</button></div>" +
        '<p class="sp-auto-dica">Com o pagamento automático, você não precisa entrar no sistema para pagar: a venda chega, o saldo paga e o galpão já despacha.</p></section>' +
        '<section class="sp-bloco"><h4>Extrato</h4>' + (st.extrato.length ? '<div class="sp-rolar"><table class="sp-tab sp-extrato"><thead><tr><th>Movimentação</th><th>Saldo antes</th><th>Valor</th><th>Saldo depois</th></tr></thead><tbody>' + st.extrato.slice().reverse().map(function (e) { return "<tr><th>" + esc(e.d) + "</th><td>" + brl(e.antes) + '</td><td class="' + (e.v < 0 ? "neg" : "pos") + '">' + (e.v < 0 ? "− " : "+ ") + brl(Math.abs(e.v)) + '</td><td class="sp-depois">' + brl(e.depois) + "</td></tr>"; }).join("") + "</tbody></table></div>" : '<p class="sp-vazio">Nenhuma movimentação ainda.</p>') + "</section>";
      return h;
    }

    // ---------- Pedidos: pagar e despachar ----------
    var STATUS = { pagar: ["Aguardando pagamento", "amarelo"], pago: ["Pago · separando no galpão", "roxo"], embalado: ["Embalado · nota fiscal emitida", "roxo"], despachado: ["Despachado", "verde"] };
    function telaPedidos() {
      var aPagar = st.pedidos.filter(function (p) { return p.status === "pagar"; });
      var sel = aPagar.filter(function (p) { return st.selecionados[p.n]; }), total = sel.reduce(function (s2, p) { return s2 + valorPedido(p); }, 0);
      var h = '<div class="sp-cab"><span class="sp-cab-ic">' + ic("pedidos") + '</span><div><h3>Pedidos</h3><p>As vendas das suas lojas chegam aqui. Pague o custo e o galpão despacha.</p></div></div>' +
        '<p class="sp-auto-linha">Pagamento automático: <strong>' + (st.autoPag ? "ligado" : "desligado") + '</strong> <button type="button" data-menu="carteira">' + (st.autoPag ? "ver na Carteira" : "ligar na Carteira") + "</button></p>" +
        (aPagar.length ? '<div class="sp-aviso-ped"><strong>' + aPagar.length + (aPagar.length > 1 ? " pedidos aguardam" : " pedido aguarda") + " pagamento</strong><span>Selecione e pague com o saldo da carteira.</span></div>" : "") +
        '<div class="sp-ped-barra"><label class="sp-check"><input type="checkbox" data-sel-todos' + (aPagar.length && sel.length === aPagar.length ? " checked" : "") + '> Selecionar todos a pagar</label><span>Saldo: <strong>' + brl(st.saldo) + "</strong></span>" +
        '<button type="button" class="sp-btn sp-btn-roxo sp-publicar" data-pagar' + (sel.length ? "" : " disabled") + ">Pagar " + (sel.length ? sel.length + (sel.length > 1 ? " pedidos" : " pedido") + " · " + brl(total) : "pedidos") + "</button></div>" +
        (st.reciboPed ? '<div class="sp-recibo-box"><h5>Último pagamento</h5>' + recibo(st.reciboPed) + "</div>" : "") +
        '<div class="sp-pedidos">' + st.pedidos.slice().reverse().map(function (pd) {
          var p = P[pd.i], stt = STATUS[pd.status], c = CANAIS[pd.canal];
          return '<article class="sp-ped"><label class="sp-check">' + (pd.status === "pagar" ? '<input type="checkbox" data-sel="' + pd.n + '"' + (st.selecionados[pd.n] ? " checked" : "") + ' aria-label="Selecionar pedido ' + pd.n + '">' : "") + '</label><img src="' + esc(foto(p.fotos[0])) + '" alt="" loading="lazy"><div class="sp-ped-txt"><strong>' + esc(p.nome) + '</strong><small><span class="sp-mk-ic" style="background:' + c.fundo + ";color:" + (pd.canal === "ml" ? "#2d3277" : "#fff") + '">' + c.letra + "</span> " + c.nome + " · pedido " + pd.n + " · " + pd.q + (pd.q > 1 ? " unidades" : " unidade") + "</small>" +
            (pd.preco ? '<small class="sp-ped-venda">Venda de ' + brl(pd.preco) + " · seu lucro " + brl(pd.lucro) + "</small>" : "") +
            (pd.status === "despachado" ? '<small class="sp-rastreio">🚚 Saiu do galpão · código de rastreio enviado ao comprador</small>' : "") + '</div><div class="sp-ped-dir"><b>' + brl(valorPedido(pd)) + '</b><span class="sp-status ' + stt[1] + '">' + stt[0] + "</span></div></article>";
        }).join("") + "</div>" +
        '<p class="sp-dica">Pedidos de exemplo, sem dados de comprador. Na sua conta, as vendas das suas lojas entram aqui sozinhas.</p>';
      return h;
    }
    // Pagamento automático: paga os pedidos que esperam, do mais antigo para o mais novo, enquanto houver saldo.
    function pagarSozinho() {
      if (!st.autoPag) return 0;
      var pagos = [];
      st.pedidos.forEach(function (pd) { if (pd.status === "pagar" && valorPedido(pd) <= st.saldo + 0.001) { mov("Pagamento automático do pedido " + pd.n + " (" + P[pd.i].nome + ")", -valorPedido(pd)); delete st.selecionados[pd.n]; pagos.push(pd); } });
      if (pagos.length) { var tot2 = pagos.reduce(function (a, p) { return a + valorPedido(p); }, 0); st.reciboPed = [["Saldo antes", Math.round((st.saldo + tot2) * 100) / 100]].concat(pagos.map(function (p) { return ["Pedido " + p.n + " · " + P[p.i].nome + " (automático)", -valorPedido(p)]; })).concat([["Total pago", -tot2, 2], ["Saldo agora", st.saldo, 1]]); despachar(pagos); }
      return pagos.length;
    }
    // Recibo: linhas [texto, valor, tipo] (tipo 1 = saldo final, 2 = total).
    function recibo(linhas) {
      if (!linhas) return "";
      return '<dl class="sp-recibo">' + linhas.map(function (l) {
        var cls = l[2] === 1 ? "final" : l[2] === 2 ? "total" : l[1] < 0 ? "neg" : "";
        var val = l[2] === 1 || l[0] === "Saldo antes" ? brl(l[1]) : (l[1] < 0 ? "− " : "+ ") + brl(Math.abs(l[1]));
        return '<div class="' + cls + '"><dt>' + esc(l[0]) + "</dt><dd>" + val + "</dd></div>";
      }).join("") + "</dl>";
    }
    // ---------- Painel: vendas de hoje, faturamento e lucro (08/12/2026, dono) ----------
    function telaPainel() {
      var vendas = st.pedidos.filter(function (p) { return p.preco; });
      var fat = vendas.reduce(function (a, p) { return a + p.preco; }, 0), luc = vendas.reduce(function (a, p) { return a + p.lucro; }, 0), un = vendas.reduce(function (a, p) { return a + p.q; }, 0);
      var aPagar = st.pedidos.filter(function (p) { return p.status === "pagar"; }), aPagarV = aPagar.reduce(function (a, p) { return a + valorPedido(p); }, 0);
      var porLoja = ORDEM.map(function (k) { var vs = vendas.filter(function (p) { return p.canal === k; }); return [k, vs.length, vs.reduce(function (a, p) { return a + p.preco; }, 0)]; }).filter(function (x) { return x[1]; });
      var h = '<div class="sp-cab"><span class="sp-cab-ic">' + ic("painel") + '</span><div><h3>Painel</h3><p>O resumo do dia da sua loja</p></div></div>';
      if (aPagar.length) h += '<div class="sp-aviso-ped"><strong>' + aPagar.length + (aPagar.length > 1 ? " pedidos aguardam" : " pedido aguarda") + " pagamento · " + brl(aPagarV) + '</strong><button type="button" class="sp-btn sp-btn-roxo sp-publicar" data-menu="pedidos">Pagar agora</button></div>';
      h += '<div class="sp-kpis">' +
        '<div class="sp-kpi destaque"><small><i class="sp-ao-vivo"></i> Vendas de hoje</small><b>' + vendas.length + "</b><span>pedido" + (vendas.length === 1 ? "" : "s") + " · " + un + " unidade" + (un === 1 ? "" : "s") + "</span></div>" +
        '<div class="sp-kpi"><small>Faturamento de hoje</small><b>' + brl(fat) + "</b><span>valor das vendas nos marketplaces</span></div>" +
        '<div class="sp-kpi"><small>Seu lucro de hoje</small><b class="sp-verde">' + brl(luc) + "</b><span>depois das taxas e do custo</span></div>" +
        '<div class="sp-kpi"><small>Saldo da carteira</small><b>' + brl(st.saldo) + '</b><span><button type="button" class="sp-link" data-menu="carteira">colocar saldo</button></span></div></div>';
      if (porLoja.length) h += '<section class="sp-bloco"><h4>Vendas por loja</h4><div class="sp-lojas-v">' + porLoja.map(function (x) { var c = CANAIS[x[0]]; return '<div><span class="sp-mk-ic" style="background:' + c.fundo + ";color:" + (x[0] === "ml" ? "#2d3277" : "#fff") + '">' + c.letra + "</span><strong>" + c.nome + "</strong><span>" + x[1] + " ped. · " + brl(x[2]) + "</span></div>"; }).join("") + "</div></section>";
      h += '<section class="sp-bloco"><h4>Últimos pedidos</h4>' + (vendas.length ? '<div class="sp-ult">' + vendas.slice().reverse().slice(0, 8).map(function (p) {
        var c = CANAIS[p.canal]; return '<button type="button" class="sp-ult-i" data-menu="pedidos"><img src="' + esc(foto(P[p.i].fotos[0])) + '" alt=""><span><strong>' + esc(P[p.i].nome) + "</strong><small>" + c.nome + " · " + p.q + " un. · " + brl(p.preco) + '</small></span><em class="sp-status ' + STATUS[p.status][1] + '">' + STATUS[p.status][0].split(" ·")[0] + "</em></button>";
      }).join("") + "</div>" : '<p class="sp-vazio">Nenhuma venda ainda. Publique um anúncio no <strong>Catálogo de produtos</strong> e acompanhe as vendas caindo aqui.</p>') + "</section>";
      return h;
    }
    // ---------- Vendas caindo ao vivo (08/12/2026, dono) ----------
    // Só depois que a pessoa publica um anúncio: a 1ª venda cai em ~9 s, depois uma a cada 30-50 s
    // (no máximo 6), com o "plin plin" e o aviso no topo. A 1ª abre as instruções.
    var MAX_VENDAS = 6, timerVenda = null, audio = null;
    // "Cha-ching" de caixa registradora (o mesmo do painel do sistema): chiado curto + sino.
    function plin() {
      try {
        audio = audio || new (window.AudioContext || window.webkitAudioContext)();
        if (audio.state === "suspended") audio.resume();
        var a = audio, t = a.currentTime;
        var tam = Math.floor(a.sampleRate * 0.09), buf = a.createBuffer(1, tam, a.sampleRate), d = buf.getChannelData(0);
        for (var i = 0; i < tam; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / tam);
        var ruido = a.createBufferSource(), filtro = a.createBiquadFilter(), gr = a.createGain();
        ruido.buffer = buf; filtro.type = "highpass"; filtro.frequency.value = 3500; gr.gain.setValueAtTime(0.35, t);
        ruido.connect(filtro); filtro.connect(gr); gr.connect(a.destination); ruido.start(t);
        [[2093, 0.22], [2637, 0.16], [4186, 0.06]].forEach(function (n) {
          var o = a.createOscillator(), g = a.createGain(), t0 = t + 0.07;
          o.type = "sine"; o.frequency.value = n[0];
          g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(n[1], t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.9);
          o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + 0.95);
        });
      } catch (e) { /* sem som neste navegador */ }
    }
    function agendarVenda(ms) { if (timerVenda || st.vendasAoVivo >= MAX_VENDAS || !st.publicados.length) return; timerVenda = setTimeout(function () { timerVenda = null; cairVenda(); }, ms); }
    function cairVenda() {
      // Simulador fechado ou aba escondida: espera e tenta de novo.
      if (document.hidden || !raiz.offsetParent) { agendarVenda(5000); return; }
      var a = st.publicados[Math.floor(Math.random() * st.publicados.length)], q = Math.random() < 0.25 ? 2 : 1;
      var pd = novoPedido(a.i, q, a.canal, a.preco * q, a.lucro * q);
      st.pedidos.push(pd); st.vendasAoVivo++;
      var pagos = pagarSozinho();
      plin();
      st.sinoN = (st.sinoN || 0) + 1; st.sinoToca = true; clearTimeout(st.sinoT); st.sinoT = setTimeout(function () { st.sinoToca = false; var sb = raiz.querySelector(".sp-sino"); if (sb) sb.classList.remove("tocando"); }, 2200);
      st.push = { pd: pd, pago: !!pagos };
      if (st.vendasAoVivo === 1) { st.vendaInfo = pd; if (!st.janela) st.janela = "venda"; else st.vendaPendente = true; }
      desenhar();
      clearTimeout(st.pushT); st.pushT = setTimeout(function () { st.push = null; var b = raiz.querySelector(".sp-push"); if (b) b.remove(); }, 6500);
      agendarVenda(30000 + Math.random() * 20000);
    }
    function pushHtml() {
      if (!st.push || st.janela === "venda") return "";
      var pd = st.push.pd, c = CANAIS[pd.canal];
      return '<button type="button" class="sp-push" data-menu="pedidos"><span class="sp-push-ic">' + ic("caixa") + '</span><span><b>Sistema Pro · agora</b><strong>💰 Nova venda ' + naLoja(pd.canal) + "!</strong><small>" + esc(P[pd.i].nome) + " · " + brl(pd.preco) + (st.push.pago ? " · paga no automático" : " · toque para pagar") + "</small></span></button>";
    }
    function despachar(lista) {
      lista.forEach(function (pd) { pd.status = "pago"; });
      setTimeout(function () { lista.forEach(function (pd) { pd.status = "embalado"; }); if (st.tela === "pedidos") desenhar(); }, 1600);
      setTimeout(function () { lista.forEach(function (pd) { pd.status = "despachado"; }); if (st.tela === "pedidos") desenhar(); aviso(lista.length > 1 ? "Pedidos despachados!" : "Pedido despachado!"); }, 3400);
    }

    // ---------- Kits: catálogo de kits e "Criar kit" ----------
    var FIM_CATALOGO = '<div class="sp-fim-cat">' + ic("cadeado") + '<p><strong>São mais de 1.400 produtos disponíveis no catálogo.</strong> Catálogo disponível apenas para usuários.</p></div>';
    function abas1(ativa) {
      var op = [["catalogo", "catalogo", "Catálogo individual"], ["kits", "caixa", "Kits do Sistema Pro"], ["variacoes", "lista", "Catálogo com variação"]];
      return '<div class="sp-abas1">' + op.map(function (o) { return '<button type="button" data-ir="' + o[0] + '" class="' + (o[0] === ativa ? "on" : "") + '">' + ic(o[1]) + " " + o[2] + "</button>"; }).join("") + "</div>";
    }
    // ---------- Catálogo com variação: um anúncio com todas as variações ----------
    var VAR_TRAVADAS = V.filter(function (v) { return /sortid|cores|cor |gel|escova de fitagem|scrunchie|lip oil|gloss/i.test(v[1]); }).slice(0, 8);
    function telaVariacoes() {
      var comGrade = P.map(function (p, i) { return { p: p, i: i }; }).filter(function (x) { return x.p.grade && x.p.grade.length; });
      return '<div class="sp-cab"><span class="sp-cab-ic">' + ic("lista") + '</span><div><h3>Catálogo com variação</h3><p>Produtos com variações (cor, sabor, voltagem): um anúncio com todas elas</p></div></div>' + abas1("variacoes") +
        '<div class="sp-passo-a-passo"><h4>Para que serve</h4><ol><li>Em vez de um anúncio para cada cor ou tamanho, sai <strong>um anúncio só com todas as opções</strong>.</li><li>O cliente escolhe a variação na página do anúncio.</li><li>O sistema liga cada variação ao estoque do galpão e manda a certa no pedido.</li></ol></div>' +
        '<div class="sp-grade">' + comGrade.map(function (x) {
          var p = x.p, custo = custoDe(p), venda = precoParaMargem(CANAIS.shopee.regra(p.peso), custo, st.calc);
          return '<article class="sp-card"><div class="sp-card-foto"><span class="sp-estoque">' + ic("check") + " " + p.grade.length + ' variações</span><img src="' + esc(foto(p.fotos[0])) + '" alt="" loading="lazy"><span class="sp-teste">Teste agora</span></div><div class="sp-card-corpo"><h4>' + esc(p.nome) + "</h4>" +
            '<div class="sp-var-chips">' + p.grade.map(function (g) { return "<span>" + esc(g[0]) + "</span>"; }).join("") + "</div>" +
            '<div class="sp-valores"><div><small>Custo (exemplo)</small><strong>' + brl(custo) + '</strong></div><div><small>Venda sugerida</small><strong class="verde">' + (venda ? brl(venda) : "—") + "</strong></div></div>" +
            '<button type="button" class="sp-btn sp-btn-roxo" data-cadastrar-var="' + x.i + '">' + ic("mais") + " Cadastrar com variações</button></div></article>";
        }).join("") + VAR_TRAVADAS.map(function (v) {
          return '<article class="sp-card sp-card-bloq"><div class="sp-card-foto"><span class="sp-estoque">' + ic("check") + ' Várias variações</span><img src="' + esc(foto(v[0])) + '" alt="" loading="lazy"></div><div class="sp-card-corpo"><h4>' + esc(v[1]) + '</h4><div class="sp-valores sp-valores-bloq">' + ic("cadeado") + "<span>Valor de produtos do catálogo disponível apenas para usuários</span></div>" +
            '<button type="button" class="sp-btn sp-btn-roxo" data-bloq>' + ic("mais") + " Cadastrar com variações</button></div></article>";
        }).join("") + "</div>" + FIM_CATALOGO;
    }
    var KITS = V.filter(function (v) { return /^kit/i.test(v[1]); });
    function abasKits(ativa) {
      return abas1("kits");
    }
    function telaKits() {
      return '<div class="sp-cab"><span class="sp-cab-ic">' + ic("caixa") + '</span><div><h3>Catálogo de kits</h3><p>Monte kits com os produtos do galpão e aumente suas vendas</p></div><button type="button" class="sp-btn sp-btn-roxo sp-cab-btn" data-ir="criar">' + ic("mais") + " Criar kit</button></div>" + abasKits() +
        '<div class="sp-busca"><span>' + ic("busca") + '<input type="search" placeholder="Kit, SKU ou unidade" aria-label="Buscar kit"></span><button type="button" class="sp-btn-buscar" data-buscar>Buscar</button></div>' +
        '<div class="sp-passo-a-passo"><h4>Como se monta um kit no sistema</h4><ol>' +
        ["Clique em <strong>Criar kit</strong>", "Escolha as unidades do galpão e a quantidade de cada uma", "O sistema soma o custo e o estoque do kit", "A IA cria o nome, a foto e a descrição", "O sistema calcula o preço de venda com a sua margem", "Salve e publique nas suas lojas"].map(function (t) { return "<li>" + t + "</li>"; }).join("") +
        '</ol><button type="button" class="sp-btn sp-btn-roxo" data-ir="criar">' + ic("mais") + " Montar um kit agora</button></div>" +
        '<div class="sp-grade">' + KITS.map(function (v) {
          return '<article class="sp-card sp-card-bloq"><div class="sp-card-foto"><span class="sp-estoque">' + ic("check") + ' Ativo</span><img src="' + esc(foto(v[0])) + '" alt="" loading="lazy"></div><div class="sp-card-corpo"><h4>' + esc(v[1]) + '</h4><span class="sp-chip-q">Kit do Sistema Pro</span><div class="sp-valores sp-valores-bloq">' + ic("cadeado") + "<span>Valor de produtos do catálogo disponível apenas para usuários</span></div>" +
            '<button type="button" class="sp-btn sp-btn-roxo" data-bloq>' + ic("mais") + " Cadastrar</button></div></article>";
        }).join("") + "</div>" + FIM_CATALOGO;
    }
    function kitItens() { return st.kitItens || []; }
    function kitCusto() { return kitItens().reduce(function (s, it) { return s + custoDe(P[it.i]) * it.q; }, 0); }
    function kitPeso() { return kitItens().reduce(function (s, it) { return s + (P[it.i].peso || 0.3) * it.q; }, 0); }
    var CURTOS = ["CAPABATERIA", "3POCOMPACTO", "GARRAFA800", "GARRAFALED", "KITCHALEIRA"];
    var NOMES_CURTOS = ["Capa de Bateria", "Kit 3 Pó Compacto", "Garrafa Térmica 800 ml", "Garrafa Térmica LED", "Kit Chaleira"];
    function kitSku() { var t = kitItens(); return t.length ? ("KIT-" + t.map(function (it) { return it.q + CURTOS[it.i]; }).join("+")).slice(0, 60) : "KIT-"; }
    function kitNomeIa(versao) {
      var t = kitItens(); if (!t.length) return "";
      var partes = t.map(function (it) { return (it.q > 1 ? it.q + " " : "") + NOMES_CURTOS[it.i]; });
      var base = "Kit " + partes.join(" + ");
      return [base, base + " Pronto para Presente", "Kit Completo: " + partes.join(", "), base + " Envio Rápido", "Combo " + partes.join(" e ")][versao % 5];
    }
    function kitProduto() {
      var t = kitItens(), nome = st.kitNome || kitNomeIa(0);
      return { id: "kit", nome: nome, custo: kitCusto() / FATOR, peso: Math.max(0.3, kitPeso()), fotos: t.map(function (it) { return P[it.i].fotos[0]; }), colagem: t.map(function (it) { return P[it.i].fotos[0]; }),
        titulos: [0, 1, 2, 3, 4].map(kitNomeIa), pontos: t.map(function (it) { return it.q + "× " + P[it.i].nome; }).concat(["Tudo num só pedido, com uma nota fiscal", "Sai do galpão já montado"]), variacoes: "" };
    }
    function telaCriarKit() {
      var t = kitItens(), busca = (st.buscaU || "").toLowerCase(), c = CANAIS[st.kitCanal || "shopee"];
      var custo = kitCusto(), venda = t.length ? precoParaMargem(c.regra(Math.max(0.3, kitPeso())), custo, st.kitMargem) : null;
      var unidades = P.map(function (p, i) { return { p: p, i: i }; }).filter(function (x) { return !busca || x.p.nome.toLowerCase().indexOf(busca) >= 0; });
      var travadas = V.filter(function (v) { return !/^kit/i.test(v[1]) && (!busca || v[1].toLowerCase().indexOf(busca) >= 0); }).slice(0, 12);
      var h = '<div class="sp-migalha"><button type="button" data-ir="kits">← Catálogo de kits</button></div><div class="sp-pub-topo"><h3>Criar kit</h3><span class="sp-hoje">' + (t.length ? t.length + (t.length > 1 ? " unidades diferentes" : " unidade") : "Composição a definir") + "</span></div>" +
        '<p class="sp-sub">Escolha as unidades do galpão. O sistema soma o custo, o estoque e calcula o preço.</p><div class="sp-kit">' +
        '<section class="sp-bloco sp-unidades"><h4>Unidades do galpão</h4><span class="sp-busca-u">' + ic("busca") + '<input type="search" data-busca-u value="' + esc(st.buscaU || "") + '" placeholder="Nome, SKU ou EAN" aria-label="Buscar unidade"></span><div class="sp-unidades-lista">' +
        unidades.map(function (x) { return '<div class="sp-un"><img src="' + esc(foto(x.p.fotos[0])) + '" alt="" loading="lazy"><span><strong>' + esc(x.p.nome) + "</strong><small>Custo " + brl(custoDe(x.p)) + '</small></span><button type="button" data-kit-add="' + x.i + '" aria-label="Adicionar ao kit">' + ic("mais") + "</button></div>"; }).join("") +
        travadas.map(function (v) { return '<div class="sp-un sp-un-bloq"><img src="' + esc(foto(v[0])) + '" alt="" loading="lazy"><span><strong>' + esc(v[1]) + "</strong><small>" + ic("cadeado") + ' Só para usuários</small></span><button type="button" data-bloq aria-label="Disponível só para usuários">' + ic("cadeado") + "</button></div>"; }).join("") +
        (unidades.length + travadas.length ? "" : '<p class="sp-vazio">Nenhuma unidade encontrada.</p>') + "</div></section>" +
        '<section class="sp-bloco sp-nokit"><h4>No kit</h4>' + (t.length ? '<div class="sp-itens">' + t.map(function (it, k) {
          var p = P[it.i]; return '<div class="sp-item"><img src="' + esc(foto(p.fotos[0])) + '" alt=""><span><strong>' + esc(p.nome) + "</strong><small>" + brl(custoDe(p)) + ' cada</small></span><span class="sp-qtd-ctl"><button type="button" data-kit-menos="' + k + '" aria-label="Uma a menos">−</button><b>' + it.q + '</b><button type="button" data-kit-mais="' + k + '" aria-label="Uma a mais">+</button></span></div>';
        }).join("") + "</div>" : '<p class="sp-vazio">Nenhuma unidade no kit. Clique em <strong>+</strong> numa unidade ao lado.</p>') +
        '<dl class="sp-kit-num"><div><dt>Custo do kit (exemplo)</dt><dd>' + brl(custo) + '</dd></div><div><dt>Estoque do kit</dt><dd>' + (t.length ? "Disponível no galpão" : "—") + "</dd></div></dl>" +
        '<label class="sp-rot">Foto do kit</label><div class="sp-kit-foto">' + (t.length && st.kitFoto ? ftHtml({ colagem: t.map(function (it) { return P[it.i].fotos[0]; }) }) : '<span class="sp-ft sp-ft-vazia">Foto do kit</span>') +
        '<span class="sp-linha-btn"><button type="button" class="sp-ia" data-kit-foto' + (t.length ? "" : " disabled") + '>✦ Montar com as fotos</button><button type="button" class="sp-ia" data-aba>Enviar foto</button></span></div>' +
        '<label class="sp-rot">Nome do kit</label><div class="sp-linha"><input type="text" readonly value="' + esc(st.kitNome || "") + '" placeholder="Kit 10 escovas + 2 toucas" aria-label="Nome do kit"><button type="button" class="sp-ia" data-kit-ia' + (t.length ? "" : " disabled") + '>✦ Gerar com IA</button></div>' +
        '<label class="sp-rot">Preço para</label><div class="sp-lojas">' + ORDEM.map(function (k) { return '<button type="button" data-kit-canal="' + k + '" class="' + (k === (st.kitCanal || "shopee") ? "on" : "") + '"><span class="sp-mk-ic" style="background:' + CANAIS[k].fundo + ";color:" + (k === "ml" ? "#2d3277" : "#fff") + '">' + CANAIS[k].letra + "</span>" + CANAIS[k].nome + "</button>"; }).join("") + "</div>" +
        '<label class="sp-rot">Lucro <small>sobre o preço de venda, depois das taxas do marketplace</small></label><div class="sp-pcts">' + PCTS.map(function (q) { return '<button type="button" data-kit-margem="' + q + '" class="' + (q === st.kitMargem ? "on" : "") + '">' + q + "%</button>"; }).join("") + "</div>" +
        '<div class="sp-dois"><div><label class="sp-rot">SKU do kit</label><div class="sp-select sp-mono">' + esc(kitSku()) + '</div></div><div><label class="sp-rot">Preço de venda</label><div class="sp-select sp-mono sp-forte">' + (venda ? brl(venda) : "0,00") + "</div></div></div>" +
        '<div class="sp-rodape"><button type="button" class="sp-btn-cinza" data-ir="kits">Voltar sem criar</button><span><button type="button" class="sp-btn sp-btn-roxo sp-publicar" data-kit-salvar' + (t.length ? "" : " disabled") + ">Salvar kit</button></span></div></section></div>";
      return h;
    }

    // ---------- Tela 2: Publicar produto ----------
    function prodAtual() { return st.prod === "kit" ? st.kitProd : P[st.prod]; }
    function custoAtual() { return custoDe(prodAtual()); }
    function envioAtual() { var e = (st.envio || {})[st.canal]; return e || CANAIS[st.canal].envios[0][0]; }
    function regraAtual() { return CANAIS[st.canal].regra(prodAtual().peso, envioAtual()); }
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
    function titulo() { var p = prodAtual(), t = p.titulos[st.versaoTit % p.titulos.length], lim = CANAIS[st.canal].limite; return t.length > lim ? t.slice(0, lim).replace(/\s+\S*$/, "") : t; }
    function descricao() {
      var p = prodAtual(), n = st.versaoDesc % p.pontos.length, pts = p.pontos.slice(n).concat(p.pontos.slice(0, n));
      var abre = [p.nome + ": praticidade para o seu dia a dia.", "Mais vendido da categoria, com envio rápido e nota fiscal.", "Qualidade que você sente no primeiro uso.", "Perfeito para presentear.", "Oferta especial enquanto durar o estoque."][st.versaoDesc % 5];
      return abre + "\n\nDESTAQUES\n" + pts.map(function (x) { return "• " + x; }).join("\n") + (p.variacoes ? "\n\nOPÇÕES\n" + p.variacoes : "") + "\n\nCOMO USAR\nPronto para usar. Acompanha o produto na embalagem do galpão.";
    }
    function ftHtml(f, classe) {
      if (f.colagem) return '<span class="sp-ft sp-colagem sp-col-' + Math.min(f.colagem.length, 4) + " " + (classe || "") + '">' + f.colagem.slice(0, 4).map(function (id) { return '<img src="' + esc(foto(id)) + '" alt="" loading="lazy">'; }).join("") + "</span>";
      return '<span class="sp-ft ' + (f.estilo || "") + " " + (classe || "") + '"><img src="' + esc(foto(f.id)) + '" alt="" loading="lazy"></span>';
    }
    var ESTILOS = ["", "sp-f-fundo", "sp-f-zoom", "sp-f-ambiente", "sp-f-destaque"];
    function fotosDoAnuncio() { var p = prodAtual(), r = []; if (p.colagem) r.push({ colagem: p.colagem }); for (var k = 0; k < (st.versaoFoto ? 5 : p.fotos.length); k++) r.push({ id: p.fotos[k % p.fotos.length], estilo: st.versaoFoto ? ESTILOS[k] : "" }); return p.colagem ? r.slice(0, st.versaoFoto ? 5 : r.length) : r; }
    function passos(ativo) {
      return '<ol class="sp-passos">' + ["Informações", "Fotos", "Preço", "Detalhes"].map(function (t, k) { return '<li class="' + (k === ativo ? "on" : "") + '"><span>' + (k + 1) + "</span>" + t + "</li>"; }).join("") + "</ol>";
    }
    function telaPublicar() {
      var p = prodAtual(), c = CANAIS[st.canal], r = calcular(), tit = titulo(), fts = fotosDoAnuncio();
      var h = '<div class="sp-migalha"><button type="button" data-voltar>← Produtos</button> / <strong>' + esc(p.nome) + "</strong></div>" +
        '<div class="sp-pub-topo"><h3>Publicar produto <span class="sp-mk" style="background:' + c.cor + '">' + c.nome + '</span></h3><span class="sp-hoje">hoje: 0/10 ' + naLoja(st.canal) + "</span></div>" +
        '<p class="sp-sub">Organize os detalhes e acompanhe a prévia do anúncio.</p>' + passos(0) +
        '<div class="sp-pub"><div class="sp-form">' +
        // Informações
        '<section class="sp-bloco"><h4>Informações do produto</h4><label class="sp-rot">Em qual loja publicar</label>' +
        '<div class="sp-lojas">' + ORDEM.map(function (k) { return '<button type="button" data-canal="' + k + '" class="' + (k === st.canal ? "on" : "") + '"><span class="sp-mk-ic" style="background:' + CANAIS[k].fundo + ";color:" + (k === "ml" ? "#2d3277" : "#fff") + '">' + CANAIS[k].letra + "</span>" + CANAIS[k].nome + "</button>"; }).join("") + "</div>" +
        '<label class="sp-rot">Título <small>' + tit.length + "/" + c.limite + '</small></label><div class="sp-linha"><input type="text" readonly value="' + esc(tit) + '" aria-label="Título"><button type="button" class="sp-ia" data-ia="titulo">✦ Otimizar IA</button></div>' +
        '<label class="sp-rot">Descrição</label><textarea readonly rows="5" aria-label="Descrição">' + esc(descricao()) + '</textarea><button type="button" class="sp-ia" data-ia="descricao">✦ Gerar com IA</button>' +
        (st.comVar && p.grade ? '<label class="sp-rot">Variações do anúncio <small>' + p.grade.length + ' opções num anúncio só</small></label><div class="sp-var-lista">' + p.grade.map(function (g, k) {
          return '<label class="sp-var"><input type="checkbox" data-var="' + k + '"' + (st.varOff[k] ? "" : " checked") + '><img src="' + esc(foto(g[1])) + '" alt=""><span><strong>' + esc(g[0]) + '</strong><small>Estoque do galpão · mesmo preço</small></span></label>';
        }).join("") + "</div>" : "") +
        '<p class="sp-versao">Versão ' + (st.versaoTit % 5 + 1) + " de 5 do título · versão " + (st.versaoDesc % 5 + 1) + " de 5 da descrição</p></section>" +
        // Fotos
        '<section class="sp-bloco"><div class="sp-bloco-cab"><div><h4>Fotos que aparecem no anúncio</h4><p>Arraste para mudar a ordem. A primeira foto é a capa.</p></div><span class="sp-qtd">' + fts.length + " fotos no anúncio</span></div>" +
        '<div class="sp-fotos">' + fts.map(function (f, k) { return '<figure class="' + (k === st.capa ? "capa" : "") + '">' + ftHtml(f) + (k === st.capa ? '<b>CAPA</b>' : "") + "<figcaption>" + (f.colagem ? "Foto do kit (montada)" : f.estilo ? "Criada com IA" : "Foto enviada pela equipe") + "</figcaption>" + (k === st.capa ? "" : '<button type="button" data-capa="' + k + '">✦ Usar como capa</button>') + "</figure>"; }).join("") +
        '<button type="button" class="sp-add" data-aba>' + ic("mais") + "Adicionar fotos</button></div>" +
        '<div class="sp-linha-btn"><button type="button" class="sp-ia" data-ia="melhorar">✦ Melhorar uma foto</button><button type="button" class="sp-ia sp-ia-cheio" data-ia="fotos">✦ Criar 5 fotos com IA</button></div></section>' +
        // Preço
        '<section class="sp-bloco"><h4>Defina o preço de venda</h4><label class="sp-rot">🏷 Por quanto você quer vender?</label>' +
        '<input class="sp-preco" type="text" inputmode="decimal" data-preco value="' + (r ? num(r.paga) : "") + '" aria-label="Preço de venda"><small class="sp-ajuda">Preço que o cliente verá no anúncio.</small>' +
        '<label class="sp-rot">💰 Margem de lucro desejada</label><div class="sp-pcts">' + PCTS.map(function (q) { return '<button type="button" data-margem="' + q + '" class="' + (st.precoManual == null && q === st.margem ? "on" : "") + '">' + q + "%</button>"; }).join("") +
        '<label class="sp-outro">outro <input type="number" min="0" max="80" data-outro value="' + (PCTS.indexOf(st.margem) < 0 ? st.margem : "") + '" aria-label="Outra margem"> %</label></div><small class="sp-ajuda">Percentual sobre o preço de venda.</small>' +
        '<label class="sp-rot" for="sp-envio">🚚 Como será o envio?</label><select class="sp-select sp-envio" id="sp-envio" data-envio>' + c.envios.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === envioAtual() ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select></section>" +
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
          "<p><span>Custo do produto (exemplo)</span><b>− " + brl(r.custo) + "</b></p>" +
          '<div class="sp-lucro ' + (r.c.lucro < 0 ? "neg" : "") + '"><span>Seu lucro</span><b>' + brl(r.c.lucro) + "</b><small>" + r.c.margem.toFixed(0) + "% do preço</small></div>"
        ) : "<p>Preço sem margem possível.</p>") + "</div></div>" +
        '<p class="sp-info">ⓘ As promoções ficam em rascunho até a ativação em Marketing.</p></section>' +
        '<div class="sp-rodape"><button type="button" class="sp-btn-cinza" data-voltar>Cancelar</button><span><button type="button" class="sp-btn-cinza" data-rascunho>Salvar rascunho</button><button type="button" class="sp-btn sp-btn-roxo sp-publicar" data-publicar>Publicar ' + naLoja(st.canal) + " ›</button></span></div>" +
        "</div>" + previa(r, tit, fts) + "</div>";
      return h;
    }
    function previa(r, tit, fts) {
      var c = CANAIS[st.canal], p = prodAtual(), capa = fts[st.capa] || fts[0];
      var preco = r ? brl(r.paga) : "—", riscado = r && r.anuncio > r.paga + 0.004 ? '<s>' + brl(r.anuncio) + "</s>" : "";
      var tela = '<div class="sp-app-mk" style="--mk:' + c.cor + '"><div class="sp-app-barra"><span>←</span><span>⤴ 🛒 ⋯</span></div>' +
        '<div class="sp-app-foto">' + ftHtml(capa) + '<span class="sp-app-cont">' + (st.capa + 1) + "/" + fts.length + "</span>" +
        (st.promo.relampago ? '<span class="sp-app-relampago">⚡ Oferta relâmpago</span>' : "") + "</div>" +
        '<div class="sp-app-bloco"><div class="sp-app-preco">' + preco + " " + riscado + (st.promo.desconto ? ' <em>-' + PROMO.desconto + "%</em>" : "") + "</div>" +
        '<div class="sp-app-tit">' + esc(tit) + '</div>' + (st.canal === "ml" && /^premium/.test(envioAtual()) && r ? '<div class="sp-app-parc">em até 12x de ' + brl(r.paga / 12) + " sem juros</div>" : "") + '<div class="sp-app-frete">' + (st.canal === "ml" && r && r.paga < 79 && !/gratis/.test(envioAtual()) ? "Frete por conta do comprador · Mercado Envios" : st.canal === "tiktok" && envioAtual() === "vendedor" ? "Envio pelo vendedor" : "Frete grátis · " + c.nome) + "</div>" +
        (st.comVar && p.grade ? '<div class="sp-app-var"><small>Escolha a opção</small><div>' + p.grade.filter(function (_, k) { return !st.varOff[k]; }).map(function (g, k) { return '<span class="' + (k === 0 ? "on" : "") + '">' + esc(g[0]) + "</span>"; }).join("") + "</div></div>" : "") + (st.promo.cupom ? '<div class="sp-app-cupom">Cupom de ' + PROMO.cupom + "% OFF</div>" : "") + "</div>" +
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
      if (st.janela === "venda") {
        var vi = st.vendaInfo, vc = CANAIS[vi.canal];
        h += '<div class="sp-venda-ic">💰</div><h4 class="sp-subindo-t">Você acabou de realizar uma venda!</h4>' +
          '<p class="sp-venda-res">' + esc(P[vi.i].nome) + " · " + vc.nome + "<br><strong>Venda de " + brl(vi.preco) + "</strong> · seu lucro: <strong class=\"sp-verde\">" + brl(vi.lucro) + "</strong></p>" +
          '<ol class="sp-venda-passos"><li>A venda caiu em <strong>Pedidos</strong>.</li><li>Pague o custo do produto com o saldo da <strong>Carteira</strong> (ou ligue o <strong>pagamento automático</strong>).</li><li>O galpão separa, embala, emite a nota e despacha para o seu cliente.</li><li>O marketplace libera o dinheiro da venda na sua conta.</li></ol>' +
          (vi.status === "pagar" ? "" : '<p class="sp-venda-res">Esta já foi paga pelo pagamento automático. ✓</p>') +
          '<p class="miudo sp-venda-sim">Simulação: na sua loja, as vendas dependem dos marketplaces.</p>' +
          '<div class="sp-tour-botoes"><button type="button" class="sp-btn-cinza" data-fechar>Depois</button><button type="button" class="sp-btn sp-btn-roxo sp-publicar" data-venda-ir>' + (vi.status === "pagar" ? "Ir para Pedidos e pagar" : "Ver meus pedidos") + "</button></div>";
      } else if (st.janela === "tour") {
        var pt = TOUR[st.tourPasso];
        h += '<button type="button" class="sp-x" data-tour-fim aria-label="Fechar">×</button><p class="sp-tour-n">Como usar · ' + (st.tourPasso + 1) + " de " + TOUR.length + "</p><h4>" + pt[0] + '</h4><p class="sp-tour-txt">' + pt[1] + "</p>" +
          '<div class="sp-tour-pontos">' + TOUR.map(function (_, k) { return "<i" + (k === st.tourPasso ? ' class="on"' : "") + "></i>"; }).join("") + "</div>" +
          '<div class="sp-tour-botoes"><button type="button" class="sp-btn-cinza" data-tour-fim>Pular</button><span>' + (st.tourPasso ? '<button type="button" class="sp-btn-cinza" data-tour-voltar>Voltar</button>' : "") +
          '<button type="button" class="sp-btn sp-btn-roxo sp-publicar" data-tour-prox>' + (st.tourPasso === TOUR.length - 1 ? "Começar" : "Próximo") + "</button></span></div>";
      } else if (st.janela === "loja") {
        h += '<button type="button" class="sp-x" data-fechar aria-label="Fechar">×</button><h4>Em qual loja cadastrar?</h4><p>Escolha o marketplace conectado.</p>' +
          ORDEM.map(function (k) { return '<button type="button" class="sp-op" data-escolher="' + k + '"><span class="sp-mk-ic" style="background:' + CANAIS[k].fundo + ";color:" + (k === "ml" ? "#2d3277" : "#fff") + '">' + CANAIS[k].letra + "</span>" + CANAIS[k].nome + "<i>→</i></button>"; }).join("");
      } else if (st.janela === "todos") {
        var p = prodAtual(), custo = custoDe(p);
        h += '<button type="button" class="sp-x" data-fechar aria-label="Fechar">×</button><h4>Enviar para todos</h4><p>' + esc(p.nome) + ": o sistema monta o anúncio de cada loja, com o preço certo de cada uma (margem " + st.calc + "%).</p>" +
          '<div class="sp-rolar"><table class="sp-tab"><thead><tr><th>Loja</th><th>Preço</th><th>Você recebe</th><th>Lucro</th></tr></thead><tbody>' +
          ORDEM.map(function (k) { var rg = CANAIS[k].regra(p.peso), pr = precoParaMargem(rg, custo, st.calc), cc = pr ? conta(rg, pr, custo) : null; return "<tr><th>" + CANAIS[k].nome + "</th><td>" + (pr ? brl(pr) : "—") + "</td><td>" + (cc ? brl(cc.recebe) : "—") + "</td><td>" + (cc ? brl(cc.lucro) : "—") + "</td></tr>"; }).join("") +
          '</tbody></table></div><button type="button" class="sp-btn sp-btn-roxo" data-publicar-todos>' + ic("enviar") + " Publicar nas 4 lojas</button>";
      } else if (st.janela === "subindo") {
        h += '<h4 class="sp-subindo-t">' + (st.subindoFim ? "✓ Anúncio pronto!" : "Subindo seu anúncio" + (st.todos ? " nas 4 lojas" : " " + naLoja(st.canal)) + "…") + '</h4><div class="sp-relogio">' + (st.relogio || "0:00") + '</div><ol class="sp-etapas">' +
          ["Título otimizado pela IA", "Descrição gerada pela IA", "Fotos organizadas (capa primeiro)", "Preço calculado com as taxas da loja", "Promoções prontas (desconto, relâmpago e cupom)", "Estoque e SKU ligados ao galpão", "Anúncio enviado para a loja"].map(function (t, k) { return '<li class="' + (k < (st.etapa || 0) ? "feito" : k === st.etapa ? "agora" : "") + '">' + t + "</li>"; }).join("") + "</ol>" +
          (st.subindoFim ? '<p class="sp-fim-txt">Em menos de 3 minutos, sem você calcular nada. Fique de olho: em instantes cai a primeira venda deste anúncio. (Simulação: na sua loja, o anúncio vai para o ar de verdade.)</p><button type="button" class="sp-btn sp-btn-roxo" data-fechar>Testar outro produto</button>' : "");
      }
      return h + "</div>";
    }

    // ---------- Desenho ----------
    function desenhar() {
      var antes = raiz.querySelector("[data-conteudo]"), rolagem = antes ? antes.scrollTop : 0;
      var lat = raiz.querySelector(".sp-lateral"), rolLat = lat ? lat.scrollTop : 0;
      var listaU = raiz.querySelector(".sp-unidades-lista"), rolU = listaU ? listaU.scrollTop : 0;
      var yPagina = window.scrollY;
      var foco = document.activeElement && raiz.contains(document.activeElement) ? document.activeElement.getAttribute("data-preco") != null ? "preco" : document.activeElement.getAttribute("data-outro") != null ? "outro" : document.activeElement.getAttribute("data-busca-u") != null ? "busca-u" : null : null;
      raiz.innerHTML = '<div class="sp-moldura">' + lateral() + '<div class="sp-principal">' + topo() + '<div class="sp-conteudo" data-conteudo>' +
        (st.tela === "catalogo" ? telaCatalogo() : st.tela === "kits" ? telaKits() : st.tela === "variacoes" ? telaVariacoes() : st.tela === "criar" ? telaCriarKit() : st.tela === "carteira" ? telaCarteira() : st.tela === "painel" ? telaPainel() : st.tela === "pedidos" ? telaPedidos() : telaPublicar()) + "</div></div>" + janela() + pushHtml() + '<div class="sp-toast" hidden role="status"></div></div>';
      if (foco === "preco") { var i = raiz.querySelector("[data-preco]"); i.focus({ preventScroll: true }); i.setSelectionRange(i.value.length, i.value.length); }
      if (foco === "outro") { var o = raiz.querySelector("[data-outro]"); o.focus({ preventScroll: true }); }
      if (foco === "busca-u") { var bu = raiz.querySelector("[data-busca-u]"); bu.focus({ preventScroll: true }); bu.setSelectionRange(bu.value.length, bu.value.length); }
      var depois = raiz.querySelector("[data-conteudo]");
      if (depois) depois.scrollTop = st.zerar ? 0 : rolagem;
      var lat2 = raiz.querySelector(".sp-lateral"); if (lat2) lat2.scrollTop = rolLat;
      var lu = raiz.querySelector(".sp-unidades-lista"); if (lu && !st.zerar) lu.scrollTop = rolU;
      st.zerar = false;
      if (Math.abs(window.scrollY - yPagina) > 1) window.scrollTo({ left: window.scrollX, top: yPagina, behavior: "instant" });
      raiz.querySelectorAll("img").forEach(function (im) { im.addEventListener("error", function () { im.classList.add("sp-sem-foto"); }); });
    }
    // Troca de tela: a tela de dentro volta para o topo; a página do site fica parada.
    function rolarTopo() { var c = raiz.querySelector("[data-conteudo]"); if (c) c.scrollTop = 0; }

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
        if (seg >= total) { clearInterval(timer); st.etapa = 7; st.subindoFim = true; if (st.prod !== "kit") { var rp = calcular(); (st.todos ? ORDEM : [st.canal]).forEach(function (k) { var rg = CANAIS[k].regra(P[st.prod].peso), pr = st.todos ? precoParaMargem(rg, custoDe(P[st.prod]), st.calc) : (rp && rp.paga); if (pr) st.publicados.push({ i: st.prod, canal: k, preco: pr, lucro: conta(rg, pr, custoDe(P[st.prod])).lucro }); }); agendarVenda(9000); } }
        var j = raiz.querySelector(".sp-janela");
        if (j) { var tmp = document.createElement("div"); tmp.innerHTML = janela(); var nova = tmp.querySelector(".sp-janela"); j.replaceWith(nova); }
      }, 100);
    }

    raiz.addEventListener("click", function (ev) {
      var b = ev.target.closest("button, [data-fechar]"); if (!b || !raiz.contains(b)) return;
      var d = b.dataset;
      if (d.vendaIr != null) { st.janela = null; st.tela = "pedidos"; st.zerar = true; desenhar(); aviso(st.saldo > 0 ? "Selecione o pedido e clique em Pagar." : "Você ainda não tem saldo: coloque saldo na Carteira e depois pague o pedido."); return; }
      if (d.sino != null) { var nn = st.sinoN || 0; st.sinoN = 0; st.tela = "pedidos"; st.zerar = true; desenhar(); aviso(nn ? (nn > 1 ? nn + " vendas novas" : "1 venda nova") + " em Pedidos. O sininho toca a cada venda." : "O sininho toca e mostra aqui cada venda nova. Publique um anúncio para as vendas começarem."); return; }
      if (d.tour != null) { abrirTour(); return; }
      if (d.tourProx != null) { if (st.tourPasso >= TOUR.length - 1) fecharTour(); else { st.tourPasso++; desenhar(); } return; }
      if (d.tourVoltar != null) { st.tourPasso = Math.max(0, st.tourPasso - 1); desenhar(); return; }
      if (d.tourFim != null) { fecharTour(); return; }
      if (d.tema != null) { st.claro = !st.claro; raiz.classList.toggle("sp-claro", st.claro); desenhar(); aviso(st.claro ? "Tema claro ligado: o sistema fica com fundo branco, bom para usar de dia." : "Tema escuro ligado: o sistema fica com fundo escuro, que cansa menos a vista."); return; }
      if (d.hamb != null) { st.menuAberto = !st.menuAberto; desenhar(); if (st.menuAberto) aviso("Menu: aqui ficam todas as abas do sistema."); return; }
      if (d.menu) {
        st.menuAberto = false;
        if (d.menu === "painel") { st.tela = "painel"; st.zerar = true; desenhar(); aviso(INFO_MENU.painel); return; }
        if (d.menu === "carteira" || d.menu === "pedidos") { st.tela = d.menu; if (d.menu === "carteira" && st.pix === "pago") st.pix = null; st.zerar = true; desenhar(); aviso(INFO_MENU[d.menu]); return; }
        if (d.menu === "catalogo") { st.tela = "catalogo"; st.zerar = true; desenhar(); aviso(INFO_MENU.catalogo); return; }
        desenhar(); aviso((INFO_MENU[d.menu] || "Esta aba abre na sua conta.") + " Neste simulador, teste o Painel, o Catálogo, os Pedidos e a Carteira."); return;
      }
      if (d.ir) { st.tela = d.ir; if (d.ir === "criar" && !st.kitItens) { st.kitItens = []; st.kitMargem = 15; st.kitCanal = "shopee"; } st.zerar = true; desenhar(); aviso(d.ir === "variacoes" ? "Catálogo com variação: produtos com cor, tamanho ou voltagem viram um anúncio só, com todas as opções." : d.ir === "kits" ? "Catálogo de kits: aqui ficam os kits prontos do Sistema Pro e os que você montar. Kit vende mais porque aumenta o valor do pedido." : d.ir === "criar" ? "Criar kit: junte produtos do galpão num anúncio só. O sistema soma o custo e calcula o preço." : "Catálogo de produtos: os produtos do galpão, prontos para virar anúncio na sua loja."); return; }
      if (d.kitAdd) { var ia = +d.kitAdd, ach = kitItens().filter(function (x) { return x.i === ia; })[0]; if (ach) ach.q++; else st.kitItens.push({ i: ia, q: 1 }); st.kitFoto = false; desenhar(); aviso("Unidade adicionada ao kit. O custo do kit foi somado na hora."); return; }
      if (d.kitMais) { st.kitItens[+d.kitMais].q++; desenhar(); aviso("Uma unidade a mais no kit: o custo, o SKU e o preço foram atualizados."); return; }
      if (d.kitMenos) { var it = st.kitItens[+d.kitMenos]; it.q--; if (it.q <= 0) st.kitItens.splice(+d.kitMenos, 1); st.kitFoto = false; desenhar(); aviso("Uma unidade a menos no kit: o custo, o SKU e o preço foram atualizados."); return; }
      if (d.kitFoto != null) { st.kitFoto = true; desenhar(); aviso("Foto do kit montada com as fotos das unidades."); return; }
      if (d.kitIa != null) { st.kitNomeV = (st.kitNomeV || 0) + (st.kitNome ? 1 : 0); st.kitNome = kitNomeIa(st.kitNomeV); st.kitFoto = true; desenhar(); aviso("A IA criou o nome, o SKU e a foto do kit."); return; }
      if (d.kitCanal) { st.kitCanal = d.kitCanal; desenhar(); aviso("Preço calculado para " + CANAIS[d.kitCanal].nome + ", com as taxas dessa loja."); return; }
      if (d.kitMargem) { st.kitMargem = +d.kitMargem; desenhar(); aviso("Lucro de " + d.kitMargem + "%: o sistema recalculou o preço de venda do kit, já descontando as taxas."); return; }
      if (d.kitSalvar != null) {
        if (!st.kitNome) st.kitNome = kitNomeIa(0);
        st.kitProd = kitProduto(); st.prod = "kit"; st.comVar = false; st.varOff = {}; st.canal = st.kitCanal || "shopee"; st.margem = st.kitMargem; st.precoManual = null;
        st.versaoTit = 0; st.versaoDesc = 0; st.versaoFoto = 0; st.capa = 0; st.promo = { desconto: false, relampago: false, cupom: false };
        st.tela = "publicar"; st.zerar = true; desenhar(); aviso("Kit salvo. Agora é só publicar."); return;
      }
      if (d.auto != null) {
        st.autoPag = !st.autoPag; var n = pagarSozinho(); desenhar();
        aviso(st.autoPag ? "Pagamento automático ligado: cada pedido é pago sozinho quando chega, se houver saldo." + (n ? " " + n + (n > 1 ? " pedidos foram pagos agora." : " pedido foi pago agora.") : st.pedidos.some(function (p) { return p.status === "pagar"; }) ? " Coloque saldo e os pedidos que esperam são pagos sozinhos." : "") : "Pagamento automático desligado: você escolhe e paga os pedidos na aba Pedidos.");
        return;
      }
      if (d.pixValor) { st.valorPix = +d.pixValor; desenhar(); aviso("Valor escolhido: " + brl(st.valorPix) + ". Agora gere o QR Code Pix."); return; }
      if (d.pixGerar != null) { if (!(st.valorPix >= 10)) { aviso("Escolha um valor a partir de R$ 10."); return; } st.pix = "gerado"; desenhar(); aviso("QR Code gerado: pague no app do seu banco e o saldo cai na carteira na hora."); clearTimeout(st.pixT); st.pixT = setTimeout(function () { if (st.pix === "gerado") receberPix(); }, 6000); return; }
      if (d.pixPago != null) { clearTimeout(st.pixT); receberPix(); return; }
      if (d.pixCancelar != null) { clearTimeout(st.pixT); st.pix = null; desenhar(); aviso("Pix cancelado. Nada foi cobrado."); return; }
      if (d.pixNovo != null) { st.pix = null; desenhar(); aviso("Escolha quanto quer colocar na carteira."); return; }
      if (d.pagar != null) {
        var sel = st.pedidos.filter(function (p) { return p.status === "pagar" && st.selecionados[p.n]; }), tot = sel.reduce(function (a, p) { return a + valorPedido(p); }, 0);
        if (!sel.length) return;
        if (tot > st.saldo + 0.001) { aviso("Saldo insuficiente: faltam " + brl(tot - st.saldo) + ". Coloque saldo na Carteira."); return; }
        st.reciboPed = [["Saldo antes", st.saldo]].concat(sel.map(function (p) { return ["Pedido " + p.n + " · " + P[p.i].nome, -valorPedido(p)]; }));
        mov("Pagamento de " + sel.length + (sel.length > 1 ? " pedidos: " : " pedido: ") + sel.map(function (p) { return p.n; }).join(", "), -tot);
        st.reciboPed.push(["Total pago", -tot, 2]); st.reciboPed.push(["Saldo agora", st.saldo, 1]); sel.forEach(function (p) { delete st.selecionados[p.n]; }); despachar(sel); desenhar(); aviso("Pago " + brl(tot) + ". Saldo antes: " + brl(st.reciboPed[0][1]) + " → saldo agora: " + brl(st.saldo) + ". O galpão já está separando."); return;
      }
      if (d.bloq != null) { aviso("Valor de produtos do catálogo disponível apenas para usuários. Teste um dos 5 primeiros."); return; }
      if (d.aba != null || d.cat != null) { aviso("Na sua conta, isto abre de verdade. Aqui, clique em Cadastrar num dos 5 primeiros produtos."); return; }
      if (d.buscar != null) { aviso("Na sua conta, a busca procura em mais de 1.400 produtos do catálogo."); return; }
      if (d.calc) { st.calc = +d.calc; desenhar(); aviso("Calculadora de lucro em " + d.calc + "%: a Venda sugerida de todos os produtos foi recalculada com as taxas do marketplace."); return; }
      if (d.cadastrarVar) { st.prod = +d.cadastrarVar; st.comVarPend = true; st.janela = "loja"; desenhar(); aviso("Cadastrar com variações: escolha a loja. Todas as opções vão num anúncio só."); return; }
      if (d.cadastrar) { st.prod = +d.cadastrar; st.comVarPend = false; st.janela = "loja"; desenhar(); aviso("Cadastrar: escolha em qual das suas lojas o anúncio vai ser criado."); return; }
      if (d.todos) { st.prod = +d.todos; st.janela = "todos"; desenhar(); aviso("Enviar para todos: o mesmo produto vai para todas as suas lojas de uma vez, cada uma com o seu preço."); return; }
      if (d.escolher) {
        st.canal = d.escolher; st.janela = null; st.tela = "publicar"; st.comVar = !!st.comVarPend; st.varOff = {}; st.margem = st.calc; st.precoManual = null;
        st.versaoTit = 0; st.versaoDesc = 0; st.versaoFoto = 0; st.capa = 0; st.promo = { desconto: false, relampago: false, cupom: false };
        st.zerar = true; desenhar(); aviso("Publicar produto " + naLoja(st.canal) + ": o sistema já preencheu título, descrição, fotos e preço. Confira e publique."); return;
      }
      if (d.fechar != null && st.janela === "tour") { fecharTour(); return; }
      if (d.fechar != null) {
        clearInterval(timer); st.janela = null;
        if (st.vendaPendente) { st.vendaPendente = false; st.janela = "venda"; }
        if (st.subindoFim) { st.tela = "catalogo"; st.subindoFim = false; st.zerar = true; }
        desenhar(); return;
      }
      if (d.voltar != null) { st.tela = st.prod === "kit" ? "criar" : "catalogo"; st.zerar = true; desenhar(); aviso("Voltou sem publicar. Nada foi enviado para a loja."); return; }
      if (d.canal) { st.canal = d.canal; desenhar(); aviso("Loja trocada para " + CANAIS[d.canal].nome + ": o título, o preço e a prévia mudaram para as regras dessa loja."); return; }
      if (d.ia === "titulo") { st.versaoTit++; desenhar(); aviso("A IA reescreveu o título (versão " + (st.versaoTit % 5 + 1) + " de 5)."); return; }
      if (d.ia === "descricao") { st.versaoDesc++; desenhar(); aviso("A IA gerou outra descrição (versão " + (st.versaoDesc % 5 + 1) + " de 5)."); return; }
      if (d.ia === "fotos") { st.versaoFoto = 1; st.capa = 0; desenhar(); aviso("Pronto: 5 fotos no anúncio. Na sua conta, a IA cria fotos novas a partir da foto do catálogo."); return; }
      if (d.ia === "melhorar") { aviso("Na sua conta, a IA melhora a luz, o fundo e o recorte da foto escolhida."); return; }
      if (d.capa) { st.capa = +d.capa; desenhar(); aviso("Capa trocada: é a primeira foto que o cliente vê na busca."); return; }
      if (d.margem) { st.margem = +d.margem; st.precoManual = null; desenhar(); aviso("Margem de " + d.margem + "%: o sistema calculou o preço que deixa esse lucro depois das taxas " + (st.canal === "ml" ? "do " : "da ") + CANAIS[st.canal].nome + "."); return; }
      if (d.sugestao != null) { st.promo = { desconto: true, relampago: true, cupom: true }; desenhar(); aviso("O sistema ligou desconto, oferta relâmpago e cupom, e subiu o preço do anúncio para o seu lucro continuar o mesmo."); return; }
      if (d.vista) { st.vista = d.vista; desenhar(); aviso(d.vista === "pc" ? "Prévia no computador: como o cliente vê o anúncio pelo site." : "Prévia no celular: como o cliente vê o anúncio no aplicativo."); return; }
      if (d.rascunho != null) { aviso("Salvar rascunho: guarda o anúncio para terminar depois, sem publicar."); return; }
      if (d.publicar != null) { subir(false); return; }
      if (d.publicarTodos != null) { subir(true); return; }
    });
    function receberPix() { var antesPix = st.saldo; mov("Pix recebido", st.valorPix); st.ultimoPix = st.valorPix; st.reciboPix = [["Saldo antes", antesPix], ["Pix recebido", st.valorPix]]; st.pix = "pago"; var saldoPix = st.saldo, auto = pagarSozinho(); if (auto) st.reciboPix.push(["Pagamento automático de " + auto + (auto > 1 ? " pedidos" : " pedido"), -(Math.round((saldoPix - st.saldo) * 100) / 100)]); st.reciboPix.push(["Saldo agora", st.saldo, 1]); if (st.tela === "carteira") desenhar(); aviso("Pagamento recebido: " + brl(st.valorPix) + " na carteira." + (auto ? " O pagamento automático já pagou " + auto + (auto > 1 ? " pedidos." : " pedido.") : "")); }
    raiz.addEventListener("change", function (ev) {
      var t = ev.target;
      if (t.dataset.envio != null) {
        st.envio = st.envio || {}; st.envio[st.canal] = t.value; desenhar();
        var r0 = calcular(), msgs = { classico: "Anúncio Clássico: comissão de 13%. Aparece bem na busca e é o mais usado.", premium: "Anúncio Premium: comissão de 18%, mas o cliente parcela sem juros e o anúncio ganha mais destaque.", classico_gratis: "Frete grátis em tudo (Clássico): você paga o frete também abaixo de R$ 79, e o anúncio vende mais.", premium_gratis: "Frete grátis em tudo (Premium): 18% de comissão e frete pago por você em todas as vendas.", vendedor: "Envio pelo vendedor: sem os 6% do programa de frete grátis da TikTok.", programa: "Programa de frete grátis da TikTok: + 6% sobre a venda (até R$ 50), e o anúncio ganha o selo de frete grátis.", cpf450: "Loja CPF com mais de 450 pedidos em 90 dias: a Shopee cobra R$ 3 a mais por item.", cnpj: "Loja CNPJ na Shopee: frete grátis incluído na comissão." };
        aviso((msgs[t.value] || "Envio trocado.") + (r0 ? " O sistema recalculou o preço: " + brl(r0.paga) + "." : ""));
        return;
      }
      if (t.dataset.var) { st.varOff[t.dataset.var] = !t.checked; desenhar(); aviso(t.checked ? "Variação ligada: ela aparece como opção no anúncio." : "Variação desligada: ela não aparece no anúncio."); return; }
      if (t.dataset.sel) { st.selecionados[t.dataset.sel] = t.checked; desenhar(); aviso(t.checked ? "Pedido selecionado para pagar com o saldo da carteira." : "Pedido tirado da seleção."); return; }
      if (t.dataset.selTodos != null) { st.pedidos.forEach(function (p) { if (p.status === "pagar") st.selecionados[p.n] = t.checked; }); desenhar(); aviso(t.checked ? "Todos os pedidos a pagar foram selecionados." : "Seleção limpa."); return; }
      if (t.dataset.promo) { st.promo[t.dataset.promo] = t.checked; desenhar(); aviso(INFO_PROMO[t.dataset.promo] + (t.checked ? " Ligado: o preço do anúncio subiu para o seu lucro continuar o mesmo." : " Desligado.")); }
      if (t.dataset.preco != null) aviso("Preço digitado: o sistema mostra na hora quanto você recebe e quanto lucra.");
    });
    raiz.addEventListener("input", function (ev) {
      var t = ev.target;
      if (t.dataset.pixOutro != null) { var vv = parseFloat(t.value); if (vv >= 10) { st.valorPix = Math.round(vv * 100) / 100; var b = raiz.querySelector("[data-pix-gerar]"); if (b) b.textContent = "Gerar QR Code Pix de " + brl(st.valorPix); raiz.querySelectorAll("[data-pix-valor]").forEach(function (x) { x.classList.remove("on"); }); } return; }
      if (t.dataset.buscaU != null) { st.buscaU = t.value; desenhar(); return; }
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
    raiz.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && st.janela === "tour") { fecharTour(); return; } if (ev.key === "Escape" && st.janela && st.janela !== "subindo") { st.janela = null; desenhar(); } });
    desenhar();
    var visto = false; try { visto = localStorage.getItem("sp_tour_visto") === "1"; } catch (e) {}
    if (!visto) abrirTour();
  }
})();
