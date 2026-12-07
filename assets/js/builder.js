// Pedro Ceccarelli, portfolio. Welcome screen: a quiet dot grid that lights up along the pointer's trail.
(function () {
  var stage = document.querySelector(".welcome"), c = stage && stage.querySelector(".welcome-field"), g = c && c.getContext("2d");
  if (!g || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var pts = [], dirty = true, W = 0, H = 0, dpr = 1, GAP = 22, visible = true, running = false;
  function size() {
    dpr = Math.min(2, devicePixelRatio || 1); W = stage.clientWidth; H = stage.clientHeight;
    c.width = W * dpr; c.height = H * dpr; c.style.width = W + "px"; c.style.height = H + "px"; dirty = true; kick();
  }
  function draw() {
    var now = performance.now(), r = stage.getBoundingClientRect(), live = false;
    pts = pts.filter(function (p) { return now - p.t < 900; });
    if (!pts.length && !dirty) { running = false; return; }
    dirty = false;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim() || "#eee";
    for (var y = GAP / 2; y < H; y += GAP) for (var x = GAP / 2; x < W; x += GAP) {
      var heat = 0;
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i], dx = x - (p.x - r.left), dy = y - (p.y - r.top), q = dx * dx + dy * dy;
        if (q < 6400) heat = Math.max(heat, (1 - (now - p.t) / 900) * (1 - q / 6400));
      }
      if (heat > 0) live = true;
      g.globalAlpha = 0.09 + heat * 0.75;
      var s = 1.1 + heat * 1.6;
      g.fillRect(x - s / 2, y - s / 2, s, s);
    }
    if (live) dirty = true;
    if (visible) requestAnimationFrame(draw); else running = false;
  }
  function kick() { if (!running && visible) { running = true; requestAnimationFrame(draw); } }
  stage.addEventListener("pointermove", function (e) { pts.push({ x: e.clientX, y: e.clientY, t: performance.now() }); if (pts.length > 24) pts.shift(); kick(); });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; kick(); }).observe(stage);
  addEventListener("resize", size); size();
})();
