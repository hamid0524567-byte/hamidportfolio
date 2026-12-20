// ============================================================
//  Public site (multi-page): layout, animations, sections
// ============================================================
import {
  db, collection, addDoc, serverTimestamp,
  loadAll, sortItems, imgUrl, ytId, driveId, fileUrl, esc, txt, richTxt,
} from "./core.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const icons = () => window.lucide && window.lucide.createIcons();
const PAGE = document.body.dataset.page || "home";
const FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mod = (a, n) => ((a % n) + n) % n;

const NAV_KEYS = [
  ["index", "nav.home", "index.html"],
  ["about", "nav.about", "about.html"],
  ["experience", "nav.experience", "experience.html"],
  ["videos", "nav.videos", "videos.html"],
  ["designs", "nav.designs", "designs.html"],
  ["cv", "nav.cv", "cv.html"],
  ["contact", "nav.contact", "contact.html"],
];
let NAV = [];

let S = {}, projects = [], designs = [], videos = [], lenis = null;
const T = (k) => txt(S, k);

init();

async function init() {
  const data = await loadAll();
  S = data.settings;
  const exp = data.experience;
  projects = sortItems(data.projects);
  videos = projects.filter(isVideo);
  designs = projects.filter((p) => !isVideo(p));
  NAV = NAV_KEYS.map(([k, t, h]) => [k, T(t), h]);

  applyTheme();
  applyTexts();
  buildHeader();
  buildFooter();
  buildFloating();

  // page sections (each renderer checks its container exists)
  renderHero();
  renderMarquee();
  renderServices();
  renderAbout();
  renderSkills();
  renderExperience(exp);
  renderXpSummary(exp);
  renderEducation();
  renderProcess();
  renderTestimonials();
  renderPricing();
  renderFaq();
  renderContact();
  renderDesignsPage();
  renderVideosPage();
  renderCV(exp);
  if ($("#dome") && PAGE === "index") new Dome($("#dome"), designs.slice(0, 36));
  if ($("#cflow")) new Coverflow($("#cflow"), $("#cfNav"), videos);
  applyVisibility();
  $$("[data-wa]").forEach((a) => (a.href = waLink()));
  icons();

  setupSmoothScroll();
  setupTransitions();
  setupScrollUI();
  setupCursor();
  revealPage();
}

const isVideo = (p) => !!ytId(p.driveFileId) || p.category === "Video";

/* ============================================================
   Theme, visibility
   ============================================================ */
function applyTheme() {
  if (S.accent) document.documentElement.style.setProperty("--accent", S.accent);
  if (PAGE === "index" && S.seoTitle) document.title = S.seoTitle;
  if (S.seoDescription) $('meta[name="description"]').setAttribute("content", S.seoDescription);
}
/** Fill every [data-tx] element with its (admin-editable) text. *word* = accent colour. */
function applyTexts() {
  $$("[data-tx]").forEach((el) => {
    const v = T(el.dataset.tx);
    if (el.hasAttribute("data-t")) { el.textContent = v.replace(/\*/g, ""); el.dataset.t = v.replace(/\*/g, ""); }
    else el.innerHTML = richTxt(v);
  });
  $$("[data-txp]").forEach((el) => (el.placeholder = T(el.dataset.txp)));
}
function applyVisibility() {
  const sec = S.sections || {};
  $$("[data-section]").forEach((el) => {
    const k = el.dataset.section;
    let show = sec[k] !== false;
    if (k === "testimonials" && !(S.testimonials || []).length) show = false;
    if (k === "pricing" && !S.showPricing) show = false;
    if (k === "education" && !(S.education || []).length) show = false;
    if (k === "videos" && !videos.length) show = false;
    if (k === "designs" && !designs.length) show = false;
    el.classList.toggle("hidden", !show);
  });
}

/* ============================================================
   Header (floating pill nav with sliding indicator)
   ============================================================ */
const initials = () => S.heroName.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
const logoHtml = () => `<a href="index.html" class="logo" aria-label="Home">${esc(initials())}<i></i></a>`;

