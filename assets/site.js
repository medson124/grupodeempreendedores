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
  if (!origem.utm_source) origem.utm_source = document.body.getAttribute("data-padrao") || "site";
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

  /* Vídeo do YouTube: só carrega o player quando a pessoa clica (a página abre mais rápido). */
  var videos = document.querySelectorAll("a.video[data-yt]");
  for (var j = 0; j < videos.length; j++) {
    videos[j].addEventListener("click", function (ev) {
      ev.preventDefault();
      var id = this.getAttribute("data-yt");
      var f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0";
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.title = this.getAttribute("aria-label") || "Vídeo";
      this.innerHTML = "";
      this.appendChild(f);
      this.removeAttribute("href");
    });
  }
})();
