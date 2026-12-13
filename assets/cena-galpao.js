/* A cena da primeira tela (templates/landing/_cena_galpao.html).
 *
 * - paralaxe leve pelo mouse (so' com mouse de verdade: `pointer: fine`):
 *   poe --cg-px/--cg-py (-1..1) na cena e o CSS anda cada camada uns pixels;
 *   um requestAnimationFrame por movimento, nada de medir layout por quadro
 *   (a caixa da cena e' medida so' quando a janela muda de tamanho);
 * - `cg-parado` congela as animacoes quando a cena sai da tela ou a aba fica
 *   oculta;
 * - movimento reduzido: sem paralaxe (o CSS ja' deixa tudo parado).
 * CSP script-src 'self': arquivo proprio, nada inline.
 */
(function () {
  "use strict";

  function querReduzir() {
    if (document.documentElement.classList.contains("reduz")) return true;
    try {
      return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch (e) {
      return false;
    }
  }

  function montar(cena) {
    var visivel = true;

    function decidir() {
      cena.classList.toggle("cg-parado", document.hidden || !visivel);
    }
    document.addEventListener("visibilitychange", decidir);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entradas) {
        visivel = entradas[entradas.length - 1].isIntersecting;
        decidir();
      }, { threshold: 0 }).observe(cena);
    }
    decidir();

    if (querReduzir()) return;
    var mouse = false;
    try { mouse = window.matchMedia("(pointer: fine)").matches; } catch (e) { /* sem matchMedia */ }
    if (!mouse) return;

    var centro = null;
    function medir() {
      var r = cena.getBoundingClientRect();
      centro = { x: r.left + r.width / 2, y: r.top + r.height / 2 + window.scrollY };
    }
    window.addEventListener("resize", function () { centro = null; }, { passive: true });

    var pedido = 0;
    var alvoX = 0;
    var alvoY = 0;
    function aplicar() {
      pedido = 0;
      cena.style.setProperty("--cg-px", alvoX.toFixed(3));
      cena.style.setProperty("--cg-py", alvoY.toFixed(3));
    }
    function limitar(v) { return Math.max(-1, Math.min(1, v)); }

    window.addEventListener("pointermove", function (e) {
      if (e.pointerType && e.pointerType !== "mouse") return;
      if (!visivel || document.hidden) return;
      if (!centro) medir();
      alvoX = limitar((e.clientX - centro.x) / (window.innerWidth / 2));
      alvoY = limitar((e.clientY - (centro.y - window.scrollY)) / (window.innerHeight / 2));
      if (!pedido) pedido = requestAnimationFrame(aplicar);
    }, { passive: true });
    document.addEventListener("mouseleave", function () {
      alvoX = 0;
      alvoY = 0;
      if (!pedido) pedido = requestAnimationFrame(aplicar);
    });
  }

  function iniciar() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-cena-galpao]"), montar);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();