function socialList() {
  return [
    { k: "facebookUrl", ic: "facebook", label: "Facebook" },
    { k: "instagramUrl", ic: "instagram", label: "Instagram" },
    { k: "youtubeUrl", ic: "youtube", label: "YouTube" },
    { k: "linkedinUrl", ic: "linkedin", label: "LinkedIn" },
    { k: "behanceUrl", ic: "palette", label: "Behance" },
  ].filter((s) => S[s.k]).map((s) => ({ ...s, url: S[s.k] }));
}
function waLink(text = `Hi ${S.heroName.split(" ")[0]}, I saw your portfolio and want to discuss a project.`) {
  return `https://wa.me/${String(S.whatsappNumber).replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

function buildHeader() {
  const links = NAV.map(([k, l, h]) =>
    `<a href="${h}" class="${k === PAGE ? "active" : ""}" data-k="${k}">${l}</a>`).join("");
  const soc = socialList().slice(0, 3).map((s) =>
    `<a href="${esc(s.url)}" target="_blank" rel="noopener" aria-label="${s.label}"><i data-lucide="${s.ic}"></i></a>`).join("");
  document.body.insertAdjacentHTML("afterbegin", `
    <header class="hdr" id="hdr">
      <div class="hdr-inner">
        ${logoHtml()}
        <nav class="nav" id="nav"><span class="nav-pill" id="navPill"></span>${links}</nav>
        <div class="hdr-right">
          <div class="hdr-soc">${soc}</div>
          <a href="${waLink()}" target="_blank" rel="noopener" class="btn btn-primary btn-sm"><i data-lucide="message-circle"></i><span class="roll"><span data-t="${esc(T("nav.hire"))}">${esc(T("nav.hire"))}</span></span></a>
          <button class="burger" id="burger" aria-label="Menu"><span></span><span></span><span></span></button>
        </div>
      </div>
    </header>
    <div class="mmenu" id="mmenu">
      ${NAV.map(([k, l, h], i) => `<a href="${h}" class="ml ${k === PAGE ? "active" : ""}" style="--i:${i}">${l}<small>0${i + 1}</small></a>`).join("")}
      <div class="mm-foot"><div class="socials">${socialList().map((s) => `<a class="soc" href="${esc(s.url)}" target="_blank" rel="noopener" aria-label="${s.label}"><i data-lucide="${s.ic}"></i></a>`).join("")}</div>
      <a href="${waLink()}" target="_blank" rel="noopener" class="btn btn-primary btn-sm"><i data-lucide="message-circle"></i> ${esc(T("nav.hire"))}</a></div>
    </div>`);

  // sliding pill
  const nav = $("#nav"), pill = $("#navPill");
  const moveTo = (a) => {
    if (!a) { pill.style.opacity = 0; return; }
    pill.style.opacity = 1; pill.style.left = a.offsetLeft + "px"; pill.style.width = a.offsetWidth + "px";
  };
  const active = $(".nav a.active");
  requestAnimationFrame(() => moveTo(active));
  document.fonts && document.fonts.ready.then(() => moveTo(active));
  $$("a", nav).forEach((a) => a.addEventListener("mouseenter", () => {
    moveTo(a); $$("a", nav).forEach((x) => x.classList.toggle("active", x === a));
  }));
  nav.addEventListener("mouseleave", () => {
    moveTo(active); $$("a", nav).forEach((x) => x.classList.toggle("active", x === active));
  });

  // mobile menu
  const burger = $("#burger"), mm = $("#mmenu");
  burger.onclick = () => { const o = mm.classList.toggle("open"); burger.classList.toggle("open", o); };
  document.addEventListener("click", (e) => {
    if (mm.classList.contains("open") && !mm.contains(e.target) && !burger.contains(e.target)) {
      mm.classList.remove("open"); burger.classList.remove("open");
    }
  });
}

/* ============================================================
   Footer (tab + giant name)
   ============================================================ */
function buildFooter() {
  const [first, ...rest] = S.heroName.split(" ");
  const chars = (word, cls, start) => [...word].map((c, i) => `<span class="ch ${cls}" style="--i:${start + i}">${esc(c)}</span>`).join("");
  const soc = socialList().map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener"><i data-lucide="${s.ic}"></i>${s.label}</a>`).join("");
  document.querySelector("main").insertAdjacentHTML("afterend", `
    <footer class="ft">
      <div class="ft-tab">${logoHtml()}<span>${esc(S.footerTag || "Graphic Designer, Chattogram")}</span></div>
      <div class="ft-panel">
        <div class="container">
          <div class="ft-row">
            <div class="ft-links">${NAV.map(([, l, h]) => `<a href="${h}">${l}</a>`).join("")}${soc ? `<span class="sep"></span>${soc}` : ""}</div>
            <a class="ft-mail" href="mailto:${esc(S.contactEmail)}">${esc(S.contactEmail)}</a>
          </div>
          <div class="ft-big" id="ftBig">${chars(first, "", 0)} ${chars(rest.join(" "), "acc", first.length + 1)}</div>
          <div class="ft-bottom"><span>© ${new Date().getFullYear()} ${esc(S.heroName)}</span><span>${esc(S.footerText || "")}</span><a href="admin.html">Admin</a></div>
        </div>
      </div>
    </footer>`);
  // shrink the giant name so it always fits on one line
  const fit = () => {
    const el = $("#ftBig");
    el.style.fontSize = "";
    const fs = parseFloat(getComputedStyle(el).fontSize);
    if (el.scrollWidth > el.clientWidth) el.style.fontSize = (fs * el.clientWidth / el.scrollWidth) * 0.98 + "px";
  };
  fit();
  document.fonts && document.fonts.ready.then(fit);
  addEventListener("resize", fit);
}

function buildFloating() {
  document.body.insertAdjacentHTML("beforeend", `
    <a href="${waLink()}" class="wa-fab" id="waFab" target="_blank" rel="noopener" aria-label="WhatsApp"><i data-lucide="message-circle"></i></a>
    <button class="to-top" id="toTop" aria-label="Back to top"><i data-lucide="arrow-up"></i></button>
    <div class="lightbox" id="lightbox" aria-hidden="true">
      <button class="lb-btn lb-close" id="lbClose" aria-label="Close"><i data-lucide="x"></i></button>
      <button class="lb-btn lb-prev" id="lbPrev" aria-label="Previous"><i data-lucide="chevron-left"></i></button>
      <button class="lb-btn lb-next" id="lbNext" aria-label="Next"><i data-lucide="chevron-right"></i></button>
      <div class="lb-content" id="lbContent"></div>
      <div class="lb-info" id="lbInfo"></div>
    </div>
    <div class="toast" id="toast"></div>
    <div class="cursor" id="cursor"><span></span></div>`);
  setupLightbox();
}

/* ============================================================
   Text splitting + reveal
   ============================================================ */
function splitText(el) {
  let i = 0;
  const walk = (node, acc) => [...node.childNodes].map((n) => {
    if (n.nodeType === 3) return n.textContent.split(/(\s+)/).map((t) => {
      if (!t) return "";
      if (/^\s+$/.test(t)) return " ";
      return `<span class="w"><span class="${acc ? "acc" : ""}" style="--i:${i++}">${esc(t)}</span></span>`;
    }).join("");
    if (n.nodeName === "BR") return "<br>";
    return walk(n, true);
  }).join("");
  el.innerHTML = walk(el, false);
  el.classList.add("split");
}

function revealPage() {
  $$("[data-split]").forEach(splitText);
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      el.classList.add("in");
      $$(".bar i", el).forEach((b) => (b.style.width = b.dataset.w + "%"));
      $$("[data-count]", el).forEach(countUp);
      el.dispatchEvent(new CustomEvent("revealed"));
      io.unobserve(el);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -60px 0px" });
  const watch = () => $$(".reveal:not(.in), .split:not(.in), .xp-item:not(.in), #ftBig:not(.in), .g-item:not(.in)").forEach((el) => io.observe(el));
  window.__watchReveal = watch;

  // lift the curtain, then animate
  const c = $("#curtain");
  c.className = "curtain is-leave";
  setTimeout(watch, 450);
  setTimeout(() => (c.className = "curtain"), 1500);
}

function countUp(el) {
  const end = +el.dataset.count;
  if (isNaN(end)) return;
  const suf = el.dataset.suffix || "";
  delete el.dataset.count;
  const t0 = performance.now(), dur = 1800;
  (function f(t) {
    const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
    el.innerHTML = Math.round(end * e) + (suf ? `<em>${esc(suf)}</em>` : "");
    if (p < 1) requestAnimationFrame(f);
  })(t0);
}
function countHtml(v) {
  const m = String(v).match(/^(\d+)(.*)$/);
  return m ? `<b data-count="${m[1]}" data-suffix="${esc(m[2])}">0<em>${esc(m[2])}</em></b>` : `<b>${esc(v)}</b>`;
}

