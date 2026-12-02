// =========================================================
// FX layer: data-engineering motion. Purely decorative.
// Loaded after script.js. Remove fx.css + fx.js to turn off.
// =========================================================
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;
  const palette = () => {
    const cs = getComputedStyle(root);
    return ["--c1", "--c2", "--c3", "--c4", "--c5"].map((v) => cs.getPropertyValue(v).trim());
  };
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // ---------- Scroll progress ("job progress") ----------
  const bar = document.createElement("div");
  bar.className = "fx-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.prepend(bar);
  let ticking = false;
  const updateBar = () => {
    const max = root.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(updateBar); }
  }, { passive: true });
  window.addEventListener("resize", updateBar);
  updateBar();

  // ---------- Stagger setup for section reveals ----------
  document.querySelectorAll(".section").forEach((section) => {
    [...section.children].forEach((child, i) => child.style.setProperty("--i", i));
    const tag = section.querySelector(".section-tag");
    if (tag) tag.style.setProperty("--n", tag.textContent.trim().length);
    section.querySelectorAll(".tbl").forEach((tbl, t) => {
      tbl.querySelectorAll("li").forEach((li, r) => {
        li.style.setProperty("--t", t);
        li.style.setProperty("--r", r);
      });
    });
  });

  // ---------- Pipeline: packet runs to the selected stage ----------
  const pipeline = document.querySelector(".pipeline");
  if (pipeline) {
    const stages = [...pipeline.querySelectorAll(".stage")];
    const flows = [...pipeline.querySelectorAll(".flow")];
    const runTo = (sel) => {
      stages.forEach((s, i) => s.classList.toggle("fx-passed", i < sel));
      flows.forEach((f, i) => {
        f.classList.remove("fx-run");
        if (i < sel) {
          void f.offsetWidth; // restart animation
          f.style.setProperty("--d", `${i * 140}ms`);
          f.classList.add("fx-run");
        }
      });
    };
    new MutationObserver((records) => {
      records.forEach((r) => {
        if (r.target.getAttribute("aria-selected") === "true") runTo(stages.indexOf(r.target));
      });
    }).observe(pipeline, { attributes: true, subtree: true, attributeFilter: ["aria-selected"] });
  }

  if (reduce) return; // everything below is motion only

  // ---------- Click: burst of data packets ----------
  const layer = document.createElement("div");
  layer.className = "fx-layer";
  layer.setAttribute("aria-hidden", "true");
  document.body.append(layer);

  document.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || !(e.target instanceof Element) || e.target.closest("input, textarea, select")) return;
    const cols = palette();
    const { clientX: x, clientY: y } = e;

    const ring = document.createElement("span");
    ring.className = "fx-ring";
    ring.style.borderColor = pick(cols);
    layer.append(ring);
    ring.animate(
      [{ transform: `translate(${x}px, ${y}px) scale(0.2)`, opacity: 0.9 },
       { transform: `translate(${x}px, ${y}px) scale(1.6)`, opacity: 0 }],
      { duration: 550, easing: "cubic-bezier(.2,.8,.2,1)" }
    ).onfinish = () => ring.remove();

    const glyphs = ["0", "1", "{}", "01", "Σ", "→"];
    const n = 12;
    for (let i = 0; i < n; i++) {
      const bit = document.createElement("span");
      const glyph = i % 3 === 0;
      bit.className = glyph ? "fx-bit mono" : "fx-bit sq";
      const c = cols[i % cols.length];
      if (glyph) { bit.textContent = pick(glyphs); bit.style.color = c; }
      else { bit.style.background = c; bit.style.boxShadow = `0 0 6px ${c}`; }
      layer.append(bit);
      const angle = (i / n) * Math.PI * 2 + Math.random() * 0.5;
      const dist = 34 + Math.random() * 46;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;
      bit.animate(
        [{ transform: `translate(${x}px, ${y}px) scale(1)`, opacity: 1 },
         { transform: `translate(${x + dx}px, ${y + dy + 14}px) scale(0.4) rotate(${dx > 0 ? 90 : -90}deg)`, opacity: 0 }],
        { duration: 650 + Math.random() * 300, easing: "cubic-bezier(.15,.7,.3,1)" }
      ).onfinish = () => bit.remove();
    }
  });

  // ---------- Run HUD on every in-page jump ----------
  const hud = document.createElement("div");
  hud.className = "fx-hud mono";
  hud.setAttribute("aria-hidden", "true");
  hud.innerHTML =
    '<p class="fx-cmd"><span class="p">$</span> airflow tasks run portfolio <b></b></p>' +
    '<div class="fx-steps"><span>extract</span><i></i><span>transform</span><i></i><span>load</span></div>' +
    '<div class="fx-meter"><span></span></div>' +
    '<p class="fx-res"></p>';
  document.body.append(hud);
  const hudTask = hud.querySelector("b");
  const hudRes = hud.querySelector(".fx-res");
  let t1, t2;

  document.addEventListener("click", (e) => {
    const link = e.target instanceof Element && e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute("href").slice(1);
    const target = id && id !== "main" && document.getElementById(id);
    if (!target) return;

    const name = id === "top" ? "home" : id;
    const records = target.querySelectorAll("li, .tile, .stage, .run-panel, .tbl").length;
    hud.style.setProperty("--sec", getComputedStyle(target).getPropertyValue("--sec").trim());
    hudTask.textContent = `load_${name}`;
    hudRes.textContent = "";
    hud.classList.remove("show");
    void hud.offsetWidth;
    hud.classList.add("show");
    clearTimeout(t1); clearTimeout(t2);
    t1 = setTimeout(() => { hudRes.textContent = `✓ success · ${records} records → ${name}`; }, 950);
    t2 = setTimeout(() => hud.classList.remove("show"), 2600);
  });

  // ---------- Background: packets flowing along the grid ----------
  const canvas = document.createElement("canvas");
  canvas.className = "fx-bg";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  const GRID = 44;
  let W, H, dpr, packets = [], last = 0, running = true;

  const spawn = (p = {}) => {
    const horizontal = Math.random() < 0.6;
    const dir = Math.random() < 0.5 ? 1 : -1;
    const lane = horizontal
      ? GRID * Math.floor(Math.random() * Math.ceil(H / GRID))
      : GRID * Math.floor(Math.random() * Math.ceil(W / GRID));
    const span = horizontal ? W : H;
    return Object.assign(p, {
      horizontal, dir, lane,
      pos: dir > 0 ? -60 - Math.random() * span * 0.5 : span + 60 + Math.random() * span * 0.5,
      speed: 50 + Math.random() * 90,
      len: 26 + Math.random() * 30,
      color: pick(palette()),
    });
  };

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.max(8, Math.min(22, Math.round((W * H) / 70000)));
    packets = Array.from({ length: count }, () => spawn());
  };

  const draw = (now) => {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = root.dataset.theme === "light" ? 0.45 : 0.6;
    for (const p of packets) {
      p.pos += p.dir * p.speed * dt;
      const span = p.horizontal ? W : H;
      if ((p.dir > 0 && p.pos - p.len > span + 10) || (p.dir < 0 && p.pos + p.len < -10)) spawn(p);
      const head = p.pos, tail = p.pos - p.dir * p.len;
      const [x1, y1, x2, y2] = p.horizontal
        ? [tail, p.lane + 0.5, head, p.lane + 0.5]
        : [p.lane + 0.5, tail, p.lane + 0.5, head];
      const g = ctx.createLinearGradient(x1, y1, x2, y2);
      g.addColorStop(0, p.color + "00");
      g.addColorStop(1, p.color);
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.fillStyle = p.color;
      ctx.fillRect(x2 - 1.5, y2 - 1.5, 3, 3);
    }
    requestAnimationFrame(draw);
  };

  resize();
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    const wasRunning = running;
    running = !document.hidden;
    if (running && !wasRunning) { last = performance.now(); requestAnimationFrame(draw); }
  });
  last = performance.now();
  requestAnimationFrame(draw);
})();
