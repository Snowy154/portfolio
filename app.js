/* ==========================================================================
   My Digital Workshop — app.js
   Vanilla JS, no build step. Reads window.PORTFOLIO (projects.js).

   1. utilities          6. views
   2. data layer         7. widgets (sprout, desk, tilt, bench, toy)
   3. icons & drawings   8. terminal
   4. preferences        9. mascot & easter eggs
   5. router            10. studio (project manager)
                        11. boot
   ========================================================================== */
(function () {
  "use strict";

  /* ======================================================================
     1. UTILITIES
     ====================================================================== */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const has = (v) => Array.isArray(v) ? v.length > 0 : v != null && String(v).trim() !== "";
  const uniq = (a) => Array.from(new Set(a.filter(Boolean)));
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches || prefs.calm;
  const slug = (s) => String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "project";

  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return e; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }
  };

  function toast(msg, ms = 2600) {
    const el = document.createElement("div");
    el.className = "toast"; el.textContent = msg;
    $("#toasts").appendChild(el);
    setTimeout(() => { el.classList.add("out"); setTimeout(() => el.remove(), 260); }, ms);
  }

  function download(name, text, type = "application/json") {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = Object.assign(document.createElement("a"), { href: url, download: name });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* ---- tiny synth: sound effects are muted until the visitor opts in ---- */
  const sfx = (() => {
    let ctx = null;
    const tone = (f1, f2, dur, type = "sine", vol = .06, delay = 0) => {
      if (!prefs.sound) return;
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
        g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
        o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + .02);
      } catch (e) { /* audio not available */ }
    };
    return {
      click: () => tone(900, 600, .05, "square", .025),
      pop: () => tone(420, 880, .12, "sine", .07),
      whirr: () => tone(140, 260, .35, "sawtooth", .025),
      ok: () => { tone(660, 660, .09, "triangle", .06); tone(990, 990, .14, "triangle", .06, .09); },
      err: () => tone(220, 140, .2, "square", .03),
      egg: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .12, "triangle", .06, i * .08))
    };
  })();

  /* ======================================================================
     2. DATA LAYER — base file + optional local edits from the Studio
     ====================================================================== */
  const BASE = window.PORTFOLIO || { profile: {}, projects: [], capabilities: [], diaries: [] };
  const LOCAL_KEY = "workshop.data.v1";
  let DATA = loadData();

  function loadData() {
    const d = clone(BASE);
    const local = store.get(LOCAL_KEY, null);
    if (local && Array.isArray(local.projects)) d.projects = local.projects;
    d.projects.forEach(normalise);
    return d;
  }
  function normalise(p) {
    const arr = ["categories", "languages", "technologies", "hardware", "methodology", "objectives", "features", "challenges", "debugging", "contributions", "lessons", "future", "review"];
    arr.forEach((k) => { if (!Array.isArray(p[k])) p[k] = []; });
    p.media = p.media || {}; p.media.images = p.media.images || []; p.media.videos = p.media.videos || [];
    p.links = p.links || {}; p.scope = p.scope || null;
    p.visibility = p.visibility || "public"; p.status = p.status || "wip";
    p.color = p.color || "sage"; p.icon = p.icon || "gear";
    return p;
  }
  const hasLocalEdits = () => !!store.get(LOCAL_KEY, null);

  const visible = (p) => p.visibility === "public" || prefs.showHidden;
  const projects = () => DATA.projects.filter(visible);
  const byId = (id) => DATA.projects.find((p) => p.id === id || p.number === id);
  const SHELF_STATUSES = ["complete", "prototype", "professional", "poc"];
  const BENCH_STATUSES = ["wip", "experiment", "planned"];

  const STATUS = {
    complete: "Completed", prototype: "Functional prototype", poc: "Proof of concept",
    wip: "Work in progress", experiment: "Experiment", planned: "Planned", professional: "Professional work"
  };
  const CATEGORIES = ["Software Development", "Web Applications", "Artificial Intelligence", "AI-Assisted Development", "Embedded Systems", "IoT", "Robotics", "Electronics", "Game Development", "CAD & 3D Printing", "Software Quality Assurance", "University Projects", "Personal Experiments"];
  const METHODS = ["Traditional Coding", "AI-Assisted Development", "Hybrid Development", "Rapid Prototyping", "Hardware-Software Integration", "Experimental Development", "Technical Quality Assurance"];
  const CONTRIBS = ["Requirements definition", "Concept development", "System design", "Prompt engineering", "Code customization", "Debugging", "Integration", "Functional testing", "User experience design", "Hardware assembly", "Technical validation", "Mechanical design", "Mechanical prototyping"];
  const COLORS = ["sage", "blue", "butter", "lavender", "gold"];

  /* ======================================================================
     3. ICONS (UI) & DRAWINGS (illustrations of real components)
     ====================================================================== */
  const ui = (d, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
  const I = {
    terminal: ui('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 9l3 3-3 3M13 15h4"/>'),
    soundOff: ui('<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M22 9l-6 6M16 9l6 6"/>'),
    soundOn: ui('<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'),
    sun: ui('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    moon: ui('<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>'),
    menu: ui('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    search: ui('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),
    grid: ui('<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'),
    list: ui('<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'),
    arrow: ui('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    back: ui('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
    print: ui('<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>'),
    download: ui('<path d="M12 3v12M6 10l6 6 6-6M4 21h16"/>'),
    upload: ui('<path d="M12 21V9M6 14l6-6 6 6M4 3h16"/>'),
    github: ui('<path d="M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.5 11.5 0 0 0-6 0C6.8 2.8 5.8 3.1 5.8 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4.4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>'),
    link: ui('<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>'),
    mail: ui('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'),
    info: ui('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
    spark: ui('<path d="M12 3l2.4 5.6L20 11l-5.6 2.4L12 19l-2.4-5.6L4 11l5.6-2.4z"/>'),
    play: ui('<path d="M7 4l13 8-13 8z"/>'),
    expand: ui('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
    plus: ui('<path d="M12 5v14M5 12h14"/>'),
    arrowCurl: `<svg viewBox="0 0 40 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 6c10-4 22 0 26 12"/><path d="M22 14l6 5 3-7"/></svg>`,
    arrowDown: `<svg viewBox="0 0 42 30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 4c14 0 26 6 30 20"/><path d="M28 20l6 5 3-7"/></svg>`
  };

  function gearPath(cx, cy, r1, r2, n) {
    let d = "";
    for (let i = 0; i < n * 2; i++) {
      const a0 = (i / (n * 2)) * Math.PI * 2, a1 = ((i + 1) / (n * 2)) * Math.PI * 2;
      const r = i % 2 ? r1 : r2;
      const p = (a, rr) => `${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`;
      d += (i ? "L" : "M") + p(a0 + .06, r) + "L" + p(a1 - .06, r);
    }
    return d + "Z";
  }
  const pins = (xs, ys) => ys.map((y) => xs.map(([a, b]) => `M${a} ${y}H${b}`).join("")).join("");

  /* Each drawing is a small line illustration on a 64×64 grid. f1 = soft fill, f2 = accent fill, s = ink stroke. */
  const DRAW = {
    esp32: `<path class="s" d="${pins([[6, 14], [50, 58]], [16, 22, 28, 34, 40, 46])}"/><rect class="f1 s" x="14" y="8" width="36" height="48" rx="4"/><rect class="s" x="26" y="4" width="12" height="7" rx="1.5"/><rect class="f2 s" x="21" y="24" width="22" height="18" rx="2"/><circle class="s" cx="20" cy="50" r="1.5"/><text x="32" y="36" text-anchor="middle" font-size="6" font-family="monospace" fill="currentColor">C3</text>`,
    servo: `<rect class="f1 s" x="4" y="30" width="48" height="8" rx="2"/><rect class="f1 s" x="10" y="20" width="36" height="28" rx="3"/><circle class="f2 s" cx="22" cy="20" r="6"/><path class="s" d="M22 20L42 11" stroke-width="4"/><path class="s" d="M46 40c6 2 10 8 12 16"/><circle class="s" cx="22" cy="20" r="1.5"/>`,
    gear: `<path class="f2 s" d="${gearPath(32, 32, 20, 26, 9)}"/><circle class="f1 s" cx="32" cy="32" r="8"/>`,
    star: `<path class="f2 s" d="M32 6l7 16 17 2-13 11 4 17-15-9-15 9 4-17L8 24l17-2z"/>`,
    led: `<path class="s" d="M27 42v16M37 42v12"/><rect class="f1 s" x="20" y="38" width="24" height="5" rx="1.5"/><path class="f2 s" d="M24 38V22a8 8 0 0 1 16 0v16z"/><path class="s" d="M28 20a4 4 0 0 1 4-4" opacity=".6"/>`,
    resistor: `<path class="s" d="M4 32h12M48 32h12"/><rect class="f1 s" x="16" y="24" width="32" height="16" rx="8"/><path class="s" d="M24 24v16M30 24v16M37 24v16" stroke-width="3" stroke="var(--c-ink, currentColor)"/>`,
    pumpjack: `<path class="s" d="M4 56h56"/><path class="f1 s" d="M22 56l8-30 8 30z"/><path class="s" d="M10 22l40 8" stroke-width="4"/><path class="f2 s" d="M48 22c8 0 10 6 8 14l-6-1z"/><circle class="f2 s" cx="30" cy="26" r="3.5"/><circle class="f1 s" cx="16" cy="40" r="6"/><path class="s" d="M16 40l-4-17M53 36v14"/><rect class="f1 s" x="48" y="50" width="10" height="6" rx="1"/>`,
    camera: `<path class="f1 s" d="M8 22a4 4 0 0 1 4-4h8l4-6h16l4 6h8a4 4 0 0 1 4 4v26a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z"/><circle class="f2 s" cx="32" cy="35" r="11"/><circle class="s" cx="32" cy="35" r="5"/><rect class="s" x="44" y="23" width="6" height="4" rx="1"/>`,
    scrapbook: `<rect class="f1 s" x="12" y="8" width="42" height="50" rx="4"/><path class="s" d="M8 16h8M8 26h8M8 36h8M8 46h8"/><rect class="f2 s" x="22" y="16" width="24" height="18" rx="1" transform="rotate(-5 34 25)"/><path class="s" d="M24 44h20M24 50h12"/><path class="f2 s" d="M44 48c0-3 4-3 4 0 0-3 4-3 4 0 0 3-4 5-4 6-0-1-4-3-4-6z"/>`,
    sprout: `<path class="s" d="M32 40V20"/><path class="f2 s" d="M32 26c-8 0-14-5-14-12 8 0 14 5 14 12z"/><path class="f2 s" d="M32 22c0-8 6-13 14-13 0 8-6 13-14 13z"/><rect class="f1 s" x="17" y="38" width="30" height="6" rx="2"/><path class="f1 s" d="M20 44h24l-3 14H23z"/>`,
    butterfly: `<path class="f2 s" d="M31 29C22 10 6 12 10 26c2 8 14 8 21 4zM33 29c9-19 25-17 21-3-2 8-14 8-21 4z"/><path class="f1 s" d="M31 33c-9 3-17 11-11 17 6 4 10-6 11-13zM33 33c9 3 17 11 11 17-6 4-10-6-11-13z"/><path class="s" d="M32 18v32" stroke-width="3"/><path class="s" d="M32 18c-2-6-6-9-9-9M32 18c2-6 6-9 9-9"/>`,
    button: `<ellipse class="f1 s" cx="32" cy="48" rx="24" ry="8"/><path class="f1 s" d="M8 42v6M56 42v6"/><ellipse class="f1 s" cx="32" cy="42" rx="24" ry="8"/><path class="f2 s" d="M16 40v-8a16 6 0 0 1 32 0v8a16 6 0 0 1-32 0z"/><ellipse class="s" cx="32" cy="32" rx="16" ry="6"/>`,
    joystick: `<path class="f1 s" d="M8 52h48l-6-12H14z"/><path class="s" d="M32 40V18" stroke-width="3"/><circle class="f2 s" cx="32" cy="14" r="8"/><circle class="f2 s" cx="46" cy="46" r="2.5"/><circle class="f2 s" cx="18" cy="46" r="2.5"/>`,
    meteor: `<path class="s" d="M30 32L8 54M34 38L20 56M26 26L6 40"/><circle class="f2 s" cx="40" cy="24" r="14"/><circle class="f1 s" cx="36" cy="20" r="3"/><circle class="f1 s" cx="45" cy="29" r="2.5"/>`,
    box: `<path class="f2 s" d="M10 24l10-10h34L44 24z"/><rect class="f1 s" x="10" y="24" width="34" height="32"/><path class="f1 s" d="M44 24l10-10v32L44 56z"/><path class="f2 s" d="M27 32l2.5 5.5 6 .5-4.5 4 1.5 6-5.5-3.5-5.5 3.5 1.5-6-4.5-4 6-.5z"/>`,
    simon: `<circle class="f1 s" cx="32" cy="32" r="24"/><path class="f2" d="M32 8a24 24 0 0 1 24 24H32zM32 56A24 24 0 0 1 8 32h24z"/><path class="s" d="M8 32h48M32 8v48"/><circle class="s" cx="32" cy="32" r="24"/><circle class="f1 s" cx="32" cy="32" r="8"/>`,
    rfid: `<rect class="f1 s" x="6" y="20" width="34" height="26" rx="4"/><rect class="f2 s" x="12" y="27" width="9" height="8" rx="1.5"/><path class="s" d="M12 40h20"/><path class="s" d="M46 24c6 5 6 13 0 18M52 18c10 9 10 21 0 30"/>`,
    flag: `<path class="s" d="M20 8v44" stroke-width="3"/><path class="f2 s" d="M20 10c10-6 18 6 32 0v20c-14 6-22-6-32 0z"/><rect class="f1 s" x="10" y="50" width="20" height="7" rx="2"/>`,
    capsule: `<circle class="f1 s" cx="32" cy="22" r="17"/><circle class="f2 s" cx="25" cy="25" r="5"/><circle class="f2 s" cx="37" cy="18" r="5"/><circle class="f2 s" cx="38" cy="29" r="4"/><rect class="f1 s" x="17" y="38" width="30" height="20" rx="3"/><circle class="s" cx="32" cy="48" r="4.5"/><path class="s" d="M32 45v6M41 42h3"/>`,
    "pi-camera": `<rect class="f1 s" x="8" y="10" width="48" height="40" rx="4"/><circle class="s" cx="14" cy="16" r="1.6"/><circle class="s" cx="50" cy="16" r="1.6"/><circle class="s" cx="14" cy="44" r="1.6"/><circle class="s" cx="50" cy="44" r="1.6"/><rect class="f2 s" x="22" y="20" width="20" height="20" rx="3"/><circle class="s" cx="32" cy="30" r="5"/><rect class="f1 s" x="24" y="50" width="16" height="8"/>`,
    robot: `<path class="s" d="M32 18V10"/><circle class="f2 s" cx="32" cy="8" r="3"/><rect class="f1 s" x="14" y="18" width="36" height="30" rx="8"/><rect class="s" x="8" y="28" width="6" height="10" rx="2"/><rect class="s" x="50" y="28" width="6" height="10" rx="2"/><circle class="f2 s" cx="25" cy="31" r="4"/><circle class="f2 s" cx="39" cy="31" r="4"/><path class="s" d="M26 41h12"/><path class="s" d="M24 48v8h16v-8"/>`,
    clipboard: `<rect class="f1 s" x="14" y="12" width="36" height="46" rx="4"/><rect class="f2 s" x="24" y="8" width="16" height="8" rx="2"/><path class="s" d="M20 27l3 3 6-6M20 39l3 3 6-6M20 51l3 3 6-6M33 28h11M33 40h11M33 52h7"/>`,
    nfc: `<rect class="f1 s" x="14" y="12" width="36" height="40" rx="9"/><path class="s" d="M26 26c3 3 3 9 0 12M31 22c6 5 6 15 0 20M36 18c9 7 9 21 0 28"/><circle class="f2 s" cx="22" cy="32" r="2.5"/>`,
    plant: `<path class="s" d="M6 56h40"/><path class="s" d="M22 56V36"/><path class="f2 s" d="M22 42c-8 0-12-5-12-11 7 0 12 4 12 11zM22 38c0-7 5-12 12-12 0 7-5 12-12 12z"/><path class="f2 s" d="M48 8s-8 10-8 15a8 8 0 0 0 16 0c0-5-8-15-8-15z"/>`,
    pi: `<rect class="f1 s" x="6" y="14" width="52" height="36" rx="4"/><path class="s" d="${pins([[14, 50]], [18])}"/><rect class="f2 s" x="22" y="26" width="14" height="14" rx="1.5"/><rect class="s" x="44" y="24" width="14" height="10"/><rect class="s" x="44" y="38" width="14" height="8"/><path class="s" d="M12 20h36" stroke-dasharray="2 3"/>`,
    wire: `<path class="s" d="M6 46c10 0 10-28 20-28s10 28 20 28 10-28 14-28" stroke="var(--c-ink, currentColor)" stroke-width="3"/><circle class="f2 s" cx="6" cy="46" r="3"/><circle class="f2 s" cx="60" cy="18" r="3"/>`
  };
  function ill(name, color, extra = "") {
    const d = DRAW[name] || DRAW.gear;
    return `<svg class="ill c-${esc(color || "sage")}" viewBox="0 0 64 64" aria-hidden="true" focusable="false" ${extra}>${d}</svg>`;
  }

  /* ======================================================================
     4. PREFERENCES
     ====================================================================== */
  const prefs = Object.assign({ mode: "explore", theme: null, sound: false, view: "grid", calm: false, showHidden: false, placeholders: false, mascot: true }, store.get("workshop.prefs", {}));
  const savePrefs = () => store.set("workshop.prefs", prefs);
  const root = document.documentElement;

  function applyMode(mode, announce) {
    prefs.mode = mode === "pro" ? "pro" : "explore"; savePrefs();
    root.classList.toggle("mode-pro", prefs.mode === "pro");
    root.classList.toggle("mode-explore", prefs.mode === "explore");
    $$(".mode-switch button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === prefs.mode)));
    moveThumb();
    renderNav();
    mascot.sync();
    if (announce) {
      sfx.whirr();
      toast(prefs.mode === "pro" ? "Professional mode: clean archive, no distractions." : "Explore mode: welcome to the workshop ✦");
      render(true);
    }
  }
  function moveThumb() {
    const on = $(`.mode-switch button[data-mode="${prefs.mode}"]`), th = $(".mode-switch .thumb");
    if (!on || !th) return;
    th.style.width = on.offsetWidth + "px";
    th.style.transform = `translateX(${on.offsetLeft - 3}px)`;
  }
  function applyTheme(t) {
    if (t) { prefs.theme = t; savePrefs(); }
    const dark = (prefs.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")) === "dark";
    root.setAttribute("data-theme", dark ? "dark" : "light");
    $("#btn-theme").innerHTML = dark ? I.sun : I.moon;
    $('meta[name="theme-color"]').setAttribute("content", dark ? "#1f1e25" : "#fbf7ef");
  }
  function applySound(on) {
    if (on != null) { prefs.sound = on; savePrefs(); }
    const b = $("#btn-sound");
    b.innerHTML = prefs.sound ? I.soundOn : I.soundOff;
    b.setAttribute("aria-pressed", String(prefs.sound));
    b.setAttribute("aria-label", prefs.sound ? "Sound effects on" : "Sound effects off");
  }
  function applyCalm(on) {
    if (on != null) { prefs.calm = on; savePrefs(); }
    root.classList.toggle("calm", !!prefs.calm);
  }

  /* ======================================================================
     5. ROUTER — hash based, works on GitHub Pages with no config
     ====================================================================== */
  const NAV = [
    { r: "archive", explore: "Things I've Built", pro: "Projects" },
    { r: "workbench", explore: "Workbench", pro: "Experiments" },
    { r: "capabilities", explore: "Made Of", pro: "Capabilities" },
    { r: "playground", explore: "Playground", pro: "Demos" },
    { r: "about", explore: "About Me", pro: "About" }
  ];
  function parseRoute() {
    const h = location.hash.replace(/^#\/?/, "");
    const [path, qs] = h.split("?");
    const parts = path.split("/").filter(Boolean);
    return { name: parts[0] || "home", arg: decodeURIComponent(parts[1] || ""), q: new URLSearchParams(qs || "") };
  }
  function renderNav() {
    const cur = parseRoute().name;
    $("#nav").innerHTML = NAV.map((n) => `<a href="#/${n.r}" ${cur === n.r || (cur === "project" && n.r === "archive") ? 'aria-current="page"' : ""}>${prefs.mode === "pro" ? n.pro : n.explore}</a>`).join("");
  }
  let cleanup = [];
  function render(keepScroll) {
    cleanup.forEach((fn) => { try { fn(); } catch (e) { /* ignore */ } }); cleanup = [];
    const r = parseRoute(), view = $("#view");
    const fn = VIEWS[r.name] || VIEWS.notFound;
    let html;
    try { html = fn(r); } catch (e) { console.error(e); html = errorView(e); }
    view.innerHTML = html;
    view.classList.remove("enter"); void view.offsetWidth; view.classList.add("enter");
    renderNav();
    $("#nav").classList.remove("open"); $("#btn-menu").setAttribute("aria-expanded", "false");
    const after = AFTER[r.name]; if (after) try { after(r); } catch (e) { console.error(e); }
    if (!keepScroll) window.scrollTo(0, 0);
    document.title = (TITLES[r.name] ? TITLES[r.name](r) + " · " : "") + `${DATA.profile.short}'s Digital Workshop`;
    mascot.onRoute(r.name);
  }
  const TITLES = {
    archive: () => prefs.mode === "pro" ? "Projects" : "Things I've Built",
    project: (r) => (byId(r.arg) || {}).title || "Project",
    workbench: () => "Workbench", capabilities: () => "Capabilities", about: () => "About",
    playground: () => "Demos", timeline: () => "Timeline", summary: () => "Portfolio summary", studio: () => "Studio"
  };
  const go = (path) => { location.hash = "#/" + path; };

  /* ======================================================================
     6. VIEWS
     ====================================================================== */
  const VIEWS = {}, AFTER = {};

  const statusBadge = (s) => `<span class="status st-${esc(s)}">${esc(STATUS[s] || s)}</span>`;
  const ph = (label) => prefs.placeholders ? `<span class="placeholder">${esc(label)}</span>` : "";
  const yearText = (p) => p.year ? esc(p.year) : (ph("add year") || '<span class="faint">Undated</span>');
  const tech = (p) => uniq([...p.languages, ...p.technologies]);

  function card(p) {
    const img = p.media.images[0];
    return `<a class="card c-${esc(p.color)}" href="#/project/${esc(p.id)}" data-tilt>
      <div class="card-art">
        ${img ? `<img src="${esc(img.src)}" alt="${esc(img.alt || p.title)}" loading="lazy">` : ill(p.icon, p.color)}
        <span class="card-num">№ ${esc(p.number)}</span>
        ${p.visibility !== "public" ? `<span class="card-flag chip mono">${esc(p.visibility)}</span>` : ""}
      </div>
      <div class="card-body">
        <h3>${esc(p.title)}</h3>
        ${p.tagline ? `<p class="tagline">${esc(p.tagline)}</p>` : ""}
        <p>${esc(p.summary)}</p>
        <div class="card-meta">${tech(p).slice(0, 3).map((t) => `<span class="chip mono">${esc(t)}</span>`).join("")}</div>
        <div class="card-foot">${statusBadge(p.status)}<span class="mono faint">${p.year ? esc(p.year) : ""}</span></div>
      </div>
      <span class="shine" aria-hidden="true"></span>
    </a>`;
  }
  const row = (p) => `<a class="row c-${esc(p.color)}" href="#/project/${esc(p.id)}">
      <span class="num">№ ${esc(p.number)}</span>${ill(p.icon, p.color)}
      <b>${esc(p.title)}</b><span class="sum">${esc(p.summary)}</span>${statusBadge(p.status)}<span class="yr">${p.year ? esc(p.year) : "—"}</span></a>`;

  function stats() {
    const ps = projects();
    const count = (fn) => ps.filter(fn).length;
    return [
      { n: ps.length, l: prefs.mode === "pro" ? "projects & planned ideas" : "things in the workshop" },
      { n: count((p) => p.categories.some((c) => ["Embedded Systems", "Electronics", "Robotics", "IoT"].includes(c))), l: "involve real hardware" },
      { n: count((p) => p.categories.some((c) => ["Web Applications", "Software Development"].includes(c))), l: "are software & web" },
      { n: count((p) => ["complete", "prototype", "professional"].includes(p.status)), l: prefs.mode === "pro" ? "completed or working prototypes" : "eventually worked" },
      { n: uniq(ps.flatMap((p) => [...p.technologies, ...p.hardware, ...p.languages])).length, l: "tools, parts & languages" }
    ];
  }
  const tally = () => `<div class="tally">${stats().map((s) => `<div class="tally-item"><b>${s.n}</b><span>${esc(s.l)}</span></div>`).join("")}</div>`;

  /* ---------------- HOME ---------------- */
  VIEWS.home = () => prefs.mode === "pro" ? homePro() : homeExplore();

  function homeExplore() {
    const P = DATA.profile, ps = projects();
    const shelfItems = ps.filter((p) => SHELF_STATUSES.includes(p.status));
    const per = innerWidth < 560 ? 3 : innerWidth < 1000 ? 4 : 5;
    const shelves = []; for (let i = 0; i < shelfItems.length; i += per) shelves.push(shelfItems.slice(i, i + per));
    const tinkering = ps.filter((p) => BENCH_STATUSES.includes(p.status));
    return `
    <section class="hero"><div class="wrap hero-grid">
      <div>
        <span class="hero-hello">hi, I'm ${esc(P.short || P.name)} ${I.arrowDown}</span>
        <h1>From ideas to <span class="squiggle">working systems.<svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path d="M3 14 C 60 4, 120 18, 180 9 S 270 6, 297 12" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg></span></h1>
        <p class="lede">${esc(P.intro)}</p>
        <p class="muted">${esc(P.name)} · ${esc(P.title)}</p>
        <div class="hero-actions">
          <a class="btn" href="#/archive">See the things I've built ${I.arrow}</a>
          <button class="btn ghost" type="button" data-resume>${I.download} Résumé</button>
        </div>
        <div class="hero-meta">${(P.interests || []).map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>
      </div>
      <div class="pinboard" id="pinboard">
        ${sproutCard()}
        <div class="sticky lav"><span class="pin"></span>psst, the little things on this desk can be dragged around<small>double-click one to see where it came from</small></div>
        <div class="desk" id="desk" aria-label="Desk objects you can drag"></div>
      </div>
    </div></section>

    <section class="section" style="padding-top:20px"><div class="wrap">${tally()}</div></section>

    <section class="section"><div class="wrap">
      <div class="section-head"><div><span class="eyebrow">the cabinet</span><h2>A Collection of Things That Eventually Worked</h2></div>
      <p>Completed builds and working prototypes. Pick one up to read how it was made.</p></div>
      <div class="cabinet"><span class="cabinet-label">exhibits · ${shelfItems.length}</span>
        ${shelves.map((s) => `<div class="shelf">${s.map(exhibit).join("")}</div>`).join("") || `<div class="empty">The shelves are empty. Add a project in the Studio.</div>`}
      </div>
    </div></section>

    <section class="section"><div class="wrap">
      <div class="section-head"><div><span class="eyebrow">currently tinkering</span><h2>What's on My Workbench?</h2></div>
      <a class="btn ghost small" href="#/workbench">Open the workbench ${I.arrow}</a></div>
      ${tinkering.length ? `<div class="notes-grid">${tinkering.map(noteCard).join("")}</div>` : `<div class="empty">Nothing on the bench right now. Suspicious.</div>`}
    </div></section>

    ${DATA.diaries && DATA.diaries.length ? `<section class="section"><div class="wrap">
      <div class="section-head"><div><span class="eyebrow">notes to future me</span><h2>The Debugging Diaries</h2></div>
      <p>Small, true lessons from things that didn't work the first time.</p></div>
      <div class="diary">${DATA.diaries.filter((d) => !d.project || (byId(d.project) && visible(byId(d.project)))).map((d) => `<p class="diary-entry">${esc(d.text)}${d.project && byId(d.project) ? ` <a href="#/project/${esc(d.project)}">→ ${esc(byId(d.project).title)}</a>` : ""}</p>`).join("")}</div>
    </div></section>` : ""}

    <section class="section"><div class="wrap">
      <div class="section-head"><div><span class="eyebrow">the ingredients</span><h2>Made of Code, Wires &amp; Curiosity</h2></div>
      <a class="btn ghost small" href="#/capabilities">Full capabilities ${I.arrow}</a></div>
      ${capabilityGrid(true)}
    </div></section>

    ${contactBlock()}`;
  }

  function homePro() {
    const P = DATA.profile, ps = projects();
    const featured = ps.filter((p) => p.featured);
    return `
    <section class="pro-hero"><div class="wrap grid2">
      <div>
        <span class="eyebrow">${esc(P.title)}</span>
        <h1>${esc(P.name)}</h1>
        <p class="lede"><b>${esc(P.headline)}</b> ${esc(P.intro)}</p>
        <div class="hero-actions">
          <a class="btn" href="#/archive">Browse projects ${I.arrow}</a>
          <button class="btn ghost" type="button" data-resume>${I.download} Download résumé</button>
          <a class="btn ghost" href="#/summary">${I.print} Portfolio summary</a>
        </div>
      </div>
      <div class="pro-facts">
        <div><span>Location</span>Kuwait</div>
        <div><span>Programme</span>Computer Engineering</div>
        <div><span>Degree</span>BE, American University of Kuwait</div>
        <div><span>Focus</span>Robotics · Frontend · Embedded</div>
        <div><span>Contact</span><a href="mailto:${esc(P.links.email)}">Email</a></div>
      </div>
    </div></section>
    <section class="section" style="padding-top:40px"><div class="wrap">${tally()}</div></section>
    <section class="section" style="padding-top:0"><div class="wrap">
      <div class="section-head"><h2>Featured projects</h2><a class="btn ghost small" href="#/archive">All ${ps.length} projects ${I.arrow}</a></div>
      <div class="grid">${featured.map(card).join("")}</div>
    </div></section>
    <section class="section" style="padding-top:0"><div class="wrap">
      <div class="section-head"><h2>Technical capabilities</h2><a class="btn ghost small" href="#/capabilities">Details ${I.arrow}</a></div>
      ${capabilityGrid(true)}
    </div></section>
    ${contactBlock()}`;
  }

  const exhibit = (p) => `<button class="exhibit c-${esc(p.color)}" type="button" data-open="${esc(p.id)}" aria-label="${esc(p.title)}: ${esc(STATUS[p.status])}">
      <div class="obj">${ill(p.icon, p.color)}</div>
      <span class="tag"><i>№ ${esc(p.number)}</i>${esc(p.title)}</span></button>`;
  const noteCard = (p, i) => `<button class="note-card c-${esc(p.color)}" type="button" data-open="${esc(p.id)}" style="--tilt:${[-2, 1.5, -1, 2.2][i % 4]}deg">
      <span class="tape ${["lav", "sage", ""][i % 3]}" style="top:-12px;left:30%;transform:rotate(${i % 2 ? 4 : -4}deg)"></span>
      ${ill(p.icon, p.color)}<h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p>${statusBadge(p.status)}</button>`;

  function contactBlock() {
    const L = DATA.profile.links || {};
    return `<section class="section"><div class="wrap">
      <div class="cap-card" style="display:flex;flex-wrap:wrap;gap:24px;align-items:center;justify-content:space-between">
        <div><span class="eyebrow">${prefs.mode === "pro" ? "Contact" : "say hello"}</span><h2 style="margin:0">${prefs.mode === "pro" ? "Let's talk." : "Got a problem that needs a prototype?"}</h2></div>
        <div class="links-row">
          ${L.email ? `<a class="btn" href="mailto:${esc(L.email)}">${I.mail} ${esc(L.email)}</a>` : ""}
          ${L.linkedin ? `<a class="btn ghost" href="${esc(L.linkedin)}" target="_blank" rel="noopener">${I.link} LinkedIn</a>` : ph("add LinkedIn")}
          ${L.github ? `<a class="btn ghost" href="${esc(L.github)}" target="_blank" rel="noopener">${I.github} GitHub</a>` : ph("add GitHub")}
          <button class="btn ghost" type="button" data-resume>${I.download} Résumé</button>
        </div>
      </div></div></section>`;
  }

  function sproutCard() {
    return `<div class="sprout-card" id="sprout-card">
      <span class="tape sage"></span>
      <header><span>fig. 04 · smart sprout</span><span id="sprout-readout">idle</span></header>
      <div class="sprout-stage">
        <svg class="sprout-svg" viewBox="0 0 190 240" role="img" aria-labelledby="sprout-title">
          <title id="sprout-title">Animated drawing of the Smart Sprout: a sprout on top of a continuous-rotation servo</title>
          <g id="sprout-rotor">
            <path d="M95 150 V92" stroke="#2b2a33" stroke-width="4" stroke-linecap="round"/>
            <g id="leaf-l"><path d="M95 112 C70 112 52 96 52 76 C78 76 95 90 95 112Z" fill="#a9bfa3" stroke="#2b2a33" stroke-width="3" stroke-linejoin="round"/><path d="M95 112 C82 104 70 92 62 82" stroke="#4f6b4b" stroke-width="1.6" fill="none"/></g>
            <g id="leaf-r"><path d="M95 100 C95 76 112 60 138 60 C138 84 120 100 95 100Z" fill="#c4d6bd" stroke="#2b2a33" stroke-width="3" stroke-linejoin="round"/><path d="M95 100 C108 90 120 78 128 68" stroke="#4f6b4b" stroke-width="1.6" fill="none"/></g>
          </g>
          <ellipse cx="95" cy="152" rx="20" ry="6" fill="#fff" stroke="#2b2a33" stroke-width="3"/>
          <rect x="55" y="156" width="80" height="44" rx="6" fill="#4f6b8a" stroke="#2b2a33" stroke-width="3"/>
          <rect x="44" y="170" width="102" height="10" rx="3" fill="#4f6b8a" stroke="#2b2a33" stroke-width="3"/>
          <text x="95" y="192" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" fill="#e2eaf2">MG90S · 360°</text>
          <circle class="sprout-led" id="sprout-led" cx="128" cy="164" r="4" fill="#5c4a48" stroke="#2b2a33" stroke-width="1.5"/>
          <path d="M135 196 C150 206 150 220 166 226" stroke="#c9a45c" stroke-width="3" fill="none" stroke-linecap="round"/>
          <path class="dim-line" d="M30 60 V200 M26 60 H34 M26 200 H34"/>
          <text class="dim-text" x="22" y="132" transform="rotate(-90 22 132)" text-anchor="middle">~ 60 mm</text>
          <circle cx="160" cy="40" r="18" fill="none" class="dim-line"/>
          <path id="sprout-needle" d="M160 40 L160 24" stroke="#b5544a" stroke-width="2.5" stroke-linecap="round"/>
          <text class="dim-text" x="160" y="72" text-anchor="middle">top view</text>
        </svg>
      </div>
      <div class="pattern-row" role="group" aria-label="Motion pattern">
        ${SPROUT_PATTERNS.map((p, i) => `<button type="button" data-pattern="${p.id}" aria-pressed="false" title="LED blinks ${i + 1}×">${esc(p.label)}</button>`).join("")}
      </div>
      <p class="sprout-caption">the same four patterns my workshop students flash onto their boards ↑</p>
    </div>`;
  }

  /* ---------------- ARCHIVE ---------------- */
  const archiveState = { q: "", cat: "", lang: "", techf: "", method: "", year: "", status: "", sort: "order" };
  VIEWS.archive = (r) => {
    Object.keys(archiveState).forEach((k) => { archiveState[k] = r.q.get(k) || (k === "sort" ? "order" : ""); });
    const ps = projects();
    const opt = (vals, cur, all) => `<option value="">${all}</option>` + vals.map((v) => `<option ${String(v) === cur ? "selected" : ""} value="${esc(v)}">${esc(STATUS[v] || v)}</option>`).join("");
    const cats = CATEGORIES.filter((c) => ps.some((p) => p.categories.includes(c)));
    return `<section class="section" style="padding-top:48px"><div class="wrap">
      <div class="section-head"><div><span class="eyebrow">${prefs.mode === "pro" ? "Project archive" : "the archive"}</span>
      <h1 style="font-size:clamp(2rem,4vw,3rem)">${prefs.mode === "pro" ? "Projects" : "Things I've Built"}</h1></div>
      <p>${prefs.mode === "pro" ? "Searchable archive of software, hardware, AI and QA work. Projects can belong to several categories." : "Everything from oilfield dashboards to a butterfly that flaps on your head. Search it, filter it, poke it."}</p></div>
      <div class="toolbar" role="search">
        <label class="search">${I.search}<span class="sr-only">Search projects</span>
          <input id="q" type="search" placeholder="Search by name, part, language, feature…" value="${esc(archiveState.q)}" autocomplete="off"><kbd>/</kbd></label>
        <div class="cat-chips" role="group" aria-label="Category">
          <button class="chip" type="button" data-cat="" aria-pressed="${!archiveState.cat}">All</button>
          ${cats.map((c) => `<button class="chip" type="button" data-cat="${esc(c)}" aria-pressed="${archiveState.cat === c}">${esc(c)}</button>`).join("")}
        </div>
        <div class="filter-row">
          <select class="select" data-f="lang" aria-label="Programming language">${opt(uniq(ps.flatMap((p) => p.languages)).sort(), archiveState.lang, "Any language")}</select>
          <select class="select" data-f="techf" aria-label="Technology">${opt(uniq(ps.flatMap((p) => [...p.technologies, ...p.hardware])).sort(), archiveState.techf, "Any technology / part")}</select>
          <select class="select" data-f="method" aria-label="Development methodology">${opt(METHODS.filter((m) => ps.some((p) => p.methodology.includes(m))), archiveState.method, "Any methodology")}</select>
          <select class="select" data-f="year" aria-label="Year">${opt(uniq(ps.map((p) => p.year)).sort().reverse(), archiveState.year, "Any year")}</select>
          <select class="select" data-f="status" aria-label="Completion status">${opt(Object.keys(STATUS).filter((s) => ps.some((p) => p.status === s)), archiveState.status, "Any status")}</select>
          <select class="select" data-f="sort" aria-label="Sort">
            ${[["order", "Curated order"], ["year", "Newest first"], ["title", "A → Z"], ["featured", "Featured first"]].map(([v, l]) => `<option value="${v}" ${archiveState.sort === v ? "selected" : ""}>${l}</option>`).join("")}
          </select>
          <div class="view-toggle" role="group" aria-label="Layout">
            <button type="button" data-view="grid" aria-pressed="${prefs.view === "grid"}" aria-label="Grid view">${I.grid}</button>
            <button type="button" data-view="list" aria-pressed="${prefs.view === "list"}" aria-label="Compact list view">${I.list}</button>
          </div>
        </div>
        <span class="result-count" id="result-count" aria-live="polite"></span>
      </div>
      <div id="results"></div>
    </div></section>`;
  };
  function searchText(p) {
    return [p.title, p.tagline, p.summary, p.context, p.number, ...p.categories, ...p.languages, ...p.technologies, ...p.hardware, ...p.features, ...p.methodology, STATUS[p.status]].join(" ").toLowerCase();
  }
  function filterProjects(st) {
    const terms = st.q.toLowerCase().split(/\s+/).filter(Boolean);
    let out = projects().filter((p) =>
      (!st.cat || p.categories.includes(st.cat)) &&
      (!st.lang || p.languages.includes(st.lang)) &&
      (!st.techf || p.technologies.includes(st.techf) || p.hardware.includes(st.techf)) &&
      (!st.method || p.methodology.includes(st.method)) &&
      (!st.year || String(p.year) === st.year) &&
      (!st.status || p.status === st.status) &&
      terms.every((t) => searchText(p).includes(t)));
    if (st.sort === "year") out = out.slice().sort((a, b) => (b.year || 0) - (a.year || 0));
    if (st.sort === "title") out = out.slice().sort((a, b) => a.title.localeCompare(b.title));
    if (st.sort === "featured") out = out.slice().sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    return out;
  }
  AFTER.archive = () => {
    const paint = () => {
      const res = filterProjects(archiveState);
      $("#result-count").textContent = `${res.length} of ${projects().length} projects`;
      $("#results").innerHTML = res.length
        ? (prefs.view === "list" ? `<div class="list">${res.map(row).join("")}</div>` : `<div class="grid">${res.map(card).join("")}</div>`)
        : `<div class="empty">${ill("gear", "butter")}<p><b>No projects match those filters.</b></p><button class="btn ghost small" type="button" id="clear-filters">Clear filters</button></div>`;
      const cf = $("#clear-filters"); if (cf) cf.onclick = () => { history.replaceState(null, "", "#/archive"); render(true); };
      bindTilt($("#results"));
      const qs = new URLSearchParams(); Object.entries(archiveState).forEach(([k, v]) => { if (v && !(k === "sort" && v === "order")) qs.set(k, v); });
      history.replaceState(null, "", "#/archive" + (qs.toString() ? "?" + qs : ""));
    };
    let t; $("#q").addEventListener("input", (e) => { clearTimeout(t); t = setTimeout(() => { archiveState.q = e.target.value; paint(); }, 120); });
    $$("[data-cat]").forEach((b) => b.onclick = () => { archiveState.cat = b.dataset.cat; $$("[data-cat]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); sfx.click(); paint(); });
    $$("select[data-f]").forEach((s) => s.onchange = () => { archiveState[s.dataset.f] = s.value; paint(); });
    $$("[data-view]").forEach((b) => b.onclick = () => { prefs.view = b.dataset.view; savePrefs(); $$("[data-view]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); sfx.click(); paint(); });
    paint();
  };

  /* ---------------- PROJECT CASE STUDY ---------------- */
  VIEWS.project = (r) => {
    const p = byId(r.arg);
    if (!p || !visible(p)) return VIEWS.notFound();
    const list = (a) => `<ul>${a.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
    const sec = [];
    const add = (id, title, body) => { if (body) sec.push({ id, title, body }); };

    const overview = [
      has(p.context) ? `<p>${esc(p.context)}</p>` : "",
      has(p.role) ? `<p><b>My role:</b> ${esc(p.role)}</p>` : ph("add your role & responsibilities")
    ].join("");
    add("overview", "Context", overview.trim() ? overview : "");
    add("problem", "Problem & objectives", (has(p.problem) ? `<p>${esc(p.problem)}</p>` : "") + (has(p.objectives) ? list(p.objectives) : ""));
    if (p.scope && (has(p.scope.implemented) || has(p.scope.proposed))) add("scope", "What's built vs. what's proposed",
      `<div class="scope">
        ${has(p.scope.implemented) ? `<div><h3>${I.spark} Implemented (frontend prototype)</h3>${list(p.scope.implemented)}</div>` : ""}
        ${has(p.scope.proposed) ? `<div class="proposed"><h3>${I.info} Proposed / not yet built</h3>${list(p.scope.proposed)}</div>` : ""}
      </div>`);
    add("architecture", "System architecture", has(p.architecture) ? `<p>${esc(p.architecture)}</p>` : "");
    add("implementation", "Implementation", has(p.implementation) ? `<p>${esc(p.implementation)}</p>` : "");
    add("features", "Key features", has(p.features) ? list(p.features) : "");
    add("hardware", "Hardware", has(p.hardware) ? list(p.hardware) : "");
    add("challenges", "Technical challenges", has(p.challenges) ? list(p.challenges) : "");
    add("debugging", "Debugging & solutions", has(p.debugging) ? list(p.debugging) : "");
    add("testing", "Testing & validation", has(p.testing) ? `<p>${esc(p.testing)}</p>` : "");
    const ai = p.methodology.includes("AI-Assisted Development") || p.methodology.includes("Hybrid Development");
    add("method", "How it was made", (has(p.methodology) || has(p.contributions)) ? `
      ${ai ? `<div class="ai-note">${I.info}<div><b>AI-assisted development.</b> Parts of this project's code were generated with AI assistance. It is not presented as hand-written; my own contributions are listed below.</div></div>` : ""}
      ${has(p.methodology) ? `<p><b>Methodology:</b> ${p.methodology.map((m) => `<span class="chip">${esc(m)}</span>`).join(" ")}</p>` : ""}
      ${has(p.contributions) ? `<p style="margin-bottom:8px"><b>My contributions</b></p>${list(p.contributions)}` : ph("list your individual contributions")}` : "");
    add("lessons", "Lessons learned", has(p.lessons) ? list(p.lessons) : "");
    add("future", "Future improvements", has(p.future) ? list(p.future) : "");
    add("gallery", "Gallery", has(p.media.images) ? `<div class="gallery">${p.media.images.map((im, i) => `<button type="button" data-lightbox="${i}"><img src="${esc(im.src)}" alt="${esc(im.alt || im.caption || p.title)}" loading="lazy"><span>${esc(im.caption || "")}</span></button>`).join("")}</div>` : "");
    add("videos", "Demonstration videos", has(p.media.videos) ? `<div class="video-list">${p.media.videos.map((v) => videoEmbed(v)).join("")}</div>` : "");
    add("demo", "Live demo", p.demo && p.demo.src ? demoBlock(p) : "");
    const links = [
      p.links.github && `<a class="btn ghost" href="${esc(p.links.github)}" target="_blank" rel="noopener">${I.github} Repository</a>`,
      p.links.source && `<a class="btn ghost" href="${esc(p.links.source)}" download>${I.download} Source files</a>`,
      p.links.live && `<a class="btn ghost" href="${esc(p.links.live)}" target="_blank" rel="noopener">${I.link} Live version</a>`
    ].filter(Boolean).join("");
    add("links", "Code & links", links ? `<div class="links-row">${links}</div>` : "");

    const vis = projects(), i = vis.indexOf(p), prev = vis[i - 1], next = vis[i + 1];
    const specs = [
      ["Status", statusBadge(p.status)],
      ["Year", p.year ? esc(p.year) : ph("add year")],
      ["Type", p.team ? (p.team === "team" ? "Team project" : "Individual project") : ph("individual or team?")],
      ["Stack", tech(p).length ? esc(tech(p).join(", ")) : ph("add stack")],
      ["Categories", esc(p.categories.join(", "))]
    ].filter(([, v]) => v);

    return `<article class="c-${esc(p.color)}">
      <div class="wrap">
        <header class="case-hero">
          <div>
            <nav class="crumbs" aria-label="Breadcrumb"><a href="#/archive">${prefs.mode === "pro" ? "Projects" : "Things I've Built"}</a><span>/</span><span>№ ${esc(p.number)}</span></nav>
            ${p.tagline ? `<span class="tagline">${esc(p.tagline)}</span>` : ""}
            <h1 style="font-size:clamp(2.1rem,4.6vw,3.6rem)">${esc(p.title)}</h1>
            <p class="lede">${esc(p.summary)}</p>
            ${p.notes ? `<span class="annotation explore-only">${I.arrowCurl} ${esc(p.notes)}</span>` : ""}
            ${p.visibility !== "public" ? `<p><span class="chip mono">${esc(p.visibility)} · visible only on this device</span></p>` : ""}
          </div>
          <figure class="case-art"><div class="polaroid"><span class="tape"></span><div>${p.media.images[0] ? `<img src="${esc(p.media.images[0].src)}" alt="${esc(p.media.images[0].alt || p.title)}" style="width:100%;height:100%;object-fit:cover">` : ill(p.icon, p.color)}</div><figcaption>№ ${esc(p.number)}</figcaption></div></figure>
        </header>
        <dl class="spec">${specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
        <div class="case-layout">
          <nav class="toc" aria-label="On this page">
            <span class="eyebrow">${prefs.mode === "pro" ? "Case study" : "behind the build"}</span>
            ${sec.map((s) => `<a href="#/project/${esc(p.id)}" data-jump="${s.id}">${esc(s.title)}</a>`).join("")}
            <div class="toc-actions"><button class="btn ghost small" type="button" onclick="window.print()">${I.print} Print case study</button></div>
          </nav>
          <div>${sec.length ? sec.map((s, n) => `<section class="case-section" id="s-${s.id}"><h2><span class="n">${String(n + 1).padStart(2, "0")}</span>${esc(s.title)}</h2>${s.body}</section>`).join("") : `<div class="empty">The full write-up for this one is still being written.</div>`}</div>
        </div>
        <nav class="case-nav" aria-label="More projects">
          ${prev ? `<a href="#/project/${esc(prev.id)}"><span>← previous</span><b>${esc(prev.title)}</b></a>` : "<span></span>"}
          ${next ? `<a href="#/project/${esc(next.id)}"><span>next →</span><b>${esc(next.title)}</b></a>` : ""}
        </nav>
      </div></article>`;
  };
  AFTER.project = (r) => {
    const p = byId(r.arg); if (!p) return;
    $$("[data-jump]").forEach((a) => a.addEventListener("click", (e) => {
      e.preventDefault(); const t = $("#s-" + a.dataset.jump);
      if (t) { t.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" }); t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true }); }
    }));
    $$("[data-lightbox]").forEach((b) => b.onclick = () => openLightbox(p.media.images[+b.dataset.lightbox]));
    bindDemo();
    // highlight current TOC section
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((ents) => ents.forEach((en) => {
        if (en.isIntersecting) $$("[data-jump]").forEach((a) => a.classList.toggle("on", "s-" + a.dataset.jump === en.target.id));
      }), { rootMargin: "-30% 0px -60% 0px" });
      $$(".case-section").forEach((s) => io.observe(s));
      cleanup.push(() => io.disconnect());
    }
  };
  function videoEmbed(v) {
    const src = typeof v === "string" ? v : v.src, cap = typeof v === "string" ? "" : v.caption || "";
    const yt = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{6,})/.exec(src || "");
    if (yt) return `<div class="demo-frame" style="border-radius:16px;overflow:hidden;margin-bottom:14px"><iframe src="https://www.youtube-nocookie.com/embed/${esc(yt[1])}" title="${esc(cap || "Video")}" allow="fullscreen; picture-in-picture" loading="lazy"></iframe></div>`;
    return `<figure style="margin:0 0 14px"><video src="${esc(src)}" controls preload="metadata"></video>${cap ? `<figcaption class="muted">${esc(cap)}</figcaption>` : ""}</figure>`;
  }
  function demoBlock(p) {
    const d = p.demo;
    if (d.type === "video") return videoEmbed(d.src);
    if (d.type === "link") return `<a class="btn" href="${esc(d.src)}" target="_blank" rel="noopener">${I.play} Open demo</a>`;
    // sandboxed iframe: scripts allowed, but no top navigation, popups or forms escaping the frame
    // camera demos need a real origin, or the browser refuses getUserMedia ("Invalid security origin")
    const sandbox = "allow-scripts allow-downloads allow-pointer-lock allow-modals" + (d.sameOrigin || d.camera ? " allow-same-origin" : "");
    return `<div class="demo-card"><div class="demo-frame"><iframe data-demo src="about:blank" data-src="${esc(d.src)}" title="${esc(p.title)} demo" sandbox="${sandbox}" allow="${d.camera ? "camera; microphone;" : ""} fullscreen" loading="lazy"></iframe></div>
      <footer><button class="btn small" type="button" data-launch>${I.play} Launch demo</button><button class="btn ghost small" type="button" data-fullscreen>${I.expand} Full screen</button>
      <a class="btn ghost small" href="${esc(d.src)}" target="_blank" rel="noopener">${I.link} Open in new tab</a>
      ${p.links.source ? `<a class="btn ghost small" href="${esc(p.links.source)}" download>${I.download} Source</a>` : ""}<span class="faint mono">runs in a sandboxed frame</span></footer></div>`;
  }
  function bindDemo() {
    $$(".demo-card").forEach((c) => {
      const f = $("iframe", c); if (!f) return;
      const launch = $("[data-launch]", c), fs = $("[data-fullscreen]", c);
      if (launch) launch.onclick = () => { f.src = f.dataset.src; f.onerror = () => toast("That demo file could not be loaded."); launch.textContent = "Reload"; sfx.pop(); };
      if (fs) fs.onclick = () => { if (f.src === "about:blank") f.src = f.dataset.src; (f.requestFullscreen || f.webkitRequestFullscreen || (() => toast("Full screen isn't available here."))).call(f); };
    });
  }

  /* ---------------- WORKBENCH ---------------- */
  const BENCH_PARTS = [
    { draw: "esp32", label: "ESP32-C3 Super Mini", project: "smart-sprout", color: "sage" },
    { draw: "servo", label: "SG90 servo", project: "butterfly-clip", color: "lavender" },
    { draw: "button", label: "Arcade button", project: "reaction-game", color: "butter" },
    { draw: "rfid", label: "RC522 card", project: "rfid", color: "blue" },
    { draw: "pi", label: "Raspberry Pi", project: "arcade", color: "blue" },
    { draw: "pi-camera", label: "Camera module", project: "digital-camera", color: "sage" },
    { draw: "simon", label: "LEDs + buttons", project: "simon-says", color: "sage" },
    { draw: "capsule", label: "Gacha capsule", project: "gachapon", color: "lavender" },
    { draw: "flag", label: "Stage flag", project: "flag-robot", color: "gold" }
  ];
  const SCATTER = [[3, 14, -6], [17, 10, 4], [31, 18, -3], [46, 12, 7], [7, 44, 3], [22, 48, -5], [38, 46, 2], [52, 42, -4], [14, 74, 5]];
  function benchPos(i) {
    if (innerWidth < 860) return `left:${14 + (i % 3) * 100}px;top:${56 + Math.floor(i / 3) * 112}px`;
    const [x, y, r] = SCATTER[i % SCATTER.length];
    return `left:${x}%;top:${y}%;transform:rotate(${r}deg)`;
  }
  VIEWS.workbench = () => {
    const ps = projects();
    const tinkering = ps.filter((p) => BENCH_STATUSES.includes(p.status));
    const parts = BENCH_PARTS.filter((b) => byId(b.project) && visible(byId(b.project)));
    return `<section class="section" style="padding-top:48px"><div class="wrap">
      <div class="section-head"><div><span class="eyebrow">${prefs.mode === "pro" ? "Experiments & work in progress" : "the bench"}</span>
      <h1 style="font-size:clamp(2rem,4vw,3rem)">${prefs.mode === "pro" ? "Experiments" : "What's on My Workbench?"}</h1></div>
      <p>${prefs.mode === "pro" ? "Ongoing work, experiments and planned projects, plus two small interactive pieces built into this site." : "Real parts from real projects. Drag one under the lamp (or press Enter on it) to see what it ended up inside."}</p></div>

      <div class="bench explore-only" id="bench" aria-label="Virtual workbench">
        <span class="bench-title">workbench · ${parts.length} parts</span>
        ${parts.map((b, i) => `<button class="part" type="button" data-part="${i}" style="${benchPos(i)}" aria-label="${esc(b.label)}, from ${esc(byId(b.project).title)}">${ill(b.draw, b.color)}<span>${esc(b.label)}</span></button>`).join("")}
        <div class="inspect" id="inspect" aria-live="polite"><span class="lamp">🔦 inspection lamp</span><p style="margin-top:10px">Drop a part here to find out which project it belongs to.</p></div>
      </div>

      <div class="section" style="padding-bottom:0">
        <div class="section-head"><div><span class="eyebrow">currently tinkering</span><h2>${prefs.mode === "pro" ? "In progress & planned" : "Currently Tinkering"}</h2></div></div>
        ${tinkering.length ? (prefs.mode === "pro" ? `<div class="grid">${tinkering.map(card).join("")}</div>` : `<div class="notes-grid">${tinkering.map(noteCard).join("")}</div>`) : `<div class="empty">Nothing in progress right now.</div>`}
      </div>

      <div class="section" style="padding-bottom:0">
        <div class="section-head"><div><span class="eyebrow">the little experiments</span><h2>The Little Experiments</h2></div>
        <p>Small toys built into this website, each one a nod to a real build. They're web toys, not recordings of the hardware.</p></div>
        <div class="toy">
          <button class="arcade-btn" id="react-btn" type="button" data-state="idle" aria-describedby="react-help"><span class="sr-only">Reaction button</span></button>
          <div class="toy-readout">
            <span class="eyebrow">reaction tester · inspired by №06</span>
            <span class="big" id="react-out" aria-live="polite">Press to start</span>
            <span id="react-help" class="muted">Press the button, wait for it to turn green, then press again as fast as you can. Space bar works too.</span><br>
            <span class="faint" id="react-best"></span>
            <p style="margin-top:10px"><a href="#/project/reaction-game">The real one uses an arcade button and a microcontroller →</a></p>
          </div>
        </div>
        <div style="margin-top:28px;max-width:420px">${sproutCard()}</div>
      </div>
    </div></section>`;
  };
  AFTER.workbench = () => { initBench(); initReactionToy(); initSprout(); };

  /* ---------------- CAPABILITIES ---------------- */
  function usageCount(name) {
    const n = name.toLowerCase().split(/[ /(]/)[0];
    return projects().filter((p) => [...p.languages, ...p.technologies, ...p.hardware].some((t) => t.toLowerCase().includes(n))).length;
  }
  const CAP_ICON = { "Programming & Web Development": ["wire", "blue"], "Embedded Systems": ["esp32", "sage"], "Artificial Intelligence": ["star", "lavender"], "Engineering & Prototyping": ["gear", "butter"], "Software Quality Assurance": ["clipboard", "gold"] };
  function capabilityGrid(compact) {
    return `${compact ? "" : ""}<div class="legend" style="margin-bottom:18px"><span class="lv lv-applied"><i></i>Applied in projects</span><span class="lv lv-studied"><i></i>Studied</span><span class="lv lv-learning"><i></i>Currently learning</span></div>
    <div class="cap-grid">${(DATA.capabilities || []).map((g) => {
      const ic = CAP_ICON[g.group] || ["gear", "sage"];
      const items = compact ? g.items.slice(0, 6) : g.items;
      return `<div class="cap-card"><h3>${ill(ic[0], ic[1])}${esc(g.group)}</h3><div class="cap-list">${items.map((s) => {
        const c = compact ? 0 : usageCount(s.name);
        return `<span class="skill ${esc(s.level)}" title="${esc(s.level)}">${esc(s.name)}${!compact && s.note ? ` <small>${esc(s.note)}</small>` : ""}${c ? `<span class="count" title="Used in ${c} project(s)">${c}</span>` : ""}</span>`;
      }).join("")}${compact && g.items.length > 6 ? `<span class="skill" style="border-style:dotted">+${g.items.length - 6} more</span>` : ""}</div></div>`;
    }).join("")}</div>`;
  }
  VIEWS.capabilities = () => `<section class="section" style="padding-top:48px"><div class="wrap">
    <div class="section-head"><div><span class="eyebrow">${prefs.mode === "pro" ? "Technical capabilities" : "the ingredients"}</span>
    <h1 style="font-size:clamp(2rem,4vw,3rem)">${prefs.mode === "pro" ? "Capabilities" : "Made of Code, Wires & Curiosity"}</h1></div>
    <p>Grouped by discipline, with no made-up percentage bars. Each skill is marked as applied in a project, studied, or currently being learned. Small numbers count the archive projects that list it.</p></div>
    ${capabilityGrid(false)}</div></section>`;

  /* ---------------- ABOUT ---------------- */
  VIEWS.about = () => {
    const P = DATA.profile, A = P.about || {}, L = P.links || {};
    const block = (t, items) => has(items) ? `<div class="about-block"><h2>${t}</h2><ul>${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : "";
    return `<section class="section" style="padding-top:48px"><div class="wrap about-grid">
      <aside class="id-card">
        <div class="avatar">${P.photo ? `<img src="${esc(P.photo)}" alt="${esc(P.name)}">` : `<svg viewBox="0 0 84 98" style="width:84px;height:98px" aria-hidden="true">${mascotSVG()}</svg>`}</div>
        <h2 style="margin:0">${esc(P.name)}</h2>
        <p class="hand explore-only" style="font-size:1.4rem;color:var(--gold-ink);margin:4px 0 0">${esc(P.roles || "")}</p>
        <dl>
          <dt>Studies</dt><dd>BE Computer Engineering, American University of Kuwait</dd>
          <dt>Based</dt><dd>Kuwait</dd>
          ${has(P.languages) ? `<dt>Speaks</dt><dd>${esc(P.languages.join(" · "))}</dd>` : ""}
          <dt>Email</dt><dd><a href="mailto:${esc(L.email)}">${esc(L.email)}</a></dd>
          ${L.linkedin ? `<dt>LinkedIn</dt><dd><a href="${esc(L.linkedin)}" target="_blank" rel="noopener">Profile</a></dd>` : ""}
          ${L.github ? `<dt>GitHub</dt><dd><a href="${esc(L.github)}" target="_blank" rel="noopener">Profile</a></dd>` : ""}
        </dl>
        <button class="btn" type="button" data-resume>${I.download} Download résumé</button>
      </aside>
      <div>
        <span class="eyebrow">${prefs.mode === "pro" ? "About" : "who's in the workshop"}</span>
        <h1 style="font-size:clamp(2rem,4vw,3rem)">${prefs.mode === "pro" ? "About me" : "Hello, I make things."}</h1>
        ${(P.bio || []).map((b) => `<p style="font-size:1.08rem">${esc(b)}</p>`).join("")}
        <div class="about-block"><h2>Current interests</h2><div class="cap-list">${(P.interests || []).map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div></div>
        ${has(P.education) ? `<div class="about-block"><h2>Education</h2>${P.education.map((e) => `<p style="margin-bottom:12px"><b>${esc(e.degree)}</b><br><span class="muted">${esc(e.school)} · ${esc(e.dates)}${e.note ? " · " + esc(e.note) : ""}</span></p>`).join("")}</div>` : ""}
        ${block("Programmes", A.programmes)}
        ${block("ACM & workshops", A.leadership)}
        ${block("Competitions & awards", A.competitions)}
        ${has(A.experience) ? `<div class="about-block"><h2>Experience</h2>${A.experience.map((e) => `<p style="margin-bottom:12px"><b>${esc(e.role)}</b> <span class="faint mono">${esc(e.dates)}</span><br><span class="muted">${esc(e.org)}${e.note ? ". " + esc(e.note) : ""}</span></p>`).join("")}</div>` : ""}
        ${block("Certificates", A.certificates)}
        ${has(A.hobbies) ? `<div class="about-block"><h2>${prefs.mode === "pro" ? "Interests" : "When I'm not building"}</h2><div class="cap-list">${A.hobbies.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div></div>` : ""}
      </div></div></section>`;
  };

  /* ---------------- PLAYGROUND ---------------- */
  VIEWS.playground = () => {
    const ds = projects().filter((p) => p.demo && p.demo.src);
    return `<section class="section" style="padding-top:48px"><div class="wrap">
      <div class="section-head"><div><span class="eyebrow">${prefs.mode === "pro" ? "Interactive demonstrations" : "press all the buttons"}</span>
      <h1 style="font-size:clamp(2rem,4vw,3rem)">${prefs.mode === "pro" ? "Demos" : "The Playground"}</h1></div>
      <p>Software projects you can launch right here, in sandboxed frames. Only real project files appear: nothing is mocked up.</p></div>
      ${ds.length ? `<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(420px,1fr))">${ds.map((p) => `<div><h3><a href="#/project/${esc(p.id)}">${esc(p.title)}</a></h3>${demoBlock(p)}</div>`).join("")}</div>`
      : `<div class="empty">${ill("gear", "butter")}<p><b>No live demos uploaded yet.</b></p><p class="muted" style="max-width:52ch;margin:0 auto 14px">Demos appear here automatically when a project gets a <code>demo</code> entry pointing at its real files (see README → "Adding a live demo"). In the meantime, the workbench has two small toys built into this site.</p><a class="btn ghost small" href="#/workbench">Go to the workbench ${I.arrow}</a></div>`}
    </div></section>`;
  };
  AFTER.playground = bindDemo;

  /* ---------------- TIMELINE ---------------- */
  VIEWS.timeline = () => {
    const ps = projects(), years = uniq(ps.map((p) => p.year)).sort((a, b) => b - a), undated = ps.filter((p) => !p.year);
    const item = (p) => `<a class="tl-item c-${esc(p.color)}" href="#/project/${esc(p.id)}">${ill(p.icon, p.color)}<div><b>${esc(p.title)}</b><span>${esc(p.summary)}</span></div>${statusBadge(p.status)}</a>`;
    return `<section class="section" style="padding-top:48px"><div class="wrap" style="max-width:860px">
      <div class="section-head"><div><span class="eyebrow">${prefs.mode === "pro" ? "Timeline" : "how we got here"}</span><h1 style="font-size:clamp(2rem,4vw,3rem)">Project timeline</h1></div></div>
      <div class="timeline">
        ${years.map((y) => `<h2 class="tl-year">${esc(y)}</h2><div class="tl-items">${ps.filter((p) => p.year === y).map(item).join("")}</div>`).join("")}
        ${undated.length ? `<h2 class="tl-year">${prefs.mode === "pro" ? "Undated" : "Somewhere along the way"}</h2><div class="tl-items">${undated.map(item).join("")}</div>` : ""}
      </div></div></section>`;
  };

  /* ---------------- SUMMARY (print / download) ---------------- */
  VIEWS.summary = () => {
    const P = DATA.profile, ps = projects();
    return `<section class="section" style="padding-top:48px"><div class="wrap" style="max-width:900px">
      <div class="links-row no-print" style="margin-bottom:24px"><button class="btn" type="button" onclick="window.print()">${I.print} Print / save as PDF</button><button class="btn ghost" type="button" id="dl-md">${I.download} Download as Markdown</button></div>
      <h1 style="font-size:2.4rem;margin-bottom:4px">${esc(P.name)}</h1>
      <p class="muted">${esc(P.title)} · ${esc(P.links.email)}</p>
      <p>${esc(P.intro)}</p>
      <h2 style="margin-top:28px">Capabilities</h2>
      ${(DATA.capabilities || []).map((g) => `<p><b>${esc(g.group)}:</b> ${esc(g.items.map((s) => s.name + (s.level !== "applied" ? ` (${s.level})` : "")).join(", "))}</p>`).join("")}
      <h2 style="margin-top:28px">Projects (${ps.length})</h2>
      ${ps.map((p) => `<div style="padding:12px 0;border-bottom:1px solid var(--line);break-inside:avoid"><b>${esc(p.number)} · ${esc(p.title)}</b> <span class="faint mono">${esc(STATUS[p.status])}${p.year ? " · " + p.year : ""}</span><br><span>${esc(p.summary)}</span>${tech(p).length ? `<br><span class="mono faint">${esc(tech(p).join(" · "))}</span>` : ""}</div>`).join("")}
    </div></section>`;
  };
  AFTER.summary = () => { $("#dl-md").onclick = () => { download("portfolio-summary.md", summaryMarkdown(), "text/markdown"); sfx.ok(); }; };
  function summaryMarkdown() {
    const P = DATA.profile, ps = projects();
    return [`# ${P.name}`, `${P.title}  `, `${P.links.email}`, "", P.intro, "", "## Capabilities",
      ...(DATA.capabilities || []).map((g) => `- **${g.group}:** ${g.items.map((s) => s.name + (s.level !== "applied" ? ` (${s.level})` : "")).join(", ")}`),
      "", `## Projects (${ps.length})`,
      ...ps.map((p) => `### ${p.number}. ${p.title}\n*${STATUS[p.status]}${p.year ? " · " + p.year : ""}*\n\n${p.summary}${tech(p).length ? `\n\nStack: ${tech(p).join(", ")}` : ""}\n`)
    ].join("\n");
  }

  VIEWS.notFound = () => `<section class="section"><div class="wrap"><div class="empty" style="max-width:520px;margin:40px auto">${ill("robot", "lavender")}<h2>404: part not found</h2><p>That page doesn't exist (or it's set to private). It may have rolled under the workbench.</p><a class="btn" href="#/">Back to the workshop</a></div></div></section>`;
  const errorView = (e) => `<section class="section"><div class="wrap"><div class="empty"><h2>Something short-circuited.</h2><p class="mono">${esc(e.message)}</p><a class="btn" href="#/">Back home</a></div></div></section>`;

  /* ======================================================================
     7. WIDGETS
     ====================================================================== */
  const SPROUT_PATTERNS = [
    { id: "twirl", label: "Twirl", speed: (t) => 1 },
    { id: "sway", label: "Sway", speed: (t) => Math.sin(t * 2.2) * .9 },
    { id: "dance", label: "Dance & Rest", speed: (t) => { const c = t % 3.2; return c < 1.1 ? 1.2 : c < 1.6 ? 0 : c < 2.6 ? -1.2 : 0; } },
    { id: "surprise", label: "Surprise Me", speed: null }
  ];
  function initSprout() {
    const card = $("#sprout-card"); if (!card) return;
    const L = $("#leaf-l", card), R = $("#leaf-r", card), needle = $("#sprout-needle", card), led = $("#sprout-led", card), out = $("#sprout-readout", card);
    let theta = 0, pat = null, raf = 0, last = 0, t0 = 0, rnd = 0, rndNext = 0, blinkTimer = 0;
    const draw = () => {
      const c = Math.cos(theta), s = Math.sin(theta);
      // rotation about the vertical axis → leaves foreshorten horizontally and swap sides
      L.setAttribute("transform", `translate(95 0) scale(${c.toFixed(3)} 1) translate(-95 0)`);
      R.setAttribute("transform", `translate(95 0) scale(${c.toFixed(3)} 1) translate(-95 0)`);
      (s > 0 ? L : R).parentNode.appendChild(s > 0 ? L : R);
      needle.setAttribute("transform", `rotate(${(theta * 180 / Math.PI).toFixed(1)} 160 40)`);
    };
    const loop = (ts) => {
      const dt = Math.min(.05, (ts - (last || ts)) / 1000); last = ts;
      const t = (ts - t0) / 1000;
      let v;
      if (pat.id === "surprise") { if (t > rndNext) { rnd = (Math.random() * 2.6 - 1.3) * (Math.random() < .2 ? 0 : 1); rndNext = t + .5 + Math.random() * 1.1; } v = rnd; }
      else v = pat.speed(t);
      theta += v * dt * 4.2;
      out.textContent = `${pat.label.toLowerCase()} · ${v === 0 ? "rest" : (v > 0 ? "cw " : "ccw ") + Math.round(Math.abs(v) * 70) + "%"}`;
      draw(); raf = requestAnimationFrame(loop);
    };
    const blink = (n) => {
      clearTimeout(blinkTimer); let i = 0;
      const step = () => { if (i >= n * 2) { led.setAttribute("fill", "#5c4a48"); return; } led.setAttribute("fill", i % 2 ? "#5c4a48" : "#ff7a6b"); i++; blinkTimer = setTimeout(step, 180); };
      step();
    };
    const start = (id) => {
      cancelAnimationFrame(raf);
      const idx = SPROUT_PATTERNS.findIndex((p) => p.id === id);
      if (pat && pat.id === id) { pat = null; out.textContent = "idle"; $$("[data-pattern]", card).forEach((b) => b.setAttribute("aria-pressed", "false")); return; }
      pat = SPROUT_PATTERNS[idx]; if (!pat) return;
      $$("[data-pattern]", card).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.pattern === id)));
      blink(idx + 1); sfx.whirr(); last = 0; t0 = performance.now(); rndNext = 0;
      if (reducedMotion()) { theta += Math.PI / 3; draw(); out.textContent = `${pat.label.toLowerCase()} · (motion reduced)`; return; }
      raf = requestAnimationFrame(loop);
    };
    $$("[data-pattern]", card).forEach((b) => b.onclick = () => start(b.dataset.pattern));
    card.sproutStart = start;
    draw();
    if (!reducedMotion() && prefs.mode === "explore") setTimeout(() => { if (!pat && document.body.contains(card)) start("sway"); }, 900);
    cleanup.push(() => { cancelAnimationFrame(raf); clearTimeout(blinkTimer); });
  }

  /* Generic pointer + keyboard dragging, used by the desk objects and workbench parts. */
  function makeDraggable(el, { bounds, onMove, onDrop, onTap }) {
    let sx, sy, ox, oy, moved = false, id = null;
    el.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      id = e.pointerId; el.setPointerCapture(id); moved = false;
      sx = e.clientX; sy = e.clientY; ox = el.offsetLeft; oy = el.offsetTop;
    });
    el.addEventListener("pointermove", (e) => {
      if (id !== e.pointerId) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!moved && Math.hypot(dx, dy) < 4) return;
      if (!moved) { moved = true; el.classList.add("dragging"); sfx.click(); }
      const b = bounds.getBoundingClientRect();
      const x = Math.max(-10, Math.min(b.width - el.offsetWidth + 10, ox + dx)), y = Math.max(-10, Math.min(b.height - el.offsetHeight + 10, oy + dy));
      el.style.left = x + "px"; el.style.top = y + "px";
      onMove && onMove(el, e);
    });
    const end = (e) => {
      if (id !== e.pointerId) return; id = null;
      el.classList.remove("dragging");
      if (moved) onDrop && onDrop(el, e); else onTap && onTap(el, e);
    };
    el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
    el.addEventListener("keydown", (e) => {
      const k = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key];
      if (!k) return; e.preventDefault();
      el.style.left = el.offsetLeft + k[0] + "px"; el.style.top = el.offsetTop + k[1] + "px";
      onDrop && onDrop(el, null);
    });
  }

  const DESK = [
    { draw: "gear", color: "butter", x: 0, y: .02, rot: -10, tip: "A spare gear. Everything in this workshop eventually needs one." },
    { draw: "esp32", color: "sage", x: .5, y: .86, rot: 12, project: "smart-sprout", tip: "The ESP32-C3 Super Mini that runs the Smart Sprout." },
    { draw: "button", color: "butter", x: .97, y: .9, rot: 0, project: "reaction-game", tip: "An arcade button, the star of the Reaction Time Game." },
    { draw: "butterfly", color: "lavender", x: .04, y: .4, rot: -14, project: "butterfly-clip", tip: "A wing from the Flapping Butterfly Hair Clip." },
    { draw: "rfid", color: "blue", x: .74, y: .97, rot: 8, project: "rfid", tip: "An RC522 card from the RFID prototype." },
    { draw: "capsule", color: "lavender", x: .36, y: 1, rot: -6, project: "gachapon", tip: "A capsule from the 3D-printed Gachapon Machine." },
    { draw: "star", color: "gold", x: .16, y: .2, rot: 14, tip: "A gold star, for things that worked on the first try (rare)." }
  ];
  function initDesk() {
    const desk = $("#desk"), board = $("#pinboard"); if (!desk) return;
    const saved = store.get("workshop.desk2", {});
    desk.innerHTML = DESK.map((d, i) => `<button class="draggable" type="button" data-i="${i}" style="--rot:${d.rot}deg;transform:rotate(${d.rot}deg)" aria-label="${esc(d.tip)} Drag, or use arrow keys to move.${d.project ? " Double-click to open the project." : ""}">${ill(d.draw, d.color)}</button>`).join("");
    const place = () => $$(".draggable", desk).forEach((el) => {
      const d = DESK[el.dataset.i], s = saved[el.dataset.i], w = board.clientWidth, h = board.clientHeight;
      el.style.left = (s ? s.x : d.x) * (w - 54) + "px"; el.style.top = (s ? s.y : d.y) * (h - 54) + "px";
    });
    place();
    $$(".draggable", desk).forEach((el) => {
      const d = DESK[el.dataset.i];
      makeDraggable(el, {
        bounds: board,
        onDrop: () => { saved[el.dataset.i] = { x: el.offsetLeft / (board.clientWidth - 54), y: el.offsetTop / (board.clientHeight - 54) }; store.set("workshop.desk2", saved); },
        onTap: () => { sfx.pop(); mascot.say(d.tip + (d.project ? " Double-click to open it." : "")); }
      });
      el.addEventListener("dblclick", () => d.project && go("project/" + d.project));
      el.addEventListener("keydown", (e) => { if (e.key === "Enter" && d.project) go("project/" + d.project); });
    });
    const onR = () => place(); addEventListener("resize", onR); cleanup.push(() => removeEventListener("resize", onR));
  }

  function bindTilt(scope) {
    if (prefs.mode !== "explore" || reducedMotion() || !matchMedia("(pointer: fine)").matches) return;
    $$("[data-tilt]", scope).forEach((c) => {
      c.addEventListener("pointermove", (e) => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.transform = `perspective(900px) rotateX(${(.5 - y) * 7}deg) rotateY(${(x - .5) * 9}deg) translateY(-4px)`;
        c.style.setProperty("--mx", x * 100 + "%"); c.style.setProperty("--my", y * 100 + "%");
      });
      c.addEventListener("pointerleave", () => { c.style.transform = ""; });
    });
  }

  function initBench() {
    const bench = $("#bench"); if (!bench || prefs.mode !== "explore") return;
    const zone = $("#inspect"), parts = BENCH_PARTS.filter((b) => byId(b.project) && visible(byId(b.project)));
    const show = (b) => {
      const p = byId(b.project); sfx.ok();
      zone.innerHTML = `<span class="lamp">🔦 under the lamp: ${esc(b.label)}</span><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p><div class="cap-list" style="margin-bottom:14px">${tech(p).slice(0, 4).map((t) => `<span class="chip mono">${esc(t)}</span>`).join("")}</div><a class="btn small" href="#/project/${esc(p.id)}">Read the case study ${I.arrow}</a>`;
      mascot.say(`Good eye. That ${b.label} lives inside ${p.title}.`);
    };
    const over = (el) => { const a = el.getBoundingClientRect(), z = zone.getBoundingClientRect(); return a.left + a.width / 2 > z.left && a.left + a.width / 2 < z.right && a.top + a.height / 2 > z.top && a.top + a.height / 2 < z.bottom; };
    $$(".part", bench).forEach((el) => {
      const b = parts[el.dataset.part];
      makeDraggable(el, {
        bounds: bench,
        onMove: () => zone.classList.toggle("hot", over(el)),
        onDrop: () => { zone.classList.remove("hot"); if (over(el)) show(b); },
        onTap: () => show(b)
      });
      el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(b); } });
    });
  }

  function initReactionToy() {
    const btn = $("#react-btn"); if (!btn) return;
    const out = $("#react-out"), bestEl = $("#react-best");
    let state = "idle", timer = 0, t = 0, best = store.get("workshop.react", null);
    const showBest = () => { bestEl.textContent = best ? `Personal best on this device: ${best} ms` : ""; };
    showBest();
    const press = () => {
      if (state === "idle" || state === "done") {
        state = "wait"; btn.dataset.state = "wait"; out.textContent = "Wait for green…"; sfx.click();
        timer = setTimeout(() => { state = "go"; btn.dataset.state = "go"; out.textContent = "NOW!"; t = performance.now(); sfx.pop(); }, 1200 + Math.random() * 2400);
      } else if (state === "wait") {
        clearTimeout(timer); state = "done"; btn.dataset.state = "idle"; out.textContent = "Too early!"; sfx.err();
      } else if (state === "go") {
        const ms = Math.round(performance.now() - t); state = "done"; btn.dataset.state = "idle";
        out.textContent = ms + " ms"; sfx.ok();
        if (!best || ms < best) { best = ms; store.set("workshop.react", ms); showBest(); if (ms < 400) toast("New personal best ✦"); }
        if (ms < 180) eggs.find("reflex", "Under 180 ms. Are you sure you're not a microcontroller?");
      }
    };
    btn.addEventListener("pointerdown", (e) => { e.preventDefault(); press(); });
    btn.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) press(); } });
    cleanup.push(() => clearTimeout(timer));
  }

  function openLightbox(im) {
    const d = $("#lightbox"); if (!im) return;
    $("img", d).src = im.src; $("img", d).alt = im.alt || im.caption || ""; $("figcaption", d).textContent = im.caption || "";
    if (d.showModal) d.showModal(); else d.setAttribute("open", "");
  }

  async function resume() {
    const url = (DATA.profile.links || {}).resume;
    if (!url) return toast("Résumé link not set yet.");
    try {
      const r = await fetch(url, { method: "HEAD" });
      if (!r.ok) throw new Error();
      const a = Object.assign(document.createElement("a"), { href: url, download: "" }); document.body.appendChild(a); a.click(); a.remove();
      sfx.ok();
    } catch (e) { sfx.err(); toast("The résumé PDF hasn't been uploaded yet. Email works in the meantime!"); }
  }

  AFTER.home = () => { initSprout(); initDesk(); bindTilt($("#view")); };

  /* ======================================================================
     8. TERMINAL — a real command line for the portfolio
     ====================================================================== */
  const term = (() => {
    let el, out, input, open = false;
    const hist = store.get("workshop.termhist", []); let hi = hist.length;
    const print = (html, cls = "") => { const d = document.createElement("div"); if (cls) d.className = cls; d.innerHTML = html; out.appendChild(d); out.scrollTop = out.scrollHeight; };
    const PAGES = { home: "", archive: "archive", projects: "archive", workbench: "workbench", capabilities: "capabilities", skills: "capabilities", about: "about", playground: "playground", demos: "playground", timeline: "timeline", summary: "summary", studio: "studio" };
    const CMDS = {
      help: () => print(`<span class="ok">available commands</span>
  ls [category]        list projects (try: ls embedded)
  open &lt;id|number&gt;     open a case study      e.g. open 04
  search &lt;words&gt;       search everything
  goto &lt;page&gt;          ${Object.keys(PAGES).join(", ")}
  whoami · skills · contact · resume · stats
  mode explore|pro     switch viewing mode
  theme light|dark     sound on|off     motion calm|normal
  sprout &lt;pattern&gt;     twirl, sway, dance, surprise
  eggs                 easter eggs found
  clear · history · exit`),
      ls: (a) => {
        const q = a.join(" ").toLowerCase();
        const ps = projects().filter((p) => !q || p.categories.some((c) => c.toLowerCase().includes(q)) || p.status.includes(q));
        if (!ps.length) return print(`no projects in "${esc(q)}"`, "err");
        print(ps.map((p) => `<span class="dim">${p.number}</span>  ${esc(p.id.padEnd(22))} <span class="dim">${esc(STATUS[p.status])}</span>`).join("\n"));
      },
      open: (a) => { const p = byId(a[0] || ""); if (!p || !visible(p)) return print(`open: no such project "${esc(a[0] || "")}". try ls`, "err"); go("project/" + p.id); print(`opening ${esc(p.title)}…`, "ok"); },
      search: (a) => {
        const res = filterProjects({ q: a.join(" "), cat: "", lang: "", techf: "", method: "", year: "", status: "", sort: "order" });
        print(res.length ? res.map((p) => `${p.number}  ${esc(p.title)}`).join("\n") : "nothing found", res.length ? "" : "err");
      },
      goto: (a) => { const k = (a[0] || "").toLowerCase(); if (!(k in PAGES)) return print(`goto: unknown page. pages: ${Object.keys(PAGES).join(", ")}`, "err"); go(PAGES[k]); print(`→ ${k}`, "ok"); },
      cd: (a) => CMDS.goto(a),
      whoami: () => { const P = DATA.profile; print(`${esc(P.name)}\n${esc(P.roles || "")}\n${esc(P.title)}\n${esc(P.headline)}`); },
      skills: () => print((DATA.capabilities || []).map((g) => `<span class="ok">${esc(g.group)}</span>\n  ${g.items.map((s) => esc(s.name) + (s.level !== "applied" ? `<span class="dim"> (${s.level})</span>` : "")).join(", ")}`).join("\n")),
      contact: () => { const L = DATA.profile.links; print(`email    <a href="mailto:${esc(L.email)}">${esc(L.email)}</a>${L.linkedin ? `\nlinkedin <a href="${esc(L.linkedin)}" target="_blank" rel="noopener">${esc(L.linkedin)}</a>` : ""}${L.github ? `\ngithub   <a href="${esc(L.github)}" target="_blank" rel="noopener">${esc(L.github)}</a>` : ""}`); },
      resume: () => { resume(); print("fetching résumé…", "dim"); },
      stats: () => print(stats().map((s) => `${String(s.n).padStart(3)}  ${esc(s.l)}`).join("\n")),
      mode: (a) => { const m = a[0] === "pro" || a[0] === "professional" ? "pro" : a[0] === "explore" ? "explore" : null; if (!m) return print("usage: mode explore|pro", "err"); applyMode(m, true); print(`mode → ${m}`, "ok"); },
      theme: (a) => { if (!["light", "dark"].includes(a[0])) return print("usage: theme light|dark", "err"); applyTheme(a[0]); print(`theme → ${a[0]}`, "ok"); },
      sound: (a) => { if (!["on", "off"].includes(a[0])) return print("usage: sound on|off", "err"); applySound(a[0] === "on"); sfx.ok(); print(`sound → ${a[0]}`, "ok"); },
      motion: (a) => { if (!["calm", "normal"].includes(a[0])) return print("usage: motion calm|normal", "err"); applyCalm(a[0] === "calm"); print(`motion → ${a[0]}`, "ok"); },
      mascot: (a) => { prefs.mascot = a[0] !== "off"; savePrefs(); mascot.sync(); print(`mascot → ${prefs.mascot ? "on" : "off"}`, "ok"); },
      sprout: (a) => {
        const id = { dance: "dance", "dance&rest": "dance" }[a[0]] || a[0];
        if (!SPROUT_PATTERNS.some((p) => p.id === id)) return print("usage: sprout twirl|sway|dance|surprise", "err");
        const run = () => { const c = $("#sprout-card"); if (c && c.sproutStart) { c.sproutStart(id); c.scrollIntoView({ behavior: "smooth", block: "center" }); } };
        if (!$("#sprout-card")) { if (prefs.mode !== "explore") applyMode("explore"); go(""); setTimeout(run, 120); } else run();
        print(`sprout → ${id} (LED blinks ${SPROUT_PATTERNS.findIndex((p) => p.id === id) + 1}×)`, "ok");
      },
      eggs: () => print(`easter eggs found: ${eggs.count()}/${eggs.total}\n${eggs.list().map((e) => "  ✦ " + esc(e)).join("\n") || "  none yet. keep poking around."}`),
      history: () => print(hist.slice(-20).map((h, i) => `${String(i + 1).padStart(3)}  ${esc(h)}`).join("\n") || "empty"),
      clear: () => { out.innerHTML = ""; },
      date: () => print(new Date().toString()),
      echo: (a) => print(esc(a.join(" "))),
      exit: () => toggle(false),
      pwd: () => print(`/home/${DATA.profile.handle}/workshop`),
      "ls-a": () => print(".  ..  .secret  projects/  workbench/  coffee.txt"),
      cat: (a) => {
        if (a[0] === ".secret") { eggs.find("secret", "You read the secret file."); return print("the sprout listens. type <span class=\"ok\">s p r o u t</span> anywhere on the page (outside a text box)."); }
        if (a[0] === "coffee.txt") return print("ERROR 418: I'm a teapot.", "err");
        print(`cat: ${esc(a[0] || "")}: no such file`, "err");
      },
      sudo: (a) => { eggs.find("sudo", "You tried sudo."); print(a.join(" ").includes("sandwich") ? "okay. 🥪" : `${esc(DATA.profile.handle)} is not in the sudoers file. This incident will be reported to the mascot.`, "err"); },
      rm: () => print("nice try. the workshop is held together with hot glue and optimism.", "err"),
      vim: () => print("you are now trapped in vim forever. (just kidding: type exit)", "dim"),
      hello: () => print("hi! 👋  type help to see what I can do.", "ok"),
      hi: () => CMDS.hello()
    };
    function run(line) {
      const raw = line.trim(); if (!raw) return;
      print(`<span class="cmd">${DATA.profile.handle}@workshop:~$</span> ${esc(raw)}`);
      hist.push(raw); if (hist.length > 50) hist.shift(); store.set("workshop.termhist", hist); hi = hist.length;
      let [c, ...a] = raw.split(/\s+/); c = c.toLowerCase();
      if (c === "ls" && a[0] === "-a") { c = "ls-a"; a = []; }
      if (c === "sudo") return CMDS.sudo(a);
      const fn = CMDS[c];
      if (!fn) { sfx.err(); return print(`command not found: ${esc(c)}. try help`, "err"); }
      sfx.click(); try { fn(a); } catch (e) { print("error: " + esc(e.message), "err"); }
    }
    function complete() {
      const v = input.value, parts = v.split(/\s+/);
      const pool = parts.length > 1 ? (["open"].includes(parts[0]) ? projects().map((p) => p.id) : parts[0] === "goto" ? Object.keys(PAGES) : parts[0] === "sprout" ? SPROUT_PATTERNS.map((p) => p.id) : []) : Object.keys(CMDS).filter((k) => !k.includes("-"));
      const last = parts[parts.length - 1], m = pool.filter((x) => x.startsWith(last));
      if (m.length === 1) { parts[parts.length - 1] = m[0]; input.value = parts.join(" ") + " "; }
      else if (m.length > 1) print(m.join("  "), "dim");
    }
    function build() {
      el = document.createElement("section"); el.className = "terminal"; el.setAttribute("aria-label", "Terminal");
      el.innerHTML = `<div class="term-bar"><i></i><i></i><i></i><span>${DATA.profile.handle}@workshop: ~</span><button type="button" aria-label="Close terminal">✕</button></div>
        <div class="term-out" role="log" aria-live="polite"></div>
        <form class="term-in"><label for="term-input">~$</label><input id="term-input" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Terminal command"></form>`;
      $("#terminal-root").appendChild(el);
      out = $(".term-out", el); input = $("input", el);
      $(".term-bar button", el).onclick = () => toggle(false);
      $("form", el).onsubmit = (e) => { e.preventDefault(); run(input.value); input.value = ""; };
      input.addEventListener("keydown", (e) => {
        if (e.key === "ArrowUp") { e.preventDefault(); hi = Math.max(0, hi - 1); input.value = hist[hi] || ""; }
        else if (e.key === "ArrowDown") { e.preventDefault(); hi = Math.min(hist.length, hi + 1); input.value = hist[hi] || ""; }
        else if (e.key === "Tab") { e.preventDefault(); complete(); }
        else if (e.key === "Escape") toggle(false);
        else if (e.key === "l" && e.ctrlKey) { e.preventDefault(); out.innerHTML = ""; }
      });
      print(`<span class="ok">${esc(DATA.profile.short)}'s Workshop shell v1.0</span> <span class="dim">· type <b>help</b> to begin · Tab completes · Esc closes</span>`);
    }
    function toggle(force) {
      open = force == null ? !open : force;
      if (open && !el) build();
      if (el) el.hidden = !open;
      $("#btn-terminal").setAttribute("aria-pressed", String(open));
      if (open) { input.focus(); sfx.pop(); } else $("#btn-terminal").focus();
    }
    return { toggle, run, isOpen: () => open };
  })();

  /* ======================================================================
     9. MASCOT ("Sprocket") & EASTER EGGS
     ====================================================================== */
  function mascotSVG() {
    return `<g class="leaf"><path d="M42 22 V12" stroke="#2b2a33" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M42 15c-7 0-11-4-11-10 6 0 11 4 11 10z" fill="#a9bfa3" stroke="#2b2a33" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M42 13c0-6 4-10 10-10 0 6-4 10-10 10z" fill="#c4d6bd" stroke="#2b2a33" stroke-width="2.2" stroke-linejoin="round"/></g>
      <rect x="12" y="22" width="60" height="46" rx="17" fill="#fffdf8" stroke="#2b2a33" stroke-width="2.5"/>
      <rect x="20" y="30" width="44" height="28" rx="10" fill="#2b2a33"/>
      <g class="pupils"><circle cx="33" cy="44" r="4.6" fill="#a9d3a2"/><circle cx="51" cy="44" r="4.6" fill="#a9d3a2"/></g>
      <rect class="lid" x="27" y="38" width="12" height="12" fill="#2b2a33"/><rect class="lid" x="45" y="38" width="12" height="12" fill="#2b2a33"/>
      <ellipse cx="22" cy="58" rx="4" ry="2.4" fill="#c9bde3"/><ellipse cx="62" cy="58" rx="4" ry="2.4" fill="#c9bde3"/>
      <rect x="6" y="38" width="6" height="14" rx="3" fill="#f3df98" stroke="#2b2a33" stroke-width="2"/><rect x="72" y="38" width="6" height="14" rx="3" fill="#f3df98" stroke="#2b2a33" stroke-width="2"/>
      <rect x="28" y="68" width="28" height="16" rx="5" fill="#a9bfa3" stroke="#2b2a33" stroke-width="2.5"/>
      <circle cx="42" cy="76" r="2.5" fill="#ff7a6b"/>
      <circle cx="32" cy="90" r="6" fill="#fffdf8" stroke="#2b2a33" stroke-width="2.5"/><circle cx="52" cy="90" r="6" fill="#fffdf8" stroke="#2b2a33" stroke-width="2.5"/>`;
  }
  const mascot = (() => {
    const host = $("#mascot"); let clicks = 0, clickT = 0, bubbleT = 0, greeted = sessionStorage.getItem("workshop.greeted");
    const TIPS = {
      home: ["I'm Sprocket, the workshop assistant. The sprout card on the right is a real pattern player: try Dance & Rest.", "Psst: press ` (backtick) to open the terminal."],
      archive: ["Press / to jump into search. Filters stack, and the URL remembers them, so you can share a filtered view."],
      project: ["Every case study has a print button. Professional mode makes it even tidier."],
      workbench: ["Drag a part under the lamp. They're all from real builds."],
      capabilities: ["No fake percentage bars here. Applied, studied or learning: that's the honest version."],
      about: ["That's my human. I'm the one with the leaves."],
      playground: ["Demos only show up when the real files exist. No smoke and mirrors."],
      studio: ["This is the control room. Edits stay in this browser until you export them."]
    };
    const FACTS = ["Fun fact: the Gachapon machine was modelled in CAD, then 3D printed and assembled.", "The VEX robot won Best Design at the Kuwait National Robotics Competition.", "The Smart Sprout's LED blinks 1 to 4 times so students know which pattern is loaded.", "Well-Known's demo is exactly 15 clicks long.", "Try typing `ls -a` in the terminal."];
    function render() {
      host.innerHTML = `<button class="mascot-btn" type="button" aria-label="Sprocket the workshop mascot. Click for a tip."><svg viewBox="0 0 84 98" aria-hidden="true">${mascotSVG()}</svg></button><div class="bubble" hidden><span></span><button type="button" aria-label="Dismiss">✕</button></div>`;
      const btn = $(".mascot-btn", host);
      btn.onclick = () => {
        const now = Date.now(); clicks = now - clickT < 700 ? clicks + 1 : 1; clickT = now;
        if (clicks >= 5) { clicks = 0; btn.classList.remove("spin"); void btn.offsetWidth; btn.classList.add("spin"); eggs.find("mascot", "You made Sprocket dizzy."); say("Wheee… okay okay, I'm awake. That's an easter egg, by the way."); return; }
        const r = parseRoute().name, pool = [...(TIPS[r] || []), ...FACTS];
        say(pool[Math.floor(Math.random() * pool.length)]); sfx.pop();
      };
      $(".bubble button", host).onclick = () => { $(".bubble", host).hidden = true; };
    }
    function say(text, ms = 6500) {
      if (prefs.mode !== "explore" || !prefs.mascot) return;
      const b = $(".bubble", host); if (!b) return;
      $("span", b).textContent = text; b.hidden = false; b.style.animation = "none"; void b.offsetWidth; b.style.animation = "";
      clearTimeout(bubbleT); bubbleT = setTimeout(() => { b.hidden = true; }, ms);
    }
    function sync() {
      const on = prefs.mode === "explore" && prefs.mascot;
      host.hidden = !on;
      if (on && !host.firstChild) render();
    }
    // eyes follow the pointer
    addEventListener("pointermove", (e) => {
      if (host.hidden || reducedMotion()) return;
      const p = $(".pupils", host); if (!p) return;
      const r = host.getBoundingClientRect(), dx = e.clientX - (r.left + 42), dy = e.clientY - (r.top + 44), d = Math.hypot(dx, dy) || 1;
      p.setAttribute("transform", `translate(${(dx / d * 3).toFixed(1)} ${(dy / d * 2.4).toFixed(1)})`);
    }, { passive: true });
    function onRoute(name) {
      if (!greeted && name === "home" && prefs.mode === "explore") {
        greeted = "1"; sessionStorage.setItem("workshop.greeted", "1");
        setTimeout(() => say(`Hi! I'm Sprocket. Welcome to ${DATA.profile.short}'s workshop. Click me any time for tips.`), 1400);
      }
    }
    return { say, sync, onRoute };
  })();

  const eggs = (() => {
    const ALL = { konami: "Konami code → solder sparks", mascot: "Made Sprocket dizzy", secret: "Read the .secret file", sudo: "Tried sudo", sprout: "Spoke to the sprout", led: "Morse from the footer LED", reflex: "Microcontroller-grade reflexes" };
    const found = store.get("workshop.eggs", []);
    return {
      total: Object.keys(ALL).length,
      count: () => found.length,
      list: () => found.map((k) => ALL[k]),
      find(k, msg) {
        if (found.includes(k)) return;
        found.push(k); store.set("workshop.eggs", found); sfx.egg();
        toast(`✦ Easter egg found (${found.length}/${Object.keys(ALL).length}): ${msg}`, 3600);
      }
    };
  })();

  function sparks(x, y, n = 26) {
    if (reducedMotion()) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span"); s.className = "spark"; document.body.appendChild(s);
      const a = Math.random() * Math.PI * 2, v = 80 + Math.random() * 180;
      s.animate([{ transform: `translate(${x}px, ${y}px) scale(1)`, opacity: 1 }, { transform: `translate(${x + Math.cos(a) * v}px, ${y + Math.sin(a) * v + 120}px) scale(.2)`, opacity: 0 }], { duration: 700 + Math.random() * 500, easing: "cubic-bezier(.2,.7,.3,1)" }).onfinish = () => s.remove();
    }
  }

  function initEasterEggs() {
    const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
    let k = 0, typed = "";
    addEventListener("keydown", (e) => {
      const inField = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable;
      // konami
      k = e.key === KONAMI[k] ? k + 1 : (e.key === KONAMI[0] ? 1 : 0);
      if (k === KONAMI.length) { k = 0; sparks(innerWidth / 2, innerHeight / 2, 60); eggs.find("konami", "Solder mode! Iron on first, then solder."); mascot.say("SOLDER MODE ⚡ Iron on first, then solder. Solder off first, then iron."); }
      if (inField) return;
      // global shortcuts
      if (e.key === "`") { e.preventDefault(); term.toggle(); return; }
      if (e.key === "/" && !e.ctrlKey && !e.metaKey) { e.preventDefault(); if (parseRoute().name !== "archive") { go("archive"); setTimeout(() => $("#q") && $("#q").focus(), 60); } else $("#q").focus(); return; }
      // typed word "sprout"
      if (e.key.length === 1) { typed = (typed + e.key.toLowerCase()).slice(-6); if (typed === "sprout") { eggs.find("sprout", "The sprout heard you."); TERM_SPROUT(); } }
    });
    function TERM_SPROUT() {
      const c = $("#sprout-card");
      if (c && c.sproutStart) { c.sproutStart("surprise"); sparks(c.getBoundingClientRect().left + c.offsetWidth / 2, c.getBoundingClientRect().top + 120, 20); }
      mascot.say("🌱 The sprout heard its name and is doing a little dance.");
    }
    // footer LED: three clicks → blinks H I in morse
    let ledClicks = 0, ledT = 0;
    $("#foot-led").onclick = () => {
      const now = Date.now(); ledClicks = now - ledT < 600 ? ledClicks + 1 : 1; ledT = now; sfx.click();
      if (ledClicks < 3) return;
      ledClicks = 0;
      const led = $("#foot-led"), seq = "....|..".split(""), U = 160; let t = 0;
      seq.forEach((ch) => { if (ch === "|") { t += U * 3; return; } setTimeout(() => led.classList.add("on"), t); t += U; setTimeout(() => led.classList.remove("on"), t); t += U; });
      setTimeout(() => { $("#foot-line").textContent = "… · ·· → H I. Hello to you too."; eggs.find("led", "The LED said hi in morse."); }, t);
    };
  }

  /* ======================================================================
     10. STUDIO — add / edit / delete / reorder / import / export
     ====================================================================== */
  let studioSel = null, studioDraft = null;
  VIEWS.studio = () => {
    const ps = DATA.projects;
    if (!studioSel || !byId(studioSel)) studioSel = ps[0] && ps[0].id;
    const reviewItems = ps.flatMap((p) => p.review.map((f) => `${p.number} ${p.title}: confirm ${f}`));
    const missing = ps.flatMap((p) => [
      !p.media.images.length && `${p.number} ${p.title}: add photos or screenshots`,
      !p.year && `${p.number} ${p.title}: add year`
    ].filter(Boolean));
    return `<section class="section" style="padding-top:40px"><div class="wrap">
      <div class="section-head"><div><span class="eyebrow">project manager</span><h1 style="font-size:clamp(2rem,4vw,3rem)">The Studio</h1></div>
        <div class="links-row">
          <button class="btn small" type="button" id="st-add">${I.plus} New project</button>
          <button class="btn ghost small" type="button" id="st-export">${I.download} Export JSON</button>
          <label class="btn ghost small" style="cursor:pointer">${I.upload} Import JSON<input type="file" accept="application/json,.json" id="st-import" hidden></label>
          <button class="btn ghost small" type="button" id="st-js">${I.download} Download projects.js</button>
        </div></div>
      <div class="studio-banner">${I.info}<div><b>How this works.</b> Edits are saved in <i>this browser only</i> (localStorage) so you can preview them across the site. To publish, click <b>Download projects.js</b> and replace the file in your repository.
        Visibility (public / internal / private) is <b>organisational only</b>: there's no backend, so it is not access control. Anything in projects.js is readable by every visitor, so keep confidential details out of it.
        ${hasLocalEdits() ? `<br><b>You have unpublished local edits.</b> <button class="btn ghost small" type="button" id="st-reset" style="margin-top:8px">Discard local edits</button>` : ""}</div></div>
      <div class="links-row" style="margin-bottom:20px">
        <label class="chip"><input type="checkbox" id="st-hidden" ${prefs.showHidden ? "checked" : ""}> Show internal &amp; private projects on this device</label>
        <label class="chip"><input type="checkbox" id="st-ph" ${prefs.placeholders ? "checked" : ""}> Show missing-info placeholders on the site</label>
      </div>
      <div class="studio-grid">
        <div>
          <p class="faint mono" style="margin:0 0 8px">drag to reorder · ${ps.length} projects</p>
          <div class="studio-list" id="st-list" role="listbox" aria-label="Projects">
            ${ps.map((p) => `<div class="s-item c-${esc(p.color)}" role="option" draggable="true" tabindex="0" data-id="${esc(p.id)}" aria-current="${p.id === studioSel}" aria-selected="${p.id === studioSel}">
              <span class="grip" aria-hidden="true">⋮⋮</span>${ill(p.icon, p.color)}
              <div><b>${esc(p.title)}</b><small>${esc(p.number)} · ${esc(p.visibility)}${p.featured ? " · ★" : ""}</small></div>
              ${p.review.length ? `<span class="review-dot" title="${p.review.length} field(s) need confirming"></span>` : "<span></span>"}</div>`).join("")}
          </div>
          <details style="margin-top:20px"><summary><b>Missing info checklist</b> (${reviewItems.length + missing.length})</summary>
            <ul class="checklist" style="margin-top:10px">${[...reviewItems, ...missing].map((x) => `<li>${esc(x)}</li>`).join("")}</ul></details>
        </div>
        <div id="st-form-host"></div>
      </div></div></section>`;
  };
  AFTER.studio = () => {
    const save = (msg) => {
      const r = store.set(LOCAL_KEY, { projects: DATA.projects, savedAt: new Date().toISOString() });
      if (r !== true) { sfx.err(); toast("Couldn't save: browser storage is full. Remove some uploaded images, or use image URLs instead."); return false; }
      if (msg) { sfx.ok(); toast(msg); } return true;
    };
    const rerender = () => render(true);
    $("#st-hidden").onchange = (e) => { prefs.showHidden = e.target.checked; savePrefs(); };
    $("#st-ph").onchange = (e) => { prefs.placeholders = e.target.checked; savePrefs(); };
    $("#st-add").onclick = () => {
      const n = String(Math.max(0, ...DATA.projects.map((p) => +p.number || 0)) + 1).padStart(2, "0");
      let id = "new-project", i = 2; while (byId(id)) id = "new-project-" + i++;
      DATA.projects.push(normalise({ id, number: n, title: "New project", tagline: "", summary: "", status: "wip", year: null, featured: false, visibility: "private", icon: "gear", color: "butter", review: [] }));
      studioSel = id; save("Draft created (private until you change it)."); rerender();
    };
    $("#st-export").onclick = () => { download("portfolio-projects.json", JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), projects: DATA.projects }, null, 2)); sfx.ok(); };
    $("#st-js").onclick = () => {
      const full = Object.assign({}, BASE, { projects: DATA.projects });
      download("projects.js", `/* projects.js — exported from the Studio on ${new Date().toISOString().slice(0, 10)}. See README.md. */\nwindow.PORTFOLIO = ${JSON.stringify(full, null, 2)};\n`, "text/javascript");
      toast("Replace projects.js in your repo with this file to publish."); sfx.ok();
    };
    $("#st-import").onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try {
        const j = JSON.parse(await f.text()), list = Array.isArray(j) ? j : j.projects;
        if (!Array.isArray(list) || !list.every((p) => p && p.id && p.title)) throw new Error("Expected { projects: [...] } where each project has an id and a title.");
        DATA.projects = list.map(normalise); studioSel = null; save(`Imported ${list.length} projects.`); rerender();
      } catch (err) { sfx.err(); toast("Import failed: " + err.message, 5000); }
    };
    const rs = $("#st-reset"); if (rs) rs.onclick = () => { store.del(LOCAL_KEY); DATA = loadData(); studioSel = null; toast("Local edits discarded. Showing projects.js again."); rerender(); };

    // select + reorder (drag and keyboard)
    let dragId = null;
    $$(".s-item").forEach((it) => {
      it.onclick = () => { studioSel = it.dataset.id; rerender(); };
      it.onkeydown = (e) => {
        if (e.key === "Enter") { studioSel = it.dataset.id; rerender(); }
        if (e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
          e.preventDefault(); const i = DATA.projects.findIndex((p) => p.id === it.dataset.id), j = i + (e.key === "ArrowUp" ? -1 : 1);
          if (j < 0 || j >= DATA.projects.length) return;
          const [m] = DATA.projects.splice(i, 1); DATA.projects.splice(j, 0, m); save(); rerender();
          setTimeout(() => { const el = $(`.s-item[data-id="${CSS.escape(m.id)}"]`); el && el.focus(); }, 30);
        }
      };
      it.addEventListener("dragstart", () => { dragId = it.dataset.id; });
      it.addEventListener("dragover", (e) => { e.preventDefault(); it.classList.add("drag-over"); });
      it.addEventListener("dragleave", () => it.classList.remove("drag-over"));
      it.addEventListener("drop", (e) => {
        e.preventDefault(); it.classList.remove("drag-over"); if (!dragId || dragId === it.dataset.id) return;
        const from = DATA.projects.findIndex((p) => p.id === dragId); const [m] = DATA.projects.splice(from, 1);
        DATA.projects.splice(DATA.projects.findIndex((p) => p.id === it.dataset.id), 0, m); save("Order updated."); rerender();
      });
    });
    renderForm(save, rerender);
  };

  function renderForm(save, rerender) {
    const p = byId(studioSel), host = $("#st-form-host");
    if (!p) { host.innerHTML = `<div class="empty">No projects yet. Click <b>New project</b>.</div>`; return; }
    const rv = (f) => p.review.includes(f) ? "needs-review" : "";
    const lines = (a) => esc((a || []).join("\n"));
    const field = (key, label, val, { type = "text", hint = "", area = false, rows = 3 } = {}) => `<div class="field ${rv(key)}"><label for="f-${key}">${label}${hint ? `<span class="hint">${hint}</span>` : ""}</label>${area ? `<textarea id="f-${key}" name="${key}" rows="${rows}">${val}</textarea>` : `<input id="f-${key}" name="${key}" type="${type}" value="${val}">`}</div>`;
    const sel = (key, label, opts, cur) => `<div class="field ${rv(key)}"><label for="f-${key}">${label}</label><select id="f-${key}" name="${key}">${opts.map(([v, l]) => `<option value="${esc(v)}" ${String(cur) === String(v) ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></div>`;
    const checks = (key, label, all, cur) => `<fieldset class="${rv(key)}"><legend>${label}</legend><div class="cap-list">${uniq([...all, ...cur]).map((c) => `<label class="chip"><input type="checkbox" name="${key}" value="${esc(c)}" ${cur.includes(c) ? "checked" : ""}> ${esc(c)}</label>`).join("")}</div></fieldset>`;
    host.innerHTML = `<form class="form" id="st-form" novalidate>
      ${p.review.length ? `<div class="studio-banner" style="margin:0">${I.info}<div>Highlighted fields need confirming: <b>${esc(p.review.join(", "))}</b>. Clear the "Fields to confirm" box below once checked.</div></div>` : ""}
      <div class="three">${field("title", "Title", esc(p.title))}${field("id", "URL id", esc(p.id), { hint: "letters, numbers, dashes" })}${field("number", "Number", esc(p.number))}</div>
      ${field("tagline", "Playful tagline", esc(p.tagline || ""), { hint: "explore mode only" })}
      ${field("summary", "Summary", esc(p.summary || ""), { area: true })}
      <div class="three">
        ${sel("status", "Status", Object.entries(STATUS), p.status)}
        ${field("year", "Year", esc(p.year || ""), { type: "number" })}
        ${sel("visibility", "Visibility", [["public", "Public"], ["internal", "Internal"], ["private", "Private"]], p.visibility)}
      </div>
      <div class="three">
        ${sel("team", "Individual / team", [["", "Not set"], ["individual", "Individual"], ["team", "Team"]], p.team || "")}
        ${sel("icon", "Drawing", Object.keys(DRAW).map((k) => [k, k]), p.icon)}
        ${sel("color", "Accent colour", COLORS.map((c) => [c, c]), p.color)}
      </div>
      <label class="chip" style="justify-self:start"><input type="checkbox" name="featured" ${p.featured ? "checked" : ""}> Featured project</label>
      ${checks("categories", "Categories", CATEGORIES, p.categories)}
      ${checks("methodology", "Development methodology", METHODS, p.methodology)}
      ${checks("contributions", "My contributions", CONTRIBS, p.contributions)}
      <fieldset><legend>Stack</legend><div class="three">
        ${field("languages", "Languages", lines(p.languages), { area: true, hint: "one per line" })}
        ${field("technologies", "Technologies", lines(p.technologies), { area: true, hint: "one per line" })}
        ${field("hardware", "Hardware", lines(p.hardware), { area: true, hint: "one per line" })}
      </div></fieldset>
      <fieldset><legend>Case study (empty sections are hidden)</legend>
        <div class="two">${field("context", "Context", esc(p.context || ""), { area: true })}${field("role", "My role & responsibilities", esc(p.role || ""), { area: true })}</div>
        ${field("problem", "Problem statement", esc(p.problem || ""), { area: true })}
        ${field("objectives", "Objectives", lines(p.objectives), { area: true, hint: "one per line" })}
        <div class="two">${field("scope_implemented", "Implemented", lines(p.scope && p.scope.implemented), { area: true, hint: "one per line" })}${field("scope_proposed", "Proposed / not built", lines(p.scope && p.scope.proposed), { area: true, hint: "one per line" })}</div>
        ${field("architecture", "System architecture", esc(p.architecture || ""), { area: true })}
        ${field("implementation", "Implementation details", esc(p.implementation || ""), { area: true })}
        ${field("features", "Key features", lines(p.features), { area: true, hint: "one per line", rows: 4 })}
        <div class="two">${field("challenges", "Technical challenges", lines(p.challenges), { area: true, hint: "one per line" })}${field("debugging", "Debugging & solutions", lines(p.debugging), { area: true, hint: "one per line" })}</div>
        ${field("testing", "Testing & validation", esc(p.testing || ""), { area: true })}
        <div class="two">${field("lessons", "Lessons learned", lines(p.lessons), { area: true, hint: "one per line" })}${field("future", "Future improvements", lines(p.future), { area: true, hint: "one per line" })}</div>
        ${field("notes", "Handwritten margin note", esc(p.notes || ""), { hint: "explore mode only" })}
      </fieldset>
      <fieldset><legend>Media & links</legend>
        <div class="thumbs" id="thumbs">${p.media.images.map((im, i) => `<figure><img src="${esc(im.src)}" alt=""><button type="button" data-rm="${i}" aria-label="Remove image">✕</button></figure>`).join("")}</div>
        <div class="two">
          <div class="field"><label for="f-upload">Upload photos <span class="hint">resized & stored in this browser</span></label><input id="f-upload" type="file" accept="image/*" multiple></div>
          <div class="field"><label for="f-imgurl">…or add an image path / URL <span class="hint">e.g. assets/sprout-1.jpg</span></label><input id="f-imgurl" placeholder="assets/your-photo.jpg"></div>
        </div>
        ${field("videos", "Video files / YouTube links", lines(p.media.videos.map((v) => typeof v === "string" ? v : v.src)), { area: true, hint: "one per line" })}
        <div class="three">${field("github", "GitHub repository", esc(p.links.github || ""))}${field("live", "Live version URL", esc(p.links.live || ""))}${field("source", "Source download", esc(p.links.source || ""), { hint: "e.g. projects/x.zip" })}</div>
        <div class="three">${sel("demo_type", "Demo type", [["", "None"], ["iframe", "Embedded HTML app"], ["video", "Recorded video"], ["link", "External link"]], (p.demo && p.demo.type) || "")}${field("demo_src", "Demo path / URL", esc((p.demo && p.demo.src) || ""), { hint: "e.g. demos/booth/index.html" })}
          <label class="chip" style="align-self:end"><input type="checkbox" name="demo_camera" ${p.demo && p.demo.camera ? "checked" : ""}> needs camera</label></div>
      </fieldset>
      ${field("review", "Fields to confirm", esc(p.review.join(", ")), { hint: "comma separated, clear once checked" })}
      <div class="form-actions">
        <button class="btn" type="submit">Save</button>
        <button class="btn ghost" type="button" id="st-preview">${I.play} Preview</button>
        <span style="flex:1"></span>
        <button class="btn danger" type="button" id="st-delete">Delete</button>
      </div>
    </form>`;

    const form = $("#st-form");
    const read = () => {
      const fd = new FormData(form), g = (k) => (fd.get(k) || "").toString().trim(), L = (k) => g(k).split("\n").map((s) => s.trim()).filter(Boolean), A = (k) => fd.getAll(k).map(String);
      const newId = slug(g("id") || g("title"));
      if (newId !== p.id && byId(newId)) throw new Error(`Another project already uses the id "${newId}".`);
      if (!g("title")) throw new Error("A title is required.");
      const dsrc = g("demo_src"), dtype = g("demo_type");
      Object.assign(p, {
        title: g("title"), id: newId, number: g("number"), tagline: g("tagline"), summary: g("summary"), status: g("status"),
        year: g("year") ? parseInt(g("year"), 10) : null, visibility: g("visibility"), team: g("team") || null, icon: g("icon"), color: g("color"),
        featured: fd.get("featured") === "on", categories: A("categories"), methodology: A("methodology"), contributions: A("contributions"),
        languages: L("languages"), technologies: L("technologies"), hardware: L("hardware"),
        context: g("context"), role: g("role"), problem: g("problem"), objectives: L("objectives"),
        scope: (L("scope_implemented").length || L("scope_proposed").length) ? { implemented: L("scope_implemented"), proposed: L("scope_proposed") } : null,
        architecture: g("architecture"), implementation: g("implementation"), features: L("features"), challenges: L("challenges"), debugging: L("debugging"),
        testing: g("testing"), lessons: L("lessons"), future: L("future"), notes: g("notes"),
        links: { github: g("github"), live: g("live"), source: g("source") },
        demo: dtype && dsrc ? { type: dtype, src: dsrc, camera: fd.get("demo_camera") === "on", sameOrigin: fd.get("demo_camera") === "on" } : null,
        review: g("review").split(",").map((s) => s.trim()).filter(Boolean)
      });
      p.media.videos = L("videos");
      studioSel = p.id;
    };
    form.onsubmit = (e) => { e.preventDefault(); try { read(); if (save("Saved to this browser.")) rerender(); } catch (err) { sfx.err(); toast(err.message, 4000); } };
    $("#st-preview").onclick = () => { try { read(); if (save()) { if (p.visibility !== "public" && !prefs.showHidden) { prefs.showHidden = true; savePrefs(); toast("Showing non-public projects on this device so you can preview."); } go("project/" + p.id); } } catch (err) { toast(err.message, 4000); } };
    let armed = false;
    $("#st-delete").onclick = (e) => {
      if (!armed) { armed = true; e.target.textContent = "Click again to delete"; setTimeout(() => { armed = false; e.target.textContent = "Delete"; }, 3000); return; }
      DATA.projects = DATA.projects.filter((x) => x !== p); studioSel = null; save(`Deleted "${p.title}". Export or discard local edits to undo.`); rerender();
    };
    $$("[data-rm]").forEach((b) => b.onclick = () => { p.media.images.splice(+b.dataset.rm, 1); save("Image removed."); rerender(); });
    $("#f-imgurl").addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return; e.preventDefault(); const v = e.target.value.trim(); if (!v) return;
      p.media.images.push({ src: v, alt: p.title, caption: "" }); save("Image added."); rerender();
    });
    $("#f-upload").onchange = async (e) => {
      for (const f of Array.from(e.target.files)) {
        try { p.media.images.push({ src: await shrink(f), alt: p.title, caption: f.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ") }); }
        catch (err) { toast(`Couldn't read ${f.name}`); }
      }
      if (!save("Photos added.")) p.media.images.splice(-e.target.files.length);
      rerender();
    };
  }
  function shrink(file, max = 1400) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onerror = rej;
      fr.onload = () => {
        const img = new Image();
        img.onerror = rej;
        img.onload = () => {
          const s = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas");
          c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          res(c.toDataURL("image/jpeg", .82));
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }

  /* ======================================================================
     11. BOOT
     ====================================================================== */
  function boot() {
    $("#brand-gear").innerHTML = `<path d="${gearPath(32, 32, 17, 23, 8)}" fill="var(--butter)" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><circle cx="32" cy="32" r="7" fill="var(--paper)" stroke="currentColor" stroke-width="2.5"/>`;
    $("#btn-terminal").innerHTML = I.terminal;
    $("#btn-menu").innerHTML = I.menu;
    applyTheme(); applySound(); applyCalm();
    applyMode(prefs.mode, false);

    $$(".mode-switch button").forEach((b) => b.onclick = () => { if (b.dataset.mode !== prefs.mode) applyMode(b.dataset.mode, true); });
    $("#btn-theme").onclick = () => { applyTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark"); sfx.click(); };
    $("#btn-sound").onclick = () => { applySound(!prefs.sound); sfx.ok(); toast(prefs.sound ? "Sound on. Little clicks and whirrs enabled." : "Sound off."); };
    $("#btn-terminal").onclick = () => term.toggle();
    $("#btn-menu").onclick = () => { const n = $("#nav"), o = n.classList.toggle("open"); $("#btn-menu").setAttribute("aria-expanded", String(o)); };
    document.addEventListener("click", (e) => {
      const r = e.target.closest("[data-resume]"); if (r) { e.preventDefault(); resume(); return; }
      const o = e.target.closest("[data-open]"); if (o) { sfx.pop(); go("project/" + o.dataset.open); }
    });
    const lb = $("#lightbox");
    $(".close", lb).onclick = () => lb.close();
    lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { if (!prefs.theme) applyTheme(); });
    addEventListener("resize", moveThumb);
    if (document.fonts) document.fonts.ready.then(moveThumb);
    addEventListener("hashchange", () => render());
    initEasterEggs();
    render();
    console.log("%c✦ " + DATA.profile.short + "'s Workshop", "font:600 16px Georgia;color:#c9a45c", "\nYou found the console. Press ` for the real terminal.");
  }
  boot();
})();