/* ============================================================
   Page transitions, smooth scroll, scroll UI, cursor
   ============================================================ */
function setupTransitions() {
  const label = (href) => (NAV.find(([, , h]) => href.endsWith(h)) || [, ""])[1] || S.heroName;
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
    const href = a.getAttribute("href") || "";
    if (!/\.html($|[?#])/.test(href) || href.startsWith("http")) return;
    const url = new URL(href, location.href);
    if (url.pathname === location.pathname && url.hash) return;
    e.preventDefault();
    const c = $("#curtain");
    c.querySelector(".curtain-label span").textContent = label(href);
    c.className = "curtain is-enter";
    setTimeout(() => (location.href = url.href), 850);
  });
  addEventListener("pageshow", (e) => { if (e.persisted) $("#curtain").className = "curtain"; });
}

function setupSmoothScroll() {
  if (!FINE || REDUCED || !window.Lenis) return;
  lenis = new window.Lenis({ lerp: 0.09, wheelMultiplier: 1 });
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}

function setupScrollUI() {
  const hdr = $("#hdr"), prog = $("#progress"), top = $("#toTop"), fab = $("#waFab");
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    hdr.classList.toggle("scrolled", y > 30);
    hdr.classList.toggle("hide", y > lastY && y > 300 && !$("#mmenu").classList.contains("open"));
    lastY = y;
    prog.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    top.classList.toggle("show", y > 700);
    fab.classList.toggle("show", y > 300);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  top.onclick = () => (lenis ? lenis.scrollTo(0) : scrollTo({ top: 0, behavior: "smooth" }));

  // hero image tilt
  const art = $("#heroArt");
  if (art && FINE) {
    const frame = $(".hero-frame", art);
    art.addEventListener("mousemove", (e) => {
      const r = art.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      frame.style.transform = `perspective(1000px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg) scale(1.02)`;
    });
    art.addEventListener("mouseleave", () => (frame.style.transform = ""));
  }
}

function setupCursor() {
  if (!FINE) return;
  const c = $("#cursor"), lbl = $("span", c);
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
  addEventListener("mousemove", (e) => { x = e.clientX; y = e.clientY; c.classList.remove("hide"); });
  document.addEventListener("mouseleave", () => c.classList.add("hide"));
  document.addEventListener("mouseover", (e) => {
    const t = e.target.closest("[data-cursor]");
    c.classList.toggle("big", !!t);
    lbl.textContent = t ? t.dataset.cursor : "";
  });
  (function loop() {
    cx += (x - cx) * 0.2; cy += (y - cy) * 0.2;
    c.style.transform = `translate(${cx}px, ${cy}px)`;
    requestAnimationFrame(loop);
  })();
}

/* ============================================================
   Lightbox
   ============================================================ */
let lbList = [], lbIndex = 0;
function openLightbox(list, i) {
  lbList = list;
  lbIndex = mod(i, list.length);
  const p = list[lbIndex], id = ytId(p.driveFileId), c = $("#lbContent");
  if (id) c.innerHTML = `<div class="vid"><iframe src="https://www.youtube.com/embed/${id}?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`;
  else if (isVideo(p)) c.innerHTML = `<div class="vid"><iframe src="https://drive.google.com/file/d/${(p.driveFileId.match(/[-\w]{25,}/) || [""])[0]}/preview" allow="autoplay" allowfullscreen></iframe></div>`;
  else c.innerHTML = `<img src="${imgUrl(p.driveFileId, 2000)}" alt="${esc(p.title || "")}" referrerpolicy="no-referrer">`;
  $("#lbInfo").innerHTML = `<span>${lbIndex + 1} / ${list.length}</span>${p.title ? `<span>· ${esc(p.title)}</span>` : ""}
    ${!id ? `<a href="${esc(fileUrl(p.driveFileId))}" target="_blank" rel="noopener">View original ↗</a>` : ""}`;
  $("#lightbox").classList.add("open");
  document.body.style.overflow = "hidden";
  lenis && lenis.stop();
}
function closeLightbox() {
  $("#lightbox").classList.remove("open");
  $("#lbContent").innerHTML = "";
  document.body.style.overflow = "";
  lenis && lenis.start();
}
function setupLightbox() {
  $("#lbClose").onclick = closeLightbox;
  $("#lbPrev").onclick = () => openLightbox(lbList, lbIndex - 1);
  $("#lbNext").onclick = () => openLightbox(lbList, lbIndex + 1);
  $("#lightbox").addEventListener("click", (e) => { if (e.target.id === "lightbox" || e.target.id === "lbContent") closeLightbox(); });
  addEventListener("keydown", (e) => {
    if (!$("#lightbox").classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowRight") openLightbox(lbList, lbIndex + 1);
    if (e.key === "ArrowLeft") openLightbox(lbList, lbIndex - 1);
  });
  let sx = 0;
  $("#lightbox").addEventListener("touchstart", (e) => (sx = e.touches[0].clientX), { passive: true });
  $("#lightbox").addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) openLightbox(lbList, lbIndex + (dx < 0 ? 1 : -1));
  });
}

/* ============================================================
   Home hero
   ============================================================ */
function renderHero() {
  if (!$("#heroTitle")) return;
  $("#heroName").textContent = S.heroName;
  const role = esc(S.heroRole || "Graphic Designer & Video Editor");
  $("#heroTitle").innerHTML = role.includes("&amp;") ? role.replace(/&amp;(.*)$/, "&amp; <em>$1</em>") : role;
  $("#heroTitle").setAttribute("data-split", "");
  $("#heroDesc").textContent = S.heroDescription;
  $("#availText").textContent = S.availableText;
  $("#availBadge").classList.toggle("hidden", S.available === false);
  const img = $("#heroImg");
  img.src = imgUrl(S.heroImageId, 1080) || placeholder();
  img.onerror = () => (img.src = placeholder());
  $("#chipProjects").textContent = S.projectsDone;
  $("#heroStats").innerHTML = [[S.yearsExperience, T("stat.years")], [S.projectsDone, T("stat.projects")], [S.happyClients, T("stat.clients")]]
    .filter((s) => s[0]).map(([v, l]) => `<div>${countHtml(v)}<span>${l}</span></div>`).join("");
  typeRoles(S.heroRoles && S.heroRoles.length ? S.heroRoles : [S.heroRole]);
}
function placeholder() {
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#0b1812"/><text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" font-family="Arial" font-weight="900" font-size="150" fill="#22c55e">${initials()}</text></svg>`)}`;
}
function typeRoles(roles) {
  const el = $("#typed");
  if (!el) return;
  let i = 0, j = 0, del = false;
  (function tick() {
    const w = roles[i % roles.length];
    el.textContent = w.slice(0, j);
    if (!del && j < w.length) j++;
    else if (del && j > 0) j--;
    else if (!del) { del = true; return setTimeout(tick, 1800); }
    else { del = false; i++; }
    setTimeout(tick, del ? 40 : 80);
  })();
}

