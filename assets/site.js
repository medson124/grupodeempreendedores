/* Leva a origem da visita (utm_*) até o formulário do CRM e o checkout.
 *
 * - Se o link que a pessoa abriu tem utm_*, vale ele.
 * - Senão, nas páginas de uma rede (body data-origem="instagram"...), vale a rede.
 * - Senão, vale o que ela trouxe de uma página anterior do site (sessionStorage).
 * - Sem nada disso, utm_source=site (entrou direto no endereço).
 * Os botões com data-levar-origem recebem os utm_*; os de plano recebem também
 * utm_content=basico|intermediario|premium, para o CRM saber qual plano foi escolhido.
 */
(function () {
  var CHAVES = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  var url = new URLSearchParams(location.search);

  /* História primeiro (06/12/2026, dono): quem abre uma página da plataforma sem ter passado pela
     página inicial da rede vai para ela; lá, "Conhecer a Plataforma Pró" devolve para a página em
     que a pessoa ia cair (inclusive a de 30% de desconto), com os mesmos utm_*. */
  var ehHome = !!document.querySelector(".quem-e");
  try { if (ehHome) sessionStorage.setItem("viu_historia", "1"); } catch (e) { /* sem storage */ }
  var historia = document.body.getAttribute("data-historia");
  if (historia) {
    var viu = "1";
    try { viu = sessionStorage.getItem("viu_historia"); } catch (e) { viu = "1"; }
    if (!viu) {
      var alvo = new URL(historia, location.href);
      url.forEach(function (v, k) { alvo.searchParams.set(k, v); });
      alvo.searchParams.set("para", location.pathname);
      location.replace(alvo.toString());
      return;
    }
  }
  var para = url.get("para");
  if (ehHome && para && /^\/[a-z0-9\/.-]+$/.test(para) && para.indexOf("//") < 0 && para.indexOf("..") < 0) {
    var ir = document.querySelectorAll("a.ir-plataforma");
    for (var q = 0; q < ir.length; q++) ir[q].setAttribute("href", para);
  }
  var origem = {};
  var veioNoLink = CHAVES.some(function (k) { return url.get(k); });
  var daPagina = document.body.getAttribute("data-origem") || "";

  if (veioNoLink) {
    CHAVES.forEach(function (k) { if (url.get(k)) origem[k] = url.get(k); });
  } else if (daPagina) {
    origem = { utm_source: daPagina };
  } else {
    try { origem = JSON.parse(sessionStorage.getItem("origem") || "{}") || {}; } catch (e) { origem = {}; }
  }
  if (!origem.utm_source) origem.utm_source = daPagina || document.body.getAttribute("data-padrao") || "site";
  try { sessionStorage.setItem("origem", JSON.stringify(origem)); } catch (e) { /* sem storage: segue */ }

  var botoes = document.querySelectorAll("a[data-levar-origem]");
  for (var i = 0; i < botoes.length; i++) {
    var a = botoes[i];
    var href = a.getAttribute("href") || "";
    if (href.charAt(0) === "#") continue;
    var destino;
    try { destino = new URL(href, location.href); } catch (e) { continue; }
    Object.keys(origem).forEach(function (k) {
      if (!destino.searchParams.has(k)) destino.searchParams.set(k, origem[k]);
    });
    if (a.getAttribute("data-plano")) destino.searchParams.set("utm_content", a.getAttribute("data-plano"));
    a.setAttribute("href", destino.toString());
  }

  /* Faixa de marketplaces: "+ 10 marketplaces" troca para os outros, e volta. */
  var trocas = document.querySelectorAll("[data-mk]");
  for (var t = 0; t < trocas.length; t++) {
    trocas[t].addEventListener("click", function () {
      var mostrar = this.getAttribute("data-mk");
      var p = document.querySelector(".mk-principais"), o = document.querySelector(".mk-outros");
      if (!p || !o) return;
      p.hidden = mostrar !== "principais";
      o.hidden = mostrar !== "outros";
      var alvo = (mostrar === "outros" ? o : p).querySelector("button");
      if (alvo) alvo.focus({ preventScroll: true });
    });
  }

  /* "Descubra o seu plano": o dinheiro é o teto; tempo e lojas dizem o que a pessoa precisa. */
  var quiz = document.querySelector("form.quiz");
  if (quiz) {
    var ORDEM = ["basico", "intermediario", "premium"];
    var info = function (k) {
      var t = quiz.querySelector('template[data-plano-info="' + k + '"]');
      return t ? { nome: t.dataset.nome, total: t.dataset.total, preco: t.dataset.preco, giro: t.dataset.giro, lojas: t.dataset.lojas, link: t.dataset.link || "" } : null;
    };
    quiz.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var v = function (n) { var r = quiz.querySelector('input[name="' + n + '"]:checked'); return r ? r.value : ""; };
      var dinheiro = ORDEM.indexOf(v("dinheiro")), tempo = ORDEM.indexOf(v("tempo")), lojas = ORDEM.indexOf(v("lojas"));
      if (dinheiro < 0 || tempo < 0 || lojas < 0) return;
      var precisa = Math.max(tempo, lojas);
      var escolhido = Math.min(dinheiro, precisa);
      var plano = ORDEM[escolhido], i = info(plano);
      var notas = [];
      notas.push("Investimento sugerido: " + i.preco + " do plano + cerca de " + i.giro + " de capital de giro (total perto de " + i.total + "). O giro roda várias vezes no mês, porque o marketplace libera o dinheiro em cerca de 10 dias depois da venda.");
      notas.push(i.lojas === "1" ? "Você vende em 1 marketplace." : "Você vende em até " + i.lojas + " marketplaces.");
      if (plano === "premium") {
        notas.push("Nossa equipe cria a loja e um funcionário cuida das suas contas: o plano certo para quem tem pouco tempo.");
      } else {
        notas.push("Você cria a sua loja com o passo a passo do sistema e nós subimos os anúncios todos os dias.");
      }
      if (precisa > dinheiro) {
        notas.push("Pelo seu tempo e pelas lojas que quer, o ideal seria o " + info(ORDEM[precisa]).nome + ". Dá para começar no " + i.nome + " e subir de plano quando as vendas crescerem.");
      }
      var destino = new URL(i.link || quiz.dataset.form, location.href);
      try {
        var o = JSON.parse(sessionStorage.getItem("origem") || "{}") || {};
        Object.keys(o).forEach(function (k) { destino.searchParams.set(k, o[k]); });
      } catch (e) { /* sem storage */ }
      destino.searchParams.set("utm_content", plano);
      var caixa = quiz.querySelector(".quiz-resultado");
      caixa.innerHTML = "";
      var h = document.createElement("p"); h.className = "quiz-plano"; h.textContent = "O seu plano: " + i.nome;
      caixa.appendChild(h);
      var ul = document.createElement("ul"); ul.className = "checks";
      notas.forEach(function (n) { var li = document.createElement("li"); li.textContent = n; ul.appendChild(li); });
      caixa.appendChild(ul);
      var a = document.createElement("a"); a.className = "botao"; a.href = destino.toString(); a.textContent = "Quero o " + i.nome;
      caixa.appendChild(a);
      var ver = document.createElement("a"); ver.className = "botao contorno"; ver.href = "#planos"; ver.textContent = "Comparar os planos";
      caixa.appendChild(ver);
      caixa.hidden = false;
      caixa.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
  }

  /* Calculadora de giro: caixa para produtos x quanto gira em vendas no mês. */
  var giros = document.querySelectorAll("[data-calc-giro]");
  var reais = function (n) { return "R$ " + Math.round(n).toLocaleString("pt-BR"); };
  for (var g = 0; g < giros.length; g++) (function (box) {
    var lo = parseFloat(box.getAttribute("data-lo")), hi = parseFloat(box.getAttribute("data-hi"));
    var campo = box.querySelector("input"), saida = box.querySelector(".giro-resultado");
    var bCaixa = box.querySelector(".giro-b-caixa"), bMes = box.querySelector(".giro-b-mes");
    var chips = box.querySelectorAll("[data-giro-v]");
    var margens = box.querySelectorAll("[data-margem]");
    var atual = 0, margem = 15;
    for (var q = 0; q < margens.length; q++) if (margens[q].getAttribute("aria-pressed") === "true") margem = parseFloat(margens[q].getAttribute("data-margem"));
    var lucro = function () {
      var pct = margem / 100;
      var el = box.querySelector(".giro-lucro"), mm = box.querySelector(".giro-m");
      if (el) el.textContent = reais(atual * lo * pct) + " a " + reais(atual * hi * pct);
      if (mm) mm.textContent = margem + "%";
      var mg = box.querySelector(".giro-mg");
      if (mg) mg.textContent = Math.round(lo * pct * 100) + "% a " + Math.round(hi * pct * 100) + "% sobre o caixa";
      var p100 = box.querySelector(".giro-por100");
      if (p100) p100.textContent = "R$ " + margem + " a cada R$ 100 vendidos";
      for (var q = 0; q < margens.length; q++) margens[q].setAttribute("aria-pressed", String(parseFloat(margens[q].getAttribute("data-margem")) === margem));
    };
    for (var q = 0; q < margens.length; q++) margens[q].addEventListener("click", function () {
      margem = parseFloat(this.getAttribute("data-margem")); lucro();
    });
    var mostrar = function (v) {
      if (!(v > 0)) return;
      saida.innerHTML = "";
      var t = document.createDocumentFragment();
      t.appendChild(document.createTextNode("Com "));
      var a = document.createElement("strong"); a.textContent = reais(v); t.appendChild(a);
      t.appendChild(document.createTextNode(" de caixa, você gira de "));
      var b = document.createElement("strong"); b.textContent = reais(v * lo) + " a " + reais(v * hi); t.appendChild(b);
      t.appendChild(document.createTextNode(" em vendas por mês, com a loja em processo de escala."));
      saida.appendChild(t);
      atual = v;
      lucro();
      bCaixa.style.width = (100 / hi) + "%";
      bMes.style.width = "100%";
      for (var k = 0; k < chips.length; k++) chips[k].setAttribute("aria-pressed", String(parseFloat(chips[k].getAttribute("data-giro-v")) === v));
    };
    for (var k = 0; k < chips.length; k++) chips[k].addEventListener("click", function () {
      var v = parseFloat(this.getAttribute("data-giro-v")); campo.value = v; mostrar(v);
    });
    campo.addEventListener("input", function () { mostrar(parseFloat(campo.value)); });
    mostrar(parseFloat(campo.value));
  })(giros[g]);

  /* Reels do Instagram: só carrega quando a pessoa toca (a página abre mais rápido). */
  var reels = document.querySelectorAll("a.reels[data-ig]");
  for (var r = 0; r < reels.length; r++) {
    reels[r].addEventListener("click", function (ev) {
      ev.preventDefault();
      var f = document.createElement("iframe");
      f.src = "https://www.instagram.com/reel/" + this.getAttribute("data-ig") + "/embed/";
      f.title = this.getAttribute("aria-label") || "Vídeo";
      f.setAttribute("allowtransparency", "true");
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      this.innerHTML = "";
      this.appendChild(f);
      this.classList.add("tocando");
      this.removeAttribute("href");
    });
  }

  /* Links para o simulador ("#simulador") abrem a calculadora dos planos. */
  var paraSim = document.querySelectorAll('a[href="#simulador"]');
  for (var z = 0; z < paraSim.length; z++) paraSim[z].addEventListener("click", function () {
    var d = document.getElementById("simulador"); if (d) d.open = true;
  });

  /* Vídeo do YouTube: só carrega o player quando a pessoa clica (a página abre mais rápido). */
  function comando(a, func, args) {
    var f = a.querySelector("iframe");
    if (f && f.contentWindow) f.contentWindow.postMessage(JSON.stringify({ event: "command", func: func, args: args || [] }), "*");
  }
  /* Só um vídeo com som por vez (07/12/2026, dono): quando a pessoa liga o som de um vídeo,
     os outros param, voltam para o início e ficam sem som, com o botão "Toque para ouvir" de volta. */
  var ativo = null, visiveis = [];
  function botaoSom(a) {
    if (a.querySelector(".som")) return;
    var som = document.createElement("button");
    som.type = "button";
    som.className = "som";
    som.textContent = "🔊 Toque para ouvir";
    som.addEventListener("click", function (ev) {
      ev.preventDefault(); ev.stopPropagation();
      ligarSom(a);
    });
    a.appendChild(som);
  }
  function pararOutros(a) {
    var todos = document.querySelectorAll("a.video[data-tocando]");
    for (var i = 0; i < todos.length; i++) {
      var b = todos[i];
      if (b === a) continue;
      comando(b, "pauseVideo");
      comando(b, "seekTo", [0, true]);
      comando(b, "mute");
      botaoSom(b);
    }
  }
  function ligarSom(a) {
    ativo = a;
    pararOutros(a);
    comando(a, "unMute");
    comando(a, "setVolume", [100]);
    comando(a, "seekTo", [0, true]);
    comando(a, "playVideo");
    var s = a.querySelector(".som"); if (s) s.remove();
  }
  function tocarVideo(a, mudo) {
    if (!mudo) { ativo = a; pararOutros(a); }
    if (a.getAttribute("data-tocando")) { if (!mudo) ligarSom(a); return; }
    a.setAttribute("data-tocando", "1");
    var id = a.getAttribute("data-yt");
    var f = document.createElement("iframe");
    /* Player sem os controles do YouTube (12/12/2026, dono): nada nele leva para o YouTube.
       O iframe fica mais alto que a caixa (as faixas de cima e de baixo, onde o YouTube põe
       título, canal e logo, ficam cortadas) e por cima vai uma camada com os nossos controles. */
    f.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&controls=0&disablekb=1&fs=0&rel=0&playsinline=1&enablejsapi=1&modestbranding=1&iv_load_policy=3&cc_load_policy=0" + (mudo ? "&mute=1" : "");
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.title = a.getAttribute("aria-label") || "Vídeo";
    a.innerHTML = "";
    a.appendChild(f);
    a.removeAttribute("href");
    var camada = document.createElement("span");
    camada.className = "yt-camada";
    camada.addEventListener("click", function (ev) {
      ev.preventDefault(); ev.stopPropagation();
      if (a.querySelector(".som")) { ligarSom(a); return; }
      if (a.getAttribute("data-estado") === "1") comando(a, "pauseVideo"); else comando(a, "playVideo");
    });
    a.appendChild(camada);
    var barra = document.createElement("span");
    barra.className = "yt-barra";
    barra.innerHTML = '<button type="button" class="yt-b yt-play" aria-label="Pausar">❚❚</button>'
      + '<span class="yt-tempo"><span class="yt-tempo-cheio"></span></span>'
      + '<span class="yt-hora">0:00</span>'
      + '<button type="button" class="yt-b yt-som" aria-label="Som">🔊</button>'
      + '<button type="button" class="yt-b yt-tela" aria-label="Tela cheia">⛶</button>';
    barra.addEventListener("click", function (ev) { ev.preventDefault(); ev.stopPropagation(); });
    barra.querySelector(".yt-play").addEventListener("click", function () {
      if (a.getAttribute("data-estado") === "1") comando(a, "pauseVideo"); else { comando(a, "playVideo"); if (a.querySelector(".som")) ligarSom(a); }
    });
    barra.querySelector(".yt-som").addEventListener("click", function () {
      if (a.querySelector(".som") || a.getAttribute("data-mudo")) { ligarSom(a); a.removeAttribute("data-mudo"); this.textContent = "🔊"; }
      else { comando(a, "mute"); a.setAttribute("data-mudo", "1"); this.textContent = "🔇"; }
    });
    barra.querySelector(".yt-tela").addEventListener("click", function () {
      var el = a, fs = document.fullscreenElement || document.webkitFullscreenElement;
      try {
        if (fs) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        else (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
      } catch (e) { /* sem tela cheia */ }
    });
    barra.querySelector(".yt-tempo").addEventListener("click", function (ev) {
      var dur = parseFloat(a.getAttribute("data-dur") || "0"); if (!dur) return;
      var r = this.getBoundingClientRect();
      comando(a, "seekTo", [Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)) * dur, true]);
    });
    a.appendChild(barra);
    var capa = document.createElement("button");
    capa.type = "button"; capa.className = "yt-capa"; capa.hidden = true;
    capa.innerHTML = '<span class="yt-capa-play" aria-hidden="true"></span><span class="yt-capa-txt">Continuar assistindo</span>';
    capa.addEventListener("click", function (ev) {
      ev.preventDefault(); ev.stopPropagation();
      if (a.getAttribute("data-terminou")) comando(a, "seekTo", [0, true]);
      comando(a, "playVideo");
      ligarSom(a);
      capa.hidden = true;
    });
    a.appendChild(capa);
    videoDoIframe.push([f, a, capa]);
    f.addEventListener("load", function () {
      try { f.contentWindow.postMessage(JSON.stringify({ event: "listening", id: id }), "*"); } catch (e) { /* nada */ }
    });
    /* Os navegadores só deixam o vídeo começar sozinho sem som: o botão liga o som e volta ao início. */
    if (mudo) botaoSom(a);
  }
  /* Estado do player (tocando/pausado/terminou) vem por mensagem do YouTube. */
  var videoDoIframe = [];
  window.addEventListener("message", function (ev) {
    if (!/youtube(-nocookie)?\.com$/.test((ev.origin || "").replace(/^https?:\/\//, "").replace(/^www\./, ""))) return;
    var d; try { d = typeof ev.data === "string" ? JSON.parse(ev.data) : ev.data; } catch (e) { return; }
    if (!d) return;
    var info = d.info || {};
    var st = d.event === "onStateChange" ? d.info : (typeof info.playerState === "number" ? info.playerState : null);
    for (var i = 0; i < videoDoIframe.length; i++) {
      var par = videoDoIframe[i];
      if (par[0].contentWindow !== ev.source) continue;
      var a = par[1], capa = par[2];
      if (typeof info.duration === "number" && info.duration > 0) a.setAttribute("data-dur", info.duration);
      if (typeof info.currentTime === "number") {
        var dur = parseFloat(a.getAttribute("data-dur") || "0");
        var cheio = a.querySelector(".yt-tempo-cheio"), hora = a.querySelector(".yt-hora");
        if (cheio && dur) cheio.style.width = Math.min(100, info.currentTime / dur * 100) + "%";
        if (hora) { var t = Math.floor(info.currentTime); hora.textContent = Math.floor(t / 60) + ":" + ("0" + (t % 60)).slice(-2); }
      }
      if (st === null || st === undefined) continue;
      a.setAttribute("data-estado", String(st));
      var bp = a.querySelector(".yt-play");
      if (bp) { bp.textContent = st === 1 ? "❚❚" : "▶"; bp.setAttribute("aria-label", st === 1 ? "Pausar" : "Tocar"); }
      if (st === 1) { capa.hidden = true; a.removeAttribute("data-terminou"); }
      else if (st === 2 && !a.querySelector(".som")) { capa.hidden = false; capa.querySelector(".yt-capa-txt").textContent = "Continuar assistindo"; }
      else if (st === 0) { a.setAttribute("data-terminou", "1"); capa.hidden = false; capa.querySelector(".yt-capa-txt").textContent = "Assistir de novo"; }
    }
  });
  var videos = document.querySelectorAll("a.video[data-yt]");
  for (var j = 0; j < videos.length; j++) {
    videos[j].addEventListener("click", function (ev) {
      ev.preventDefault();
      tocarVideo(this, false);
    });
  }
  /* Todos os vídeos começam sozinhos (sem som, regra dos navegadores) quando aparecem na tela,
     e pausam quando saem dela (só um toca por vez). */

  if (videos.length && "IntersectionObserver" in window) {
    var obs = new IntersectionObserver(function (itens) {
      itens.forEach(function (it) {
        var a = it.target;
        visiveis = visiveis.filter(function (x) { return x !== a; });
        if (it.isIntersecting) {
          visiveis.push(a);
          /* Enquanto um vídeo com som está na tela, os outros não começam sozinhos. */
          if (ativo && ativo !== a && visiveis.indexOf(ativo) >= 0) return;
          if (ativo === a) return comando(a, "playVideo");
          if (a.getAttribute("data-tocando")) { if (!a.querySelector(".som")) return; comando(a, "playVideo"); }
          else tocarVideo(a, true);
        } else if (a.getAttribute("data-tocando")) {
          comando(a, "pauseVideo");
        }
      });
    }, { threshold: 0.6 });
    for (var k = 0; k < videos.length; k++) obs.observe(videos[k]);
  }
})();
