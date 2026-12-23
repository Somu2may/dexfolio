/* Dexfolio: mobile menu + hero mouse parallax */
(function () {
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;

  function setOpen(open) {
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("open", open);
  }

  toggle.addEventListener("click", function () {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });

  nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () { setOpen(false); });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setOpen(false);
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth >= 1000) setOpen(false);
  });
})();

(function () {
  var hero = document.querySelector(".hero");
  if (!hero) return;
  var layers = Array.prototype.slice.call(hero.querySelectorAll(".px[data-depth]"));
  if (!layers.length) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  var tx = 0, ty = 0, cx = 0, cy = 0, raf = null;

  function frame() {
    cx += (tx - cx) * 0.08;
    cy += (ty - cy) * 0.08;
    layers.forEach(function (el) {
      var d = parseFloat(el.getAttribute("data-depth")) || 10;
      el.style.transform = "translate3d(" + (cx * d).toFixed(2) + "px," + (cy * d).toFixed(2) + "px,0)";
    });
    if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) {
      raf = requestAnimationFrame(frame);
    } else {
      raf = null;
    }
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }

  hero.addEventListener("pointermove", function (e) {
    if (reduce.matches || !fine.matches || e.pointerType === "touch") return;
    var r = hero.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    kick();
  });
  hero.addEventListener("pointerleave", function () { tx = 0; ty = 0; kick(); });
  reduce.addEventListener("change", function () {
    if (reduce.matches) {
      tx = ty = cx = cy = 0;
      layers.forEach(function (el) { el.style.transform = ""; });
    }
  });
})();