/* ============================================================
   Home / shared sections
   ============================================================ */
function renderMarquee() {
  const el = $("#marquee");
  if (!el) return;
  const items = [...(S.services || []).map((s) => s.title), ...(S.tools || [])];
  const row = items.map((t) => `<span>${esc(t)}</span>`).join("");
  el.innerHTML = row + row;
}

function renderServices() {
  const el = $("#svcList");
  if (!el) return;
  el.innerHTML = (S.services || []).map((s, i) => `
    <a class="svc reveal" href="contact.html" data-cursor="Hire">
      <span class="n">${String(i + 1).padStart(2, "0")}</span>
      <h3><i data-lucide="${esc(s.icon || "sparkles")}"></i>${esc(s.title)}</h3>
      <p>${esc(s.desc)}</p>
      <span class="go"><i data-lucide="arrow-right"></i></span>
    </a>`).join("");
}

function renderAbout() {
  if (!$("#aboutText")) return;
  $("#aboutTitle").innerHTML = richTxt(S.aboutTitle || "");
  const img = $("#aboutImg");
  if (img) {
    const src = S.aboutImage || S.heroImageId;
    img.src = imgUrl(src, 900) || placeholder();
    img.onerror = () => (img.src = placeholder());
    $("#apBadge").textContent = S.aboutBadge || "";
    $("#apBadgeSub").textContent = S.aboutBadgeSub || "";
    $(".ap-badge").classList.toggle("hidden", !S.aboutBadge);
  }
  $("#aboutText").textContent = S.aboutText;
  $("#fName").textContent = S.heroName;
  $("#fLoc").textContent = S.location;
  $("#fEmail").textContent = S.contactEmail;
  $("#fLang").textContent = S.languages;
  $("#stats").innerHTML = [[S.yearsExperience, T("stat.years")], [S.projectsDone, T("stat.projects")], [S.happyClients, T("stat.clients")], [S.videosEdited, T("stat.videos")]]
    .filter((s) => s[0]).map(([v, l]) => `<div class="stat">${countHtml(v)}<span>${l}</span></div>`).join("");
}

function renderSkills() {
  if (!$("#skillBars")) return;
  $("#toolChips").innerHTML = (S.tools || []).map((t) => `<span class="chip">${esc(t)}</span>`).join("");
  $("#skillBars").innerHTML = (S.skills || []).map((s) => `
    <div class="reveal">
      <div class="bar-top"><span>${esc(s.name)}</span><span>${+s.level || 0}%</span></div>
      <div class="bar"><i data-w="${Math.min(100, +s.level || 0)}"></i></div>
    </div>`).join("");
}

