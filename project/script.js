document.documentElement.classList.add("js");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Footer year ----------
document.getElementById("year").textContent = new Date().getFullYear();

// ---------- Toast ----------
const toast = document.querySelector(".toast");
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.hidden = true), 2200);
}

// ---------- Mobile menu ----------
const menuBtn = document.querySelector(".nav-toggle");
const navLinks = document.getElementById("nav-links");
function setMenu(open) {
  navLinks.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
menuBtn.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
navLinks.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

// ---------- Theme toggle ----------
const root = document.documentElement;
document.querySelector(".theme-toggle").addEventListener("click", () => {
  const light = root.dataset.theme !== "light";
  if (light) root.dataset.theme = "light";
  else delete root.dataset.theme;
  try { localStorage.setItem("theme", light ? "light" : "dark"); } catch (e) {}
});

// ---------- Accessible tabs (pipeline stages + experience) ----------
function setupTabs(tablist) {
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", (e) => {
      const next = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (next) {
        e.preventDefault();
        select(tabs[(i + next + tabs.length) % tabs.length], true);
      } else if (e.key === "Home") { e.preventDefault(); select(tabs[0], true); }
      else if (e.key === "End") { e.preventDefault(); select(tabs[tabs.length - 1], true); }
    });
  });
}
document.querySelectorAll('[role="tablist"]').forEach(setupTabs);

// ---------- Copy email ----------
const copyBtn = document.querySelector(".copy-email");
copyBtn.addEventListener("click", async () => {
  const email = copyBtn.dataset.email;
  try {
    await navigator.clipboard.writeText(email);
    showToast("✓ Email copied to clipboard");
  } catch (e) {
    showToast(email);
  }
});

// ---------- Contact form (Web3Forms) ----------
const form = document.querySelector(".contact-form");
const success = document.querySelector(".form-success");
if (form) {
  const statusEl = form.querySelector(".form-status");
  const submitBtn = form.querySelector(".submit-btn");
  const btnLabel = submitBtn.querySelector(".btn-label");

  const rules = {
    name: (v) => (v.trim().length < 2 ? "Please enter your name." : ""),
    email: (v) => (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "Please enter a valid email address." : ""),
    message: (v) => (v.trim().length < 10 ? "Please write at least 10 characters." : ""),
  };

  function validateField(input) {
    const rule = rules[input.name];
    if (!rule) return true;
    const msg = rule(input.value);
    const field = input.closest(".field");
    const err = field.querySelector(".field-error");
    field.classList.toggle("invalid", !!msg);
    input.setAttribute("aria-invalid", String(!!msg));
    if (err) {
      err.textContent = msg;
      if (msg) input.setAttribute("aria-describedby", err.id);
      else input.removeAttribute("aria-describedby");
    }
    return !msg;
  }

  // Validate on blur; once a field shows an error, re-check it while typing
  Object.keys(rules).forEach((name) => {
    const input = form.elements[name];
    input.addEventListener("blur", () => input.value && validateField(input));
    input.addEventListener("input", () => {
      if (input.closest(".field").classList.contains("invalid")) validateField(input);
    });
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    statusEl.textContent = "";
    statusEl.classList.remove("error");

    const inputs = Object.keys(rules).map((n) => form.elements[n]);
    const results = inputs.map(validateField);
    const firstBad = inputs[results.indexOf(false)];
    if (firstBad) { firstBad.focus(); return; }

    submitBtn.disabled = true;
    btnLabel.textContent = "Sending…";

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Accept": "application/json" },
        body: new FormData(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.message || "HTTP " + res.status);

      success.querySelector(".success-email").textContent = form.elements.email.value.trim();
      form.reset();
      form.hidden = true;
      success.hidden = false;
      success.focus();
    } catch (err) {
      statusEl.classList.add("error");
      statusEl.innerHTML =
        'Couldn’t send your message right now. Please email me at <a href="mailto:nampallysaiteja@gmail.com">nampallysaiteja@gmail.com</a>.';
    } finally {
      submitBtn.disabled = false;
      btnLabel.textContent = "Send message";
    }
  });

  success.querySelector(".send-another").addEventListener("click", () => {
    success.hidden = true;
    form.hidden = false;
    form.elements.name.focus();
  });
}

// ---------- Count-up numbers ----------
function countUp(el) {
  const target = parseFloat(el.dataset.count);
  const decimals = parseInt(el.dataset.decimals || "0", 10);
  if (reduceMotion) return;
  const start = performance.now();
  const dur = 1200;
  const tick = (now) => {
    const p = Math.min((now - start) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = (target * eased).toFixed(decimals);
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// ---------- Reveal on scroll + nav highlight ----------
if ("IntersectionObserver" in window) {
  const revealer = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        entry.target.querySelectorAll("[data-count]").forEach(countUp);
        revealer.unobserve(entry.target);
      }),
    { threshold: 0.15 }
  );
  document.querySelectorAll(".section").forEach((s) => {
    s.classList.add("reveal");
    revealer.observe(s);
  });

  const navMap = new Map(
    [...navLinks.querySelectorAll('a[href^="#"]')].map((a) => [a.getAttribute("href").slice(1), a])
  );
  const spy = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navMap.forEach((l) => l.classList.remove("active"));
        const link = navMap.get(entry.target.id);
        if (link) link.classList.add("active");
      }),
    { rootMargin: "-45% 0px -50% 0px" }
  );
  document.querySelectorAll("main section[id]").forEach((s) => spy.observe(s));
} else {
  document.querySelectorAll(".section").forEach((s) => s.classList.add("visible"));
}
