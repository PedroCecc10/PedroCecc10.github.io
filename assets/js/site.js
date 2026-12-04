// Pedro Ceccarelli, portfolio. Small and optional: the site reads fine without it.
// Copy-email button, scroll reveals and count-up, header state, view-transition title morph.
(function () {
  var d = document, html = d.documentElement, each = function (l, f) { Array.prototype.forEach.call(l, f); };
  html.classList.add("rv"); // tells the inline failsafe that reveals are handled

  // copy email
  var btn = d.querySelector("[data-copy]");
  if (btn && navigator.clipboard) {
    btn.hidden = false;
    btn.addEventListener("click", function () {
      navigator.clipboard.writeText(btn.getAttribute("data-copy")).then(function () {
        var old = btn.textContent;
        btn.textContent = "Copied";
        setTimeout(function () { btn.textContent = old; }, 1800);
      });
    });
  }

  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // count-up: only plain numbers ("236", "140+", "10,000+", "120K", "16 s"); ends on the original text
  function count(el) {
    var txt = el.textContent, m = /^(\d{1,3}(?:,\d{3})+|\d+)(\+|K| [a-z]+)?$/.exec(txt);
    if (reduce || !m) return;
    var n = +m[1].replace(/,/g, ""), comma = m[1].indexOf(",") > 0, suf = m[2] || "", t0;
    if (n < 10) return;
    function step(now) {
      t0 = t0 || now;
      var p = Math.min(1, (now - t0) / 600), v = Math.round(n * (1 - Math.pow(1 - p, 3)));
      el.textContent = p < 1 ? (comma ? v.toLocaleString("en-US") : v) + suf : txt;
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = "0" + suf;
    requestAnimationFrame(step);
  }

  // reveals
  var items = [].slice.call(d.querySelectorAll("[data-reveal],[data-stagger]")), io;
  items.forEach(function (el) {
    var dl = parseInt(el.getAttribute("data-reveal-delay"), 10), st = parseInt(el.getAttribute("data-stagger"), 10);
    if (dl) el.style.setProperty("--rd", dl + "ms");
    if (st) el.style.setProperty("--step", st + "ms");
    if (el.hasAttribute("data-stagger")) each(el.children, function (c, i) { c.style.setProperty("--si", Math.min(i, 10)); });
  });
  function show(el) {
    el.classList.add("is-in");
    if (io) io.unobserve(el);
    if (el.matches("[data-count]")) count(el);
    each(el.querySelectorAll("[data-count]"), count);
  }
  // reveal everything that is in view or already scrolled past (covers jumps, e.g. End key or anchors)
  function sweep() {
    var limit = innerHeight * 0.94;
    items = items.filter(function (el) {
      if (el.getBoundingClientRect().top < limit) { show(el); return false; }
      return true;
    });
  }
  if ("IntersectionObserver" in window) {
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) sweep(); });
    }, { rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(show);
    items = [];
  }

  // header: hairline once scrolled; also sweeps reveals
  var ticking = false;
  function onScroll() {
    html.classList.toggle("scrolled", scrollY > 8);
    if (items.length) sweep();
    ticking = false;
  }
  addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  addEventListener("beforeprint", function () { items.forEach(show); items = []; });

  // view transitions: the card title on the home page morphs into the case title, and back
  function name(url) {
    url = (url || "").split("#")[0];
    each(d.querySelectorAll(".brick h3"), function (h) { h.style.viewTransitionName = h.parentNode.href === url ? "case-title" : ""; });
  }
  addEventListener("pageswap", function (e) {
    if (e.viewTransition && e.activation && e.activation.entry) name(e.activation.entry.url);
  });
  addEventListener("pagereveal", function (e) {
    var a = window.navigation && navigation.activation;
    if (!e.viewTransition || !a || !a.from) return;
    name(a.from.url);
    e.viewTransition.finished.then(function () { name(""); });
  });
})();