/* ---------- Experience ---------- */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function parseDate(s) {
  s = String(s || "").trim();
  let m = s.match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/);
  if (m) return new Date(+m[3], +m[2] - 1, +m[1]);
  m = s.match(/([A-Za-z]{3,})\.?\s+(\d{4})/);
  if (m) { const i = MONTHS.findIndex((x) => m[1].toLowerCase().startsWith(x.toLowerCase())); if (i >= 0) return new Date(+m[2], i, 1); }
  m = s.match(/(\d{4})/);
  return m ? new Date(+m[1], 0, 1) : null;
}
function periodInfo(period) {
  const parts = String(period || "").split(/\s*(?:–|—|-(?!\d{1,2}[\/-])|\bto\b)\s*/i).filter(Boolean);
  const start = parseDate(parts[0]);
  const current = /present|current|now/i.test(period);
  const end = current ? new Date() : parseDate(parts[1]);
  const fmt = (d) => (d ? `${MONTHS[d.getMonth()]} ${d.getFullYear()}` : "");
  let dur = "";
  if (start && end) {
    const mo = Math.max(1, (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth() + 1);
    const y = Math.floor(mo / 12), r = mo % 12;
    dur = [y ? `${y} yr${y > 1 ? "s" : ""}` : "", r ? `${r} mo${r > 1 ? "s" : ""}` : ""].filter(Boolean).join(" ");
  }
  return {
    label: start ? `${fmt(start)} — ${current ? "Present" : fmt(end)}` : period,
    dur, current, startNum: start ? start.getTime() : 0,
  };
}
function renderExperience(exp) {
  const el = $("#xp");
  if (!el) return;
  const list = exp.map((e) => ({ ...e, info: periodInfo(e.period) }))
    .sort((a, b) => (a.order || 0) - (b.order || 0) || b.info.startNum - a.info.startNum);
  el.innerHTML = list.map((e) => {
    const lines = String(e.description || "").split(/\n+/).map((l) => l.trim())
      .filter((l) => l && !/^responsibilities:?$/i.test(l)).map((l) => l.replace(/^\d+[.)]\s*/, ""));
    const [coName, ...locParts] = String(e.company || "").split(",");
    const loc = e.location || locParts.join(",").trim();
    const ini = coName.replace(/[()]/g, "").split(/\s+/).filter((w) => /^[A-Za-z]/.test(w)).map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "•";
    const tags = Array.isArray(e.skills) ? e.skills : String(e.skills || "").split(",").map((x) => x.trim()).filter(Boolean);
    return `<div class="xp-item ${e.info.current ? "current" : ""}">
      <div class="xp-when"><b>${esc(e.info.label)}</b><span>${esc(e.info.dur)}</span>${e.info.current ? `<span class="now">Current</span>` : ""}</div>
      <div class="xp-rail"><i></i><span class="xp-dot"></span></div>
      <article class="xp-card">
        <div class="xp-top"><span class="xp-logo">${esc(ini)}</span>
          <div><h3>${esc(e.role)}</h3>
            <div class="xp-co"><span><i data-lucide="building-2"></i>${esc(coName.trim())}</span>
            ${loc ? `<span><i data-lucide="map-pin"></i>${esc(loc)}</span>` : ""}
            ${e.type ? `<span><i data-lucide="briefcase"></i>${esc(e.type)}</span>` : ""}</div></div></div>
        ${lines.length ? `<ul class="xp-list">${lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>` : ""}
        ${tags.length ? `<div class="xp-tags">${tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>` : ""}
      </article></div>`;
  }).join("");
}

function renderXpSummary(exp) {
  const el = $("#xpSummary");
  if (!el) return;
  const list = sortedExp(exp);
  const cur = list.find((e) => e.info.current);
  const items = [
    [S.yearsExperience, T("stat.years")],
    [String(list.length), "Roles"],
    [String((S.education || []).length), "Degrees"],
  ].filter((x) => x[0] && x[0] !== "0");
  el.innerHTML = items.map(([v, l]) => `<div>${countHtml(v)}<span>${esc(l)}</span></div>`).join("")
    + (cur ? `<div class="now-at"><span class="dot"></span><div><small>Currently</small><b>${esc(cur.role)}</b><span>${esc(String(cur.company).split(",")[0])}</span></div></div>` : "");
}

function renderEducation() {
  const el = $("#eduGrid");
  if (!el) return;
  el.innerHTML = (S.education || []).map((e) => `
    <div class="edu reveal">
      <div class="edu-ic"><i data-lucide="graduation-cap"></i></div>
      <div><h3>${esc(e.degree)}</h3><p>${esc(e.institute)}</p>${e.year ? `<small>${esc(e.year)}</small>` : ""}</div>
    </div>`).join("");
}

function renderProcess() {
  const el = $("#processGrid");
  if (!el) return;
  el.innerHTML = (S.process || []).map((s, i) => `
    <div class="step"><div class="step-n">0${i + 1}</div><h3>${esc(s.title)}</h3><p>${esc(s.desc)}</p></div>`).join("");
}

function renderTestimonials() {
  const t = S.testimonials || [];
  if (!$("#tTrack") || !t.length) return;
  $("#tTrack").innerHTML = t.map((x) => `
    <div class="t-card">
      <div class="t-stars">${"★".repeat(Math.max(1, Math.min(5, Math.round(+x.rating || 5))))}</div>
      <p>“${esc(x.content)}”</p>
      <div class="t-who">${x.photo ? `<img class="t-av" src="${esc(imgUrl(x.photo, 200))}" alt="">` : `<span class="t-av">${esc((x.clientName || "?")[0])}</span>`}
        <div><b>${esc(x.clientName)}</b><small>${esc(x.role || "")}</small></div></div>
    </div>`).join("");
  let i = 0, timer;
  const go = (n) => { i = mod(n, t.length); $("#tTrack").style.transform = `translateX(-${i * 100}%)`; };
  if (t.length > 1) {
    $("#tNav").innerHTML = `<button class="cf-arrow" id="tPrev" aria-label="Previous"><i data-lucide="arrow-left"></i></button><button class="cf-arrow" id="tNext" aria-label="Next"><i data-lucide="arrow-right"></i></button>`;
    const restart = () => { clearInterval(timer); timer = setInterval(() => go(i + 1), 6000); };
    $("#tPrev").onclick = () => { go(i - 1); restart(); };
    $("#tNext").onclick = () => { go(i + 1); restart(); };
    restart();
  }
}

function renderPricing() {
  const el = $("#pricingGrid");
  if (!el) return;
  el.innerHTML = (S.packages || []).map((p) => `
    <div class="plan reveal ${p.highlight ? "hl" : ""}">
      ${p.highlight ? `<span class="tag">Popular</span>` : ""}
      <h3>${esc(p.name)}</h3><div class="price">${esc(p.price)}</div>
      <ul>${(p.features || []).map((f) => `<li><i data-lucide="check"></i>${esc(f)}</li>`).join("")}</ul>
      <a class="btn ${p.highlight ? "btn-primary" : "btn-ghost"} full" target="_blank" rel="noopener" href="${waLink(`Hi, I'm interested in the ${p.name} package.`)}">Get started</a>
    </div>`).join("");
}

function renderFaq() {
  const el = $("#faqList");
  if (!el) return;
  el.innerHTML = (S.faqs || []).map((f, i) => `
    <div class="faq reveal ${i === 0 ? "open" : ""}">
      <button class="faq-q">${esc(f.q)}<span class="pm"><i data-lucide="plus"></i></span></button>
      <div class="faq-a"><div><p>${esc(f.a)}</p></div></div></div>`).join("");
  $$(".faq-q", el).forEach((b) => b.addEventListener("click", () => {
    const item = b.parentElement, open = item.classList.contains("open");
    $$(".faq", el).forEach((x) => x.classList.remove("open"));
    if (!open) item.classList.add("open");
  }));
}

function renderContact() {
  if (!$("#cItems")) return;
  const items = [
    ["mail", T("contact.emailLabel"), S.contactEmail, `mailto:${S.contactEmail}`],
    ["phone", T("contact.phoneLabel"), S.contactPhone, `tel:${String(S.contactPhone).replace(/[^\d+]/g, "")}`],
    ["message-circle", T("contact.waLabel"), S.whatsappNumber ? "+" + String(S.whatsappNumber).replace(/\D/g, "") : "", waLink()],
    ["map-pin", T("contact.locLabel"), S.location, `https://maps.google.com/?q=${encodeURIComponent(S.location)}`],
  ].filter((x) => x[2]);
  $("#cItems").innerHTML = items.map(([ic, l, v, href]) => `
    <a class="c-item" href="${esc(href)}" target="_blank" rel="noopener"><span class="ic"><i data-lucide="${ic}"></i></span><div><span>${l}</span><b>${esc(v)}</b></div></a>`).join("");
  $("#cSocial").innerHTML = socialList().map((s) => `<a class="soc" href="${esc(s.url)}" target="_blank" rel="noopener" aria-label="${s.label}"><i data-lucide="${s.ic}"></i></a>`).join("");
  $("#cService").insertAdjacentHTML("beforeend", (S.services || []).map((s) => `<option>${esc(s.title)}</option>`).join("") + `<option>Other</option>`);

  $("#cForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.target));
    const btn = $("#cSubmit"), lbl = $(".lbl", btn);
    btn.disabled = true; lbl.textContent = "Sending…";
    try {
      await addDoc(collection(db, "messages"), { ...fd, status: "new", createdAt: serverTimestamp() });
      toast(T("contact.success"));
      e.target.reset();
    } catch (err) {
      console.error(err);
      toast("Could not send. Please message me on WhatsApp.", true);
    } finally { btn.disabled = false; lbl.textContent = T("contact.sendBtn"); }
  });
}
function toast(msg, err = false) {
  const t = $("#toast");
  t.textContent = msg; t.classList.toggle("err", err); t.classList.add("show");
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 3500);
}

