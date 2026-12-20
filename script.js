// WEB3FORMS_KEY comes from config.js
const $ = (s) => document.querySelector(s);
const root = document.documentElement;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Theme ---------- */
const themeBtn = $("#theme");
function syncThemeLabel() {
  const dark = root.dataset.theme === "dark";
  themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
}
themeBtn.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("tbl-theme", root.dataset.theme); } catch (e) { /* storage blocked: toggle still works */ }
  syncThemeLabel();
});
syncThemeLabel();

/* ---------- Mobile menu ---------- */
const menuBtn = $("#menu");
const nav = $("#nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

/* ---------- Hero orbit: services travel around the TBL core; each one links to its row ---------- */
// tilt in degrees; period in seconds per lap (negative = other direction)
// node = [short label, phase 0..1, id of the service row, full name for screen readers]
const RINGS = [
  { tilt: -30, period: 38, nodes: [["Web", 0.0, "svc-web", "Web Development"], ["Android", 0.34, "svc-android", "Android Development"], ["SaaS", 0.62, "svc-saas", "SaaS Development"]] },
  { tilt: 30, period: -46, nodes: [["Custom", 0.12, "svc-custom", "Custom Software"], ["Testing", 0.46, "svc-testing", "Software Testing"], ["Security", 0.86, "svc-security", "Cybersecurity"]] },
  { tilt: 90, period: 54, nodes: [["Content", 0.5, "svc-content", "Enterprise Content Management"], ["Research", 0.0, "svc-research", "Market Research"], ["AI", 0.75, "svc-ai", "AI and Automation"]] },
];
const CX = 300, CY = 300, RX = 262, RY = 92, INTRO = 1.6;
const NS = "http://www.w3.org/2000/svg";
const layer = $("#nodes");
let paused = false;

const nodes = [];
RINGS.forEach((ring) => {
  ring.nodes.forEach(([label, phase, id, full]) => {
    const g = document.createElementNS(NS, "g");
    const a = document.createElementNS(NS, "a");
    a.setAttribute("class", "node");
    a.setAttribute("href", "#" + id);
    a.setAttribute("aria-label", full);
    const hit = document.createElementNS(NS, "circle");   // generous tap target
    hit.setAttribute("r", "26");
    hit.setAttribute("class", "hit");
    const dot = document.createElementNS(NS, "circle");
    dot.setAttribute("r", "9");
    dot.setAttribute("class", "dot");
    const text = document.createElementNS(NS, "text");
    text.setAttribute("dx", "16");
    text.setAttribute("dy", "7");
    text.textContent = label;
    a.append(hit, dot, text);
    // hold still while someone is aiming at a dot
    ["pointerenter", "focus"].forEach((ev) => a.addEventListener(ev, () => { paused = true; }));
    ["pointerleave", "blur"].forEach((ev) => a.addEventListener(ev, () => { paused = false; }));
    g.append(a);
    layer.append(g);
    nodes.push({ g, ring, phase });
  });
});

// spread: 0 = all dots at the core, 1 = on their orbits
function place(clock, spread) {
  nodes.forEach(({ g, ring, phase }) => {
    const t = 2 * Math.PI * (phase + clock / ring.period);
    const tilt = (ring.tilt * Math.PI) / 180;
    const ex = RX * Math.cos(t) * spread, ey = RY * Math.sin(t) * spread;
    const x = CX + ex * Math.cos(tilt) - ey * Math.sin(tilt);
    const y = CY + ex * Math.sin(tilt) + ey * Math.cos(tilt);
    g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    g.style.opacity = Math.min(1, spread * 1.5);
  });
}

place(0, 1);
if (!reduced) {
  let clock = 0, last = null;
  const t0 = performance.now();
  const loop = (now) => {
    if (last !== null && !paused) clock += (now - last) / 1000;
    last = now;
    const p = Math.min(1, (now - t0) / 1000 / INTRO);
    place(clock, 1 - Math.pow(1 - p, 3));   // ease-out: dots leave the core, then keep orbiting
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

/* ---------- Floating helpers ---------- */
const floatCta = $("#float-cta");
const toTop = $("#to-top");
let heroVisible = true, contactVisible = false;
function syncFloats() {
  floatCta.classList.toggle("show", !heroVisible && !contactVisible);
  toTop.classList.toggle("show", !heroVisible);
}
if ("IntersectionObserver" in window) {
  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; syncFloats(); }).observe($("#home"));
  new IntersectionObserver(([e]) => { contactVisible = e.isIntersecting; syncFloats(); }, { threshold: 0.2 }).observe($("#contact"));
}

/* ---------- Contact form ---------- */
const form = $("#form");
const sendBtn = $("#send");
const statusEl = $("#status");

const rules = {
  name: (v) => (v.trim().length >= 2 ? "" : "Please tell us your name."),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "That email doesn't look right. Try name@company.com."),
  message: (v) => (v.trim().length >= 10 ? "" : "Add a few more details so we can help (10+ characters)."),
};

function check(input) {
  const msg = rules[input.name](input.value);
  input.closest(".field").classList.toggle("invalid", !!msg);
  input.setAttribute("aria-invalid", msg ? "true" : "false");
  $(`#${input.name}-err`).textContent = msg;
  return !msg;
}

// Validate on blur, clear the error as soon as the user fixes it
Object.keys(rules).forEach((n) => {
  const input = form.elements[n];
  input.addEventListener("blur", () => check(input));
  input.addEventListener("input", () => { if (input.getAttribute("aria-invalid") === "true") check(input); });
});

function setStatus(text, kind) {
  statusEl.textContent = text;
  statusEl.className = "status" + (kind ? " " + kind : "");
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const fields = Object.keys(rules).map((n) => form.elements[n]);
  const bad = fields.filter((f) => !check(f));
  if (bad.length) { bad[0].focus(); return; }

  sendBtn.disabled = true;
  sendBtn.textContent = "Sending…";
  setStatus("", "");

  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: WEB3FORMS_KEY,
        subject: "New enquiry from TechBuddy Labs website",
        from_name: "TechBuddy Labs website",
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        message: form.elements.message.value.trim(),
        botcheck: form.elements.botcheck.checked,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.message || "Request failed");
    form.reset();
    setStatus("Message sent. We'll get back to you soon.", "ok");
  } catch (err) {
    setStatus("We couldn't send your message. Try again, or email support@techbuddylabs.in.", "bad");
  } finally {
    sendBtn.disabled = false;
    sendBtn.textContent = "Send message";
  }
});