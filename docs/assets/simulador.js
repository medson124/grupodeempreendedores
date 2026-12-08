/* Simulador de subida de anúncios.
   As contas são as mesmas do Sistema Pró (nfeautomatica: app/domain/publicacao/calculadora.py):
   o menor preço em que (o que você recebe - o que você paga) = margem% do preço. */
(function () {
  var dados;
  try { dados = JSON.parse(document.getElementById("simulador-dados").textContent); } catch (e) { return; }
  var P = dados.produtos, MIDIA = dados.midia, DESC = dados.desconto / 100, MARGEM_MIN = 20;

  // --- Regras dos marketplaces (tabela do sistema) ---
  function faixa(de, ate, pct, o) { o = o || {}; return { de: de, ate: ate, pct: pct, fixa: o.fixa || 0, metade: !!o.metade, ateMetade: !!o.ateMetade, freteFixo: o.freteFixo || 0, fretePct: o.fretePct || 0, freteTeto: o.freteTeto }; }
  function pesoEm(tab, peso) { peso = peso > 0 ? peso : 0.3; for (var i = 0; i < tab.length; i++) if (peso <= tab[i][0]) return tab[i][1]; return tab[tab.length - 1][1]; }
  var FRETE_ML = [[0.3, 14.95], [0.5, 16.15], [1, 16.85], [2, 17.65], [5, 22.85], [9, 35.25], [1e9, 52.95]];
  var CUSTO_UN_ML = [[0.3, [5.65, 6.85, 8.15]], [1.5, [6.15, 7.35, 8.65]], [1e9, [6.55, 8.85, 10.25]]];
  var CANAIS = {
    shopee: { nome: "Shopee", cor: "#ee4d2d", regra: function () { return [faixa(0, 9, 20, { metade: true }), faixa(9, 80, 20, { fixa: 4.5 }), faixa(80, 100, 14, { fixa: 16 }), faixa(100, 200, 14, { fixa: 20 }), faixa(200, null, 14, { fixa: 26 })]; }, limite: 120 },
    ml: { nome: "Mercado Livre", cor: "#ffe600", regra: function (peso) { var c = pesoEm(CUSTO_UN_ML, peso); return [faixa(0, 19, 13, { fixa: c[0], ateMetade: true }), faixa(19, 49, 13, { fixa: c[1] }), faixa(49, 79, 13, { fixa: c[2] }), faixa(79, null, 13, { freteFixo: pesoEm(FRETE_ML, peso) })]; }, limite: 60 },
    tiktok: { nome: "TikTok Shop", cor: "#fe2c55", regra: function () { return [faixa(0, 50, 10, { fixa: 4, fretePct: 6, freteTeto: 50 }), faixa(50, null, 6, { fixa: 6, fretePct: 6, freteTeto: 50 })]; }, limite: 100 },
    shein: { nome: "SHEIN", cor: "#f2f2f2", regra: function () { return [faixa(0, null, 16)]; }, limite: 100 }
  };
  function contem(f, p) { return p >= f.de && (f.ate === null || p < f.ate); }
  function achar(regra, p) { for (var i = 0; i < regra.length; i++) if (contem(regra[i], p)) return regra[i]; return regra[regra.length - 1]; }
  function taxaFixa(f, p) { return f.metade ? p / 2 : f.ateMetade ? Math.min(f.fixa, p / 2) : f.fixa; }
  function frete(f, p) { var v = p * f.fretePct / 100; if (f.freteTeto != null) v = Math.min(v, f.freteTeto); return f.freteFixo + v; }
  function conta(regra, p, custo) {
    var f = achar(regra, p), com = p * f.pct / 100, fixa = taxaFixa(f, p), fr = frete(f, p), recebe = p - com - fixa - fr;
    return { preco: p, comissao: com + fixa, frete: fr, recebe: recebe, lucro: recebe - custo, margem: p ? (recebe - custo) / p * 100 : 0 };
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
  // Preço "de vitrine": termina em ,90 (nunca abaixo do calculado).
  function vitrine(p) { if (p == null) return null; var r = Math.floor(p) + 0.9; return r < p ? r + 1 : r; }

  document.querySelectorAll("[data-simulador]").forEach(iniciar);
  function iniciar(raiz) {
  // --- Estado ---
  var estado = { prod: 0, canal: "shopee", varia: 0, margem: dados.margem };
  var $ = function (s) { return raiz.querySelector('[data-s="' + s + '"]'); };
  var brl = function (v) { return "R$ " + v.toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, "."); };
  function foto(id) { return MIDIA + id; }

  function anuncios(prod, canal) {
    var c = CANAIS[canal], custo = prod.custo * (1 - DESC), regra = c.regra(prod.peso), m = estado.margem;
    var base = vitrine(precoParaMargem(regra, custo, m));
    var entrada = vitrine(precoParaMargem(regra, custo, Math.min(m, MARGEM_MIN)));
    var regra2 = c.regra(prod.peso * 2), kit = vitrine(precoParaMargem(regra2, custo * 2, m));
    var t = prod.titulos;
    var lista = [
      { nome: "Anúncio principal", estrategia: "Preço com a sua margem", preco: base, de: null, custo: custo, regra: regra, titulo: t[0], foto: 0, selo: "" },
      { nome: "Oferta relâmpago", estrategia: "O sistema mostra “de/por” e liga a oferta relâmpago no horário de pico", preco: base, de: vitrine(base / 0.75), custo: custo, regra: regra, titulo: t[1], foto: 1, selo: "-25% RELÂMPAGO" },
      { nome: "Com cupom", estrategia: "Preço um pouco maior com cupom de 5%: o cliente paga o preço da sua margem", preco: base, de: null, cupom: vitrine(base / 0.95), custo: custo, regra: regra, titulo: t[2], foto: 2, selo: "CUPOM 5% OFF" },
      { nome: "Kit com 2", estrategia: "Duas unidades no mesmo anúncio: ticket maior, mesmo envio", preco: kit, de: null, custo: custo * 2, regra: regra2, titulo: "Kit 2 " + t[3], foto: 3, selo: "KIT 2 UN" },
      { nome: "Preço de entrada", estrategia: "Margem mínima (" + Math.min(m, MARGEM_MIN) + "%) para ganhar as primeiras vendas e subir no ranking", preco: entrada, de: null, custo: custo, regra: regra, titulo: t[4], foto: 4, selo: "MAIS VENDIDO" }
    ];
    lista.forEach(function (a) {
      if (a.titulo.length > c.limite) a.titulo = a.titulo.slice(0, c.limite).replace(/\s+\S*$/, "");
      a.conta = a.preco == null ? null : conta(a.regra, a.preco, a.custo);
    });
    return lista;
  }

  function descricao(prod, varia) {
    var pts = prod.pontos.slice(varia % prod.pontos.length).concat(prod.pontos.slice(0, varia % prod.pontos.length));
    var abre = ["Chegou o " + prod.nome.toLowerCase() + " que resolve o seu dia a dia.",
      "Oferta por tempo limitado: aproveite enquanto durar o estoque.",
      "Use o cupom e leve com desconto.",
      "Leve 2 e economize: perfeito para dar de presente.",
      "Um dos mais vendidos da categoria."][varia];
    var fim = prod.variacoes ? "Opções: " + prod.variacoes + "." : "Envio rápido com nota fiscal.";
    return { abre: abre, pontos: pts, fim: fim };
  }

  function desenhar() {
    var prod = P[estado.prod], c = CANAIS[estado.canal], lista = anuncios(prod, estado.canal), a = lista[estado.varia];
    raiz.querySelectorAll("[data-prod]").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.dataset.prod === estado.prod)); });
    raiz.querySelectorAll("[data-canal]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.canal === estado.canal)); });
    raiz.querySelectorAll("[data-varia]").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.dataset.varia === estado.varia)); });
    $("sim-margem-valor").textContent = estado.margem + "%";
    $("sim-paga").textContent = brl(prod.custo * (1 - DESC));
    $("sim-fabrica").textContent = brl(prod.custo);

    // Anúncio
    var fotos = prod.fotos, idx = a.foto % fotos.length;
    var img = $("sim-foto");
    img.src = foto(fotos[idx]); img.alt = prod.nome;
    var molde = $("sim-molde");
    molde.dataset.estilo = String(a.foto);
    molde.style.setProperty("--cor-canal", c.cor);
    $("sim-selo").textContent = a.selo; $("sim-selo").hidden = !a.selo;
    $("sim-canal-nome").textContent = c.nome;
    $("sim-titulo").textContent = a.titulo;
    $("sim-estrategia").textContent = a.nome + ": " + a.estrategia;
    var precoEl = $("sim-preco");
    if (!a.conta) { precoEl.textContent = "—"; } else {
      precoEl.textContent = brl(a.cupom || a.preco);
    }
    $("sim-de").textContent = a.de ? brl(a.de) : ""; $("sim-de").hidden = !a.de;
    $("sim-cupom").textContent = a.cupom ? "com cupom: " + brl(a.preco) : ""; $("sim-cupom").hidden = !a.cupom;
    var d = descricao(prod, estado.varia);
    $("sim-desc-abre").textContent = d.abre;
    var ul = $("sim-desc-pontos"); ul.textContent = "";
    d.pontos.forEach(function (p) { var li = document.createElement("li"); li.textContent = p; ul.appendChild(li); });
    $("sim-desc-fim").textContent = d.fim;

    // Conta
    var k = a.conta, contaEl = $("sim-conta");
    if (k) {
      contaEl.querySelector("[data-c=preco]").textContent = brl(k.preco);
      contaEl.querySelector("[data-c=taxa]").textContent = "− " + brl(k.comissao);
      contaEl.querySelector("[data-c=frete]").textContent = k.frete ? "− " + brl(k.frete) : "R$ 0,00";
      contaEl.querySelector("[data-c=recebe]").textContent = brl(k.recebe);
      contaEl.querySelector("[data-c=custo]").textContent = "− " + brl(a.custo);
      contaEl.querySelector("[data-c=lucro]").textContent = brl(k.lucro);
      contaEl.querySelector("[data-c=margem]").textContent = k.margem.toFixed(0) + "% do preço";
    }

    // Todos os marketplaces
    var tb = $("sim-todos"); tb.textContent = "";
    Object.keys(CANAIS).forEach(function (ch) {
      var x = anuncios(prod, ch)[0], tr = document.createElement("tr");
      tr.innerHTML = "<th scope='row'></th><td></td><td></td><td></td>";
      tr.children[0].textContent = CANAIS[ch].nome;
      tr.children[1].textContent = x.conta ? brl(x.preco) : "—";
      tr.children[2].textContent = x.conta ? brl(x.conta.recebe) : "—";
      tr.children[3].textContent = x.conta ? brl(x.conta.lucro) : "—";
      if (ch === estado.canal) tr.className = "atual";
      tb.appendChild(tr);
    });
  }

  // --- "Máquina" trabalhando: os passos acendem um a um ---
  var passos = raiz.querySelectorAll(".sim-passos li"), timer = null;
  function rodar() {
    clearInterval(timer);
    var i = 0, rel = $("sim-relogio"), seg = 0, total = 180, painel = $("sim-painel");
    painel.classList.add("trabalhando");
    passos.forEach(function (li) { li.className = ""; });
    var reduz = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var passo = reduz ? 99 : 1;
    timer = setInterval(function () {
      seg = Math.min(total, seg + 9 * passo);
      rel.textContent = Math.floor(seg / 60) + ":" + String(seg % 60).padStart(2, "0");
      var ate = Math.floor(seg / total * passos.length);
      passos.forEach(function (li, n) { li.className = n < ate ? "feito" : n === ate ? "agora" : ""; });
      if (seg >= total) { clearInterval(timer); painel.classList.remove("trabalhando"); passos.forEach(function (li) { li.className = "feito"; }); }
    }, 60);
  }

  raiz.addEventListener("click", function (ev) {
    var b = ev.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-bloq")) { var av = $("sim-aviso"); av.hidden = false; av.classList.remove("pisca"); void av.offsetWidth; av.classList.add("pisca"); return; }
    if (b.dataset.prod != null) { estado.prod = +b.dataset.prod; estado.varia = 0; $("sim-aviso").hidden = true; desenhar(); rodar(); }
    else if (b.dataset.canal) { estado.canal = b.dataset.canal; desenhar(); }
    else if (b.dataset.varia != null) { estado.varia = +b.dataset.varia; desenhar(); }
  });
  $("sim-margem").addEventListener("input", function (ev) { estado.margem = +ev.target.value; desenhar(); });
  $("sim-foto").addEventListener("error", function () { this.style.visibility = "hidden"; });
  $("sim-foto").addEventListener("load", function () { this.style.visibility = ""; });
  desenhar();
  // Começa a "subir" quando a pessoa chega na seção.
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { rodar(); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(raiz);
  } else rodar();
  }
})();