/* ============================================================
   Designs page: filters + dome + grid
   ============================================================ */
function renderDesignsPage() {
  if (PAGE !== "designs") return;
  $("#dCount").textContent = String(designs.length).padStart(2, "0");
  const types = [...new Set(designs.map((p) => p.type).filter(Boolean))];
  let filter = "All", shown = 16, list = designs;
  const dome = new Dome($("#dome"), designs);

  const fEl = $("#filters");
  if (!types.length) fEl.classList.add("hidden");
  fEl.innerHTML = `<span class="f-pill" id="fPill"></span>` + ["All", ...types].map((t) =>
    `<button class="f-btn ${t === "All" ? "active" : ""}" data-f="${esc(t)}">${esc(t)} <small>${t === "All" ? designs.length : designs.filter((d) => d.type === t).length}</small></button>`).join("");
  const pill = $("#fPill");
  const movePill = () => { const a = $(".f-btn.active", fEl); if (a) { pill.style.left = a.offsetLeft + "px"; pill.style.width = a.offsetWidth + "px"; } };
  requestAnimationFrame(movePill);
  document.fonts && document.fonts.ready.then(movePill);
  $$(".f-btn", fEl).forEach((b) => (b.onclick = () => {
    filter = b.dataset.f;
    $$(".f-btn", fEl).forEach((x) => x.classList.toggle("active", x === b));
    movePill();
    list = filter === "All" ? designs : designs.filter((d) => d.type === filter);
    dome.setItems(list);
    shown = 16; drawGrid();
  }));

  const g = $("#gallery");
  function drawGrid(append = false) {
    const start = append ? g.children.length : 0;
    const html = list.slice(start, shown).map((p, k) => `
      <figure class="g-item" data-i="${start + k}" data-cursor="View" style="transition-delay:${(k % 4) * 70}ms">
        <img src="${imgUrl(p.thumbnailId || p.driveFileId, 600)}" alt="${esc(p.title || "Design project")}" loading="lazy" referrerpolicy="no-referrer"
          onerror="this.parentElement.classList.add('skeleton');this.style.opacity=0">
        <figcaption class="g-over">${esc(p.title || p.type || "View design")}</figcaption>
      </figure>`).join("");
    if (append) g.insertAdjacentHTML("beforeend", html); else g.innerHTML = html;
    $$(".g-item", g).forEach((el) => (el.onclick = () => openLightbox(list, +el.dataset.i)));
    $("#loadMore").classList.toggle("hidden", shown >= list.length);
    window.__watchReveal && window.__watchReveal();
  }
  $("#loadMore").onclick = () => { shown += 16; drawGrid(true); };
  drawGrid();
}

/* ============================================================
   Videos page: featured + grid
   ============================================================ */
const titleCache = JSON.parse(sessionStorage.getItem("ytTitles") || "{}");
async function ytTitle(url) {
  if (titleCache[url]) return titleCache[url];
  try {
    const j = await (await fetch(`https://noembed.com/embed?url=${encodeURIComponent(url)}`)).json();
    titleCache[url] = j.title || "Video project";
    sessionStorage.setItem("ytTitles", JSON.stringify(titleCache));
    return titleCache[url];
  } catch { return "Video project"; }
}
function fillTitles(root = document) {
  $$("[data-yt]", root).forEach(async (el) => {
    const p = videos.find((v) => v.id === el.dataset.yt);
    el.textContent = p.title || (await ytTitle(p.driveFileId));
  });
}
const vThumb = (p, q = "hqdefault") => (ytId(p.driveFileId) ? `https://img.youtube.com/vi/${ytId(p.driveFileId)}/${q}.jpg` : imgUrl(p.thumbnailId || p.driveFileId, 900));

function renderVideosPage() {
  if (PAGE !== "videos") return;
  $("#vCount").textContent = String(videos.length).padStart(2, "0");
  const feat = videos.find((v) => v.featured) || videos[0];
  if (feat) {
    const f = $("#vfeat");
    f.setAttribute("data-cursor", "Play");
    f.innerHTML = `<img src="${vThumb(feat, "maxresdefault")}" onerror="this.src='${vThumb(feat)}'" alt="">
      <span class="play"><i data-lucide="play"></i></span>
      <div class="vfeat-info"><small>${esc(T("videos.featured"))}</small><h3 data-yt="${feat.id}">${esc(feat.title || "")}</h3></div>`;
    f.onclick = () => {
      const id = ytId(feat.driveFileId);
      if (id) { f.innerHTML = `<iframe src="https://www.youtube.com/embed/${id}?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`; f.onclick = null; f.removeAttribute("data-cursor"); }
      else openLightbox([feat], 0);
    };
  }
  $("#vgrid").innerHTML = videos.map((v, i) => `
    <div class="vcard reveal" data-i="${i}" data-cursor="Play">
      <div class="th"><img src="${vThumb(v)}" alt="" loading="lazy"><span class="play"><i data-lucide="play"></i></span></div>
      <h4 data-yt="${v.id}">${esc(v.title || "Loading…")}</h4><small>Video ${String(i + 1).padStart(2, "0")}</small>
    </div>`).join("");
  $$(".vcard").forEach((c) => (c.onclick = () => openLightbox(videos, +c.dataset.i)));
  fillTitles();
}

/* ============================================================
   CV page: PDF viewer + download + printable web resume
   ============================================================ */
function sortedExp(exp) {
  return exp.map((e) => ({ ...e, info: periodInfo(e.period) }))
    .sort((a, b) => (a.order || 0) - (b.order || 0) || b.info.startNum - a.info.startNum);
}
function expLines(e) {
  return String(e.description || "").split(/\n+/).map((l) => l.trim())
    .filter((l) => l && !/^responsibilities:?$/i.test(l)).map((l) => l.replace(/^\d+[.)]\s*/, ""));
}
function renderCV(exp) {
  if (PAGE !== "cv") return;
  const link = S.cvLink, id = driveId(link);
  if (link) {
    const view = id ? `https://drive.google.com/file/d/${id}/preview` : link;
    const dl = id ? `https://drive.google.com/uc?export=download&id=${id}` : link;
    const open = id ? `https://drive.google.com/file/d/${id}/view` : link;
    $("#cvViewer").innerHTML = `<iframe src="${esc(view)}" title="CV" loading="lazy" allow="autoplay"></iframe>`;
    $("#cvPdfSec").classList.remove("hidden");
    $("#cvDl").href = dl; $("#cvDl").classList.remove("hidden");
    $("#cvOpen").href = open; $("#cvOpen").classList.remove("hidden");
  } else $("#cvNote").classList.remove("hidden");
  $("#cvPrint").onclick = () => window.print();

  const photo = S.cvPhoto || S.aboutImage || S.heroImageId;
  const contacts = [
    ["mail", S.contactEmail, `mailto:${S.contactEmail}`],
    ["phone", S.contactPhone, `tel:${String(S.contactPhone || "").replace(/[^\d+]/g, "")}`],
    ["map-pin", S.location, ""],
    ["globe", location.host, location.origin],
  ].filter((c) => c[1]);
  const sec = (title, body) => body ? `<section class="rs-sec"><h3>${esc(title)}</h3>${body}</section>` : "";
  const list = sortedExp(exp);
  $("#resume").innerHTML = `
    <header class="rs-head">
      ${photo ? `<img class="rs-photo" src="${esc(imgUrl(photo, 400))}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}
      <div class="rs-id"><h2>${esc(S.heroName)}</h2><p>${esc(S.heroRole)}</p></div>
      <ul class="rs-contact">${contacts.map(([ic, v, h]) => `<li><i data-lucide="${ic}"></i>${h ? `<a href="${esc(h)}">${esc(v)}</a>` : esc(v)}</li>`).join("")}</ul>
    </header>
    <div class="rs-body">
      <div class="rs-main">
        ${sec(T("cv.summary"), `<p>${esc(S.cvSummary || S.aboutText || S.heroDescription)}</p>`)}
        ${sec(T("cv.experience"), list.map((e) => `
          <div class="rs-item">
            <div class="rs-row"><b>${esc(e.role)}</b><span>${esc(e.info.label)}</span></div>
            <div class="rs-sub">${esc(e.company)}${e.type ? " · " + esc(e.type) : ""}</div>
            ${expLines(e).length ? `<ul>${expLines(e).map((l) => `<li>${esc(l)}</li>`).join("")}</ul>` : ""}
          </div>`).join(""))}
        ${sec(T("cv.education"), (S.education || []).map((e) => `
          <div class="rs-item"><div class="rs-row"><b>${esc(e.degree)}</b><span>${esc(e.year || "")}</span></div><div class="rs-sub">${esc(e.institute)}</div></div>`).join(""))}
      </div>
      <aside class="rs-side">
        ${sec(T("cv.skills"), (S.skills || []).map((s) => `<div class="rs-skill"><span>${esc(s.name)}</span><i><b style="width:${Math.min(100, +s.level || 0)}%"></b></i></div>`).join(""))}
        ${sec(T("cv.tools"), `<div class="rs-chips">${(S.tools || []).map((t) => `<span>${esc(t)}</span>`).join("")}</div>`)}
        ${S.languages ? sec(T("cv.languages"),`<p>${esc(S.languages)}</p>`) : ""}
      </aside>
    </div>`;
}

/* ============================================================
   Dome: infinite draggable gallery with 3D curvature
   ============================================================ */
class Dome {
  constructor(el, items) {
    this.el = el; this.items = items;
    this.x = 0; this.y = 0; this.vx = 0; this.vy = 0;
    this.drag = false; this.hover = false; this.visible = false; this.intro = 0;
    el.setAttribute("data-cursor", "Drag");
    el.insertAdjacentHTML("beforeend", `<div class="dome-hint"><i data-lucide="move"></i> ${esc(T("designs.hint"))}</div>`);
    this.preload();
    this.layout();
    addEventListener("resize", () => { clearTimeout(this._r); this._r = setTimeout(() => this.layout(), 200); });
    this.bind();
    new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      if (this.visible && !this.raf) this.loop();
    }, { threshold: 0.05 }).observe(el);
  }
  setItems(items) { this.items = items; this.preload(); this.tiles.forEach((t) => (t.idx = -1)); this.intro = 0; }
  src(p) { return imgUrl(p.thumbnailId || p.driveFileId, this.W < 640 ? 320 : 440); }
  // warm the browser cache so tiles never flash empty while dragging
  preload() {
    this.W = this.W || this.el.clientWidth;
    const list = this.items.slice(0, 60);
    const go = () => list.forEach((p) => { const i = new Image(); i.decoding = "async"; i.referrerPolicy = "no-referrer"; i.src = this.src(p); });
    (window.requestIdleCallback || ((f) => setTimeout(f, 300)))(go);
  }
  layout() {
    const el = this.el;
    this.W = el.clientWidth; this.H = el.clientHeight;
    const m = this.W < 640;
    this.tw = m ? 150 : 236; this.th = Math.round(this.tw * 1.25); this.gap = m ? 2 : 0;
    this.cw = this.tw + this.gap; this.ch = this.th + this.gap;
    this.C = Math.ceil(this.W / this.cw) + 2; this.R = Math.ceil(this.H / this.ch) + 2;
    $$(".tile", el).forEach((t) => t.remove());
    this.tiles = [];
    for (let r = 0; r < this.R; r++) for (let c = 0; c < this.C; c++) {
      const d = document.createElement("div");
      d.className = "tile"; d.dataset.cursor = "View";
      d.style.width = this.tw + "px"; d.style.height = this.th + "px";
      d.innerHTML = `<img alt="" draggable="false" referrerpolicy="no-referrer" decoding="async"><span class="tl"></span>`;
      el.appendChild(d);
      const img = d.firstChild;
      img.onload = () => d.classList.add("ok");
      this.tiles.push({ d, img, cap: d.lastChild, c, r, idx: -1 });
    }
  }
  bind() {
    const el = this.el;
    let sx, sy, lx, ly, lt, moved = 0;
    el.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      this.drag = true; moved = 0; sx = lx = e.clientX; sy = ly = e.clientY; lt = performance.now();
      this.vx = this.vy = 0; el.classList.add("dragging", "touched");
    });
    addEventListener("pointermove", (e) => {
      if (!this.drag) return;
      const dx = e.clientX - lx, dy = e.clientY - ly, now = performance.now(), dt = Math.max(1, now - lt);
      this.x += dx; this.y += dy; moved += Math.abs(dx) + Math.abs(dy);
      this.vx = (dx / dt) * 16; this.vy = (dy / dt) * 16;
      lx = e.clientX; ly = e.clientY; lt = now;
    });
    const up = (e) => {
      if (!this.drag) return;
      this.drag = false; el.classList.remove("dragging");
      if (moved < 6 && e.type === "pointerup") {
        const t = document.elementFromPoint(e.clientX, e.clientY)?.closest(".tile");
        const tile = t && this.tiles.find((x) => x.d === t);
        if (tile && tile.idx >= 0) openLightbox(this.items, tile.idx);
      }
    };
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    el.addEventListener("mouseenter", () => (this.hover = true));
    el.addEventListener("mouseleave", () => (this.hover = false));
  }
  loop() {
    if (!this.visible) { this.raf = null; return; }
    this.raf = requestAnimationFrame(() => this.loop());
    const n = this.items.length;
    if (!n) return;
    if (!this.drag) {
      this.x += this.vx; this.y += this.vy;
      this.vx *= 0.93; this.vy *= 0.93;
      if (Math.abs(this.vx) < 0.4 && !this.hover && !REDUCED) this.x -= 0.35; // gentle drift
    }
    this.intro = Math.min(1, this.intro + 0.018);
    const ease = 1 - Math.pow(1 - this.intro, 3);
    const { W, H, tw, th, cw, ch, C, R } = this;
    const spanX = C * cw, spanY = R * ch;
    for (const t of this.tiles) {
      const bx = t.c * cw + this.x;
      const wc = t.c - C * Math.floor(bx / spanX);
      const x = mod(bx, spanX) - cw;
      const by = t.r * ch + this.y + (mod(wc, 2) ? ch / 2 : 0);
      const wr = t.r - R * Math.floor(by / spanY);
      const y = mod(by, spanY) - ch;
      const idx = mod(wc * 5 + wr * 3 + wr * wc, n);
      if (idx !== t.idx) {
        t.idx = idx;
        const p = this.items[idx];
        const s = this.src(p);
        if (t.img.getAttribute("src") !== s) { t.d.classList.remove("ok"); t.img.src = s; if (t.img.complete && t.img.naturalWidth) t.d.classList.add("ok"); }
        t.cap.textContent = p.title || p.type || "View design";
      }
      const nx = (x + tw / 2 - W / 2) / (W / 2), ny = (y + th / 2 - H / 2) / (H / 2);
      const d = Math.sqrt(nx * nx + ny * ny);
      const sc = (1.02 - Math.min(d, 1.6) * 0.06) * (0.7 + 0.3 * ease);
      const op = Math.max(0.3, Math.min(1, 1.25 - d * 0.5)) * ease;
      t.d.style.transform = `translate3d(${x.toFixed(1)}px, ${(y + (1 - ease) * 60).toFixed(1)}px, 0) perspective(1200px) rotateY(${(-nx * 10).toFixed(2)}deg) rotateX(${(ny * 6).toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      t.d.style.opacity = op.toFixed(3);
      const z = Math.round(100 - d * 40);
      if (t.z !== z) { t.z = z; t.d.style.zIndex = z; }
    }
  }
}

/* ============================================================
   Coverflow: 3D video carousel
   ============================================================ */
class Coverflow {
  constructor(el, nav, items) {
    this.el = el; this.items = items.slice(0, 12); this.a = 0;
    if (!this.items.length) return;
    el.innerHTML = this.items.map((v, i) => `
      <div class="cf-card" data-i="${i}">
        <img src="${vThumb(v, "hqdefault")}" alt="" draggable="false" loading="lazy">
        <span class="play"><i data-lucide="play"></i></span>
        <span class="cf-t" data-yt="${v.id}">${esc(v.title || "")}</span>
      </div>`).join("");
    this.cards = $$(".cf-card", el);
    nav.innerHTML = `<button class="cf-arrow" data-d="-1" aria-label="Previous"><i data-lucide="arrow-left"></i></button>
      <div class="cf-dots">${this.items.map((_, i) => `<button data-i="${i}" aria-label="Video ${i + 1}"></button>`).join("")}</div>
      <button class="cf-arrow" data-d="1" aria-label="Next"><i data-lucide="arrow-right"></i></button>`;
    this.dots = $$(".cf-dots button", nav);
    $$(".cf-arrow", nav).forEach((b) => (b.onclick = () => this.go(this.a + +b.dataset.d, true)));
    this.dots.forEach((b) => (b.onclick = () => this.go(+b.dataset.i, true)));
    this.cards.forEach((c) => (c.onclick = () => {
      if (this.swiped) return;
      const i = +c.dataset.i;
      if (i === this.a) openLightbox(this.items, i); else this.go(i, true);
    }));
    let sx = 0;
    el.addEventListener("pointerdown", (e) => { sx = e.clientX; this.swiped = false; });
    el.addEventListener("pointerup", (e) => {
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 40) { this.swiped = true; this.go(this.a + (dx < 0 ? 1 : -1), true); }
    });
    el.addEventListener("mouseenter", () => (this.paused = true));
    el.addEventListener("mouseleave", () => (this.paused = false));
    this.timer = setInterval(() => { if (!this.paused && !document.hidden) this.go(this.a + 1); }, 4500);
    fillTitles(el);
    this.go(0);
  }
  go(i) {
    const n = this.items.length;
    this.a = mod(i, n);
    this.cards.forEach((c, k) => {
      let d = k - this.a;
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      const ad = Math.abs(d);
      c.style.transform = `translate(-50%, -50%) translateX(${d * 56}%) translateZ(${-ad * 120}px) rotateY(${-d * 28}deg) scale(${1 - Math.min(ad, 3) * 0.1})`;
      c.style.opacity = ad > 2.5 ? 0 : 1 - ad * 0.25;
      c.style.zIndex = 20 - ad;
      c.style.filter = ad ? `brightness(${1 - Math.min(ad, 2) * 0.28})` : "none";
      c.style.pointerEvents = ad > 2 ? "none" : "";
      c.classList.toggle("active", d === 0);
      c.dataset.cursor = d === 0 ? "Play" : "View";
    });
    this.dots.forEach((b, k) => b.classList.toggle("active", k === this.a));
  }
}
