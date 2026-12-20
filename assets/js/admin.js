// ============================================================
//  Admin panel
// ============================================================
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult,
  onAuthStateChanged, signOut, setPersistence, browserLocalPersistence,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  app, db, doc, setDoc, collection, getDocs, addDoc, updateDoc, deleteDoc, serverTimestamp,
  ADMIN_EMAIL, DEFAULTS, TEXTS, TEXT_DEFAULTS, loadSettings, loadCollection, sortItems, imgUrl, ytId, esc, writeCache,
} from "./core.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const icons = () => window.lucide && window.lucide.createIcons();
const auth = getAuth(app);
const PREVIEW = new URLSearchParams(location.search).has("preview");

let S = {}, projects = [], experience = [], messages = [];
let page = "dashboard", dirty = false, user = null;

/* ---------------- Auth ---------------- */
const isAdmin = (u) => !!u && String(u.email || "").toLowerCase() === ADMIN_EMAIL.toLowerCase();
let booted = false, domainBlocked = false;
const loginMsg = (html, isErr = true) => {
  const el = $("#loginErr");
  el.innerHTML = html;
  el.classList.toggle("ok", !isErr);
};
function explain(e) {
  const host = location.hostname;
  switch (e && e.code) {
    case "auth/unauthorized-domain":
      return `This website address (<b>${esc(host)}</b>) is not allowed to use Google login yet.<br>
        Fix: open <a href="https://console.firebase.google.com/project/gen-lang-client-0325649375/authentication/settings" target="_blank" rel="noopener">Firebase → Authentication → Settings → Authorized domains</a>,
        press <b>Add domain</b> and add <b>${esc(host)}</b>. Then try again.`;
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Login window was closed. Press the button again.";
    case "auth/network-request-failed":
      return "No internet connection. Check your connection and try again.";
    case "auth/operation-not-allowed":
      return `Google login is turned off for this Firebase project. Turn it on in
        <a href="https://console.firebase.google.com/project/gen-lang-client-0325649375/authentication/providers" target="_blank" rel="noopener">Firebase → Authentication → Sign-in method → Google</a>.`;
    default:
      return esc((e && (e.code || e.message)) || "Login failed. Please try again.");
  }
}

onAuthStateChanged(auth, async (u) => {
  user = u;
  const ok = isAdmin(u);
  $("#loginBtn").disabled = false;
  if (ok || PREVIEW) {
    $("#login").classList.add("hidden");
    $("#app").classList.remove("hidden");
    $("#previewBanner").classList.toggle("hidden", !!ok);
    if (!booted) { booted = true; await boot(); }
  } else {
    $("#app").classList.add("hidden");
    $("#login").classList.remove("hidden");
    if (!u && !domainBlocked && /Checking/.test($("#loginErr").textContent)) loginMsg("", false);
    if (u) {
      loginMsg(`<b>${esc(u.email)}</b> is not the admin account. Please sign in with <b>${esc(ADMIN_EMAIL)}</b>.`);
      $("#switchBtn").classList.remove("hidden");
    }
    icons();
  }
});
// Check up-front whether Google login is allowed on this web address, and explain if not.
(async () => {
  try {
    const key = app.options.apiKey;
    const cfg = await (await fetch(`https://identitytoolkit.googleapis.com/v1/projects?key=${key}`)).json();
    const list = cfg.authorizedDomains || [];
    if (list.length && !list.includes(location.hostname)) {
      domainBlocked = true;
      loginMsg(`Google login is not allowed on <b>${esc(location.hostname)}</b> yet, so sign-in will fail here.<br>
        Fix (1 minute): open <a href="https://console.firebase.google.com/project/gen-lang-client-0325649375/authentication/settings" target="_blank" rel="noopener">Firebase → Authentication → Settings → Authorized domains</a>
        → <b>Add domain</b> → type <b>${esc(location.hostname)}</b> → Add. Then reload this page.<br>
        <small>Allowed now: ${list.map(esc).join(", ")}</small>`);
    }
  } catch {}
})();
// result of a redirect login (used on phones / when popups are blocked)
getRedirectResult(auth).catch((e) => loginMsg(explain(e)));

$("#loginBtn").onclick = async () => {
  const btn = $("#loginBtn");
  loginMsg("Opening Google login…", false);
  btn.disabled = true;
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account", login_hint: ADMIN_EMAIL });
  try {
    await setPersistence(auth, browserLocalPersistence);
    await signInWithPopup(auth, provider);
    loginMsg("", false);
  } catch (e) {
    if (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment") {
      loginMsg("Popup was blocked — continuing in this tab…", false);
      try { await signInWithRedirect(auth, provider); return; } catch (e2) { loginMsg(explain(e2)); }
    } else loginMsg(explain(e));
  } finally { btn.disabled = false; }
};
$("#switchBtn").onclick = async () => { await signOut(auth); $("#switchBtn").classList.add("hidden"); $("#loginBtn").click(); };

async function boot() {
  [S, projects, experience] = await Promise.all([loadSettings(), loadCollection("projects"), loadCollection("experience")]);
  projects = sortItems(projects);
  experience = sortItems(experience);
  if (user) loadMessages().then(() => {
    buildMenu();
    $$("#menu button").forEach((b) => b.classList.toggle("active", b.dataset.p === page));
    if (page === "messages" || page === "dashboard") RENDER[page]();
    icons();
  });
  $("#sideUser").innerHTML = user
    ? `${user.photoURL ? `<img src="${user.photoURL}" alt="">` : ""}<div><b>${esc(user.displayName || "Admin")}</b><small>${esc(user.email)}</small></div><button class="icon-btn" id="logout" title="Sign out"><i data-lucide="log-out"></i></button>`
    : `<div><b>Preview</b><small>Not signed in</small></div>`;
  if ($("#logout")) $("#logout").onclick = () => signOut(auth);
  buildMenu();
  go(location.hash.slice(1) || "dashboard");
}
async function loadMessages() {
  try {
    const snap = await getDocs(collection(db, "messages"));
    messages = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
  } catch { messages = []; }
}

/* ---------------- Menu / routing ---------------- */
const PAGES = [
  ["Overview"],
  ["dashboard", "layout-dashboard", "Dashboard"],
  ["messages", "inbox", "Messages"],
  ["Content"],
  ["texts", "type", "Page Texts (all pages)"],
  ["hero", "sparkles", "Hero / Intro"],
  ["about", "user", "About & Stats"],
  ["cv", "file-text", "CV / Resume"],
  ["services", "briefcase", "Services"],
  ["skills", "gauge", "Skills & Tools"],
  ["experience", "milestone", "Experience"],
  ["education", "graduation-cap", "Education"],
  ["portfolio", "images", "Portfolio"],
  ["process", "workflow", "Work Process"],
  ["testimonials", "quote", "Testimonials"],
  ["pricing", "badge-dollar-sign", "Pricing"],
  ["faq", "circle-help", "FAQ"],
  ["contact", "contact", "Contact & Social"],
  ["Site"],
  ["settings", "settings", "Settings & Backup"],
];
function buildMenu() {
  const newCount = messages.filter((m) => m.status === "new").length;
  $("#menu").innerHTML = PAGES.map((p) => p.length === 1
    ? `<div class="grp">${p[0]}</div>`
    : `<button data-p="${p[0]}"><i data-lucide="${p[1]}"></i>${p[2]}${p[0] === "messages" && newCount ? `<span class="count">${newCount}</span>` : ""}</button>`).join("");
  $$("#menu button").forEach((b) => (b.onclick = () => go(b.dataset.p)));
  $("#menuBtn").onclick = () => toggleSide(true);
  $("#sideBg").onclick = () => toggleSide(false);
}
addEventListener("hashchange", () => { const p = location.hash.slice(1); if (booted && p && p !== page && RENDER[p]) go(p); });
function toggleSide(o) { $("#side").classList.toggle("open", o); $("#sideBg").classList.toggle("open", o); }
function go(p) {
  if (!RENDER[p]) p = "dashboard";
  page = p; location.hash = p;
  $$("#menu button").forEach((b) => b.classList.toggle("active", b.dataset.p === p));
  $("#pageTitle").textContent = PAGES.find((x) => x[0] === p)[2];
  toggleSide(false);
  RENDER[p]();
  icons();
  scrollTo(0, 0);
}

/* ---------------- Save settings ---------------- */
function markDirty() {
  dirty = true;
  $("#saveBtn").innerHTML = `<span class="dirty-dot"></span><span>Save changes</span>`;
}
$("#saveBtn").onclick = saveSettings;
async function saveSettings() {
  const btn = $("#saveBtn"); btn.disabled = true;
  try {
    const data = JSON.parse(JSON.stringify(S));
    data.updatedAt = new Date().toISOString();
    // full write (not merge) so removed texts/list items are really removed
    await setDoc(doc(db, "siteSettings", "main"), data);
    syncCache();
    dirty = false;
    btn.innerHTML = `<i data-lucide="check"></i><span>Saved</span>`; icons();
    toast("All changes saved ✓");
  } catch (e) {
    console.error(e); toast("Save failed: " + (e.code || e.message), true);
  } finally { btn.disabled = false; }
}
// keep the public site's saved copy in step, so changes show immediately on this device
function syncCache() {
  try { writeCache(JSON.parse(JSON.stringify({ settings: S, projects, experience }))); } catch {}
}
addEventListener("beforeunload", (e) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });
addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "s") { e.preventDefault(); saveSettings(); } });

/* ---------------- Field builders ---------------- */
function field(key, label, type = "text", opts = {}) {
  const v = S[key] ?? "";
  const id = "f_" + key;
  const cls = `field ${opts.full ? "full" : ""}`;
  const hint = opts.hint ? `<small>${opts.hint}</small>` : "";
  if (type === "textarea") return `<label class="${cls}"><span>${label}</span><textarea data-k="${key}" rows="${opts.rows || 4}">${esc(v)}</textarea>${hint}</label>`;
  if (type === "switch") return `<label class="switch ${opts.full ? "full" : ""}"><span>${label}</span><input type="checkbox" data-k="${key}" data-t="bool" ${v !== false ? "checked" : ""}></label>`;
  if (type === "tags") return `<label class="${cls}"><span>${label}</span><input data-k="${key}" data-t="tags" value="${esc((v || []).join(", "))}">${hint || "<small>Separate with commas</small>"}</label>`;
  if (type === "image") return `<label class="${cls}"><span>${label}</span><div class="img-field"><img src="${esc(imgUrl(v, 200))}" onerror="this.style.visibility='hidden'" alt=""><input id="${id}" data-k="${key}" data-t="image" value="${esc(v)}" placeholder="Google Drive share link or image URL"></div>${hint}</label>`;
  if (type === "color") return `<label class="${cls}"><span>${label}</span><input type="color" data-k="${key}" value="${esc(v)}">${hint}</label>`;
  return `<label class="${cls}"><span>${label}</span><input data-k="${key}" value="${esc(v)}" ${opts.ph ? `placeholder="${esc(opts.ph)}"` : ""}>${hint}</label>`;
}
function bindFields(root = $("#content")) {
  $$("[data-k]", root).forEach((el) => {
    const ev = el.type === "checkbox" || el.type === "color" ? "change" : "input";
    el.addEventListener(ev, () => {
      const k = el.dataset.k, t = el.dataset.t;
      S[k] = t === "bool" ? el.checked : t === "tags" ? el.value.split(",").map((x) => x.trim()).filter(Boolean) : el.value;
      if (t === "image") { const im = el.previousElementSibling; im.style.visibility = "visible"; im.src = imgUrl(el.value, 200); }
      markDirty();
    });
  });
}
const card = (title, hint, body, icon = "") =>
  `<div class="card"><h3>${icon ? `<i data-lucide="${icon}"></i>` : ""}${title}</h3>${hint ? `<p class="hint">${hint}</p>` : `<div style="height:14px"></div>`}${body}</div>`;
const DRIVE_HINT = "Paste a Google Drive share link (set to “Anyone with the link”) or any image URL.";

/* ---------------- Generic list editor (arrays in settings) ---------------- */
function listEditor(key, spec, newItem, title, hint) {
  const arr = (S[key] = S[key] || []);
  const item = (it, i) => `
    <div class="li" data-i="${i}">
      <div class="handle">
        <button data-act="up" title="Move up"><i data-lucide="chevron-up"></i></button>
        <button data-act="down" title="Move down"><i data-lucide="chevron-down"></i></button>
      </div>
      <div class="li-body">${spec.map((f) => {
        const v = it[f.k] ?? "";
        const w = f.wide ? "wide" : "";
        if (f.t === "textarea") return `<label class="field ${w}"><span>${f.l}</span><textarea data-f="${f.k}" rows="${f.rows || 3}">${esc(v)}</textarea></label>`;
        if (f.t === "lines") return `<label class="field ${w}"><span>${f.l}</span><textarea data-f="${f.k}" data-t="lines" rows="4">${esc((v || []).join("\n"))}</textarea><small>One per line</small></label>`;
        if (f.t === "bool") return `<label class="switch ${w}"><span>${f.l}</span><input type="checkbox" data-f="${f.k}" data-t="bool" ${v ? "checked" : ""}></label>`;
        if (f.t === "range") return `<label class="field ${w}"><span>${f.l}: <b>${+v || 0}%</b></span><input type="range" min="0" max="100" data-f="${f.k}" data-t="num" value="${+v || 0}"></label>`;
        if (f.t === "num") return `<label class="field ${w}"><span>${f.l}</span><input type="number" min="1" max="5" data-f="${f.k}" data-t="num" value="${esc(v)}"></label>`;
        return `<label class="field ${w}"><span>${f.l}</span><input data-f="${f.k}" value="${esc(v)}" ${f.ph ? `placeholder="${esc(f.ph)}"` : ""}>${f.hint ? `<small>${f.hint}</small>` : ""}</label>`;
      }).join("")}</div>
      <button class="icon-btn del" data-act="del" title="Delete"><i data-lucide="trash-2"></i></button>
    </div>`;
  const html = card(title, hint, `<div class="list" id="list_${key}">${arr.map(item).join("") || `<div class="empty">Nothing here yet.</div>`}</div>
    <button class="btn ghost add-row" id="add_${key}"><i data-lucide="plus"></i> Add new</button>`);
  setTimeout(() => {
    const root = $("#list_" + key);
    if (!root) return;
    const rerender = () => { RENDER[page](); icons(); };
    $("#add_" + key).onclick = () => { arr.push(structuredClone(newItem)); markDirty(); rerender(); };
    $$(".li", root).forEach((row) => {
      const i = +row.dataset.i;
      $$("[data-f]", row).forEach((el) => el.addEventListener(el.type === "checkbox" ? "change" : "input", () => {
        const t = el.dataset.t;
        arr[i][el.dataset.f] = t === "bool" ? el.checked : t === "num" ? +el.value : t === "lines" ? el.value.split("\n").map((x) => x.trim()).filter(Boolean) : el.value;
        if (el.type === "range") el.previousElementSibling.querySelector("b").textContent = el.value + "%";
        markDirty();
      }));
      $$("[data-act]", row).forEach((b) => (b.onclick = () => {
        const a = b.dataset.act;
        if (a === "del") { if (!confirm("Delete this item?")) return; arr.splice(i, 1); }
        if (a === "up" && i > 0) [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
        if (a === "down" && i < arr.length - 1) [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
        markDirty(); rerender();
      }));
    });
  });
  return html;
}

/* ---------------- Pages ---------------- */
const C = () => $("#content");
const RENDER = {
  dashboard() {
    const designs = projects.filter((p) => !ytId(p.driveFileId) && p.category !== "Video").length;
    const kpi = (ic, n, l) => `<div class="kpi"><span class="ic"><i data-lucide="${ic}"></i></span><div><b>${n}</b><span>${l}</span></div></div>`;
    C().innerHTML = `
      <div class="kpis">${kpi("palette", designs, "Designs")}${kpi("film", projects.length - designs, "Videos")}
        ${kpi("milestone", experience.length, "Experiences")}${kpi("inbox", messages.filter((m) => m.status === "new").length, "New messages")}</div>
      ${card("Quick actions", "Jump straight to the most common edits.", `<div class="quick">
        <button data-go="texts"><i data-lucide="type"></i> Edit any text on the site</button>
        <button data-go="cv"><i data-lucide="file-text"></i> Upload / change CV</button>
        <button data-go="portfolio-add"><i data-lucide="image-plus"></i> Add portfolio item</button>
        <button data-go="experience"><i data-lucide="milestone"></i> Edit experience</button>
        <button data-go="hero"><i data-lucide="sparkles"></i> Edit hero text & photo</button>
        <button data-go="testimonials"><i data-lucide="quote"></i> Add a testimonial</button>
        <button data-go="settings"><i data-lucide="palette"></i> Change theme colour</button>
        <button data-go="messages"><i data-lucide="inbox"></i> Read messages</button></div>`, "zap")}
      ${card("Recent messages", "", messages.slice(0, 4).map(msgHtml).join("") || `<div class="empty">No messages yet.</div>`, "inbox")}
      ${card("How editing works", "", `<p class="hint" style="margin:0;line-height:1.8">
        • Text, services, skills, FAQ, etc. → edit, then press <b>Save changes</b> (or Ctrl+S).<br>
        • Portfolio & Experience items save instantly when you press Save inside their popup.<br>
        • Images: upload to Google Drive → Share → “Anyone with the link” → copy link → paste here.<br>
        • Videos: paste a YouTube link.</p>`, "info")}`;
    $$("[data-go]").forEach((b) => (b.onclick = () => {
      if (b.dataset.go === "portfolio-add") { go("portfolio"); projectModal(); } else go(b.dataset.go);
    }));
    bindMsgActions();
  },

  hero() {
    C().innerHTML = card("Intro section", "The first thing visitors see.", `<div class="grid2">
      ${field("heroName", "Full name")}
      ${field("heroRole", "Main title", "text", { hint: "Used when typing roles are empty" })}
      ${field("heroRoles", "Typing animation roles", "tags", { full: true, hint: "Comma separated — e.g. Graphic Designer, Video Editor" })}
      ${field("heroDescription", "Short introduction", "textarea", { full: true, rows: 3 })}
      ${field("heroImageId", "Hero image (square 1080×1080)", "image", { full: true, hint: "Use a square 1080×1080 px image. " + DRIVE_HINT })}
      ${field("available", "Show “available” badge", "switch")}
      ${field("availableText", "Badge text")}
    </div>`, "sparkles");
    bindFields();
  },

  about() {
    C().innerHTML = card("About me", "Write *word* to show a word in the accent colour.", `<div class="grid2">
      ${field("aboutImage", "About page photo", "image", { full: true, hint: "Portrait photo (4:5 looks best). Empty = uses the hero image. " + DRIVE_HINT })}
      ${field("aboutBadge", "Photo badge — title", "text", { hint: "e.g. Since 2024 (empty = hide badge)" })}
      ${field("aboutBadgeSub", "Photo badge — small text")}
      ${field("aboutTitle", "Heading", "text", { full: true })}
      ${field("aboutText", "About text", "textarea", { full: true, rows: 6 })}
      ${field("location", "Location")}${field("languages", "Languages")}
    </div>`, "user")
    + card("Counters", "Numbers animate when scrolled into view (e.g. 350+).", `<div class="grid2">
      ${field("yearsExperience", "Years of experience")}${field("projectsDone", "Projects done")}
      ${field("happyClients", "Happy clients")}${field("videosEdited", "Videos edited", "text", { hint: "Leave empty to hide" })}
    </div>`, "bar-chart-3");
    bindFields();
  },

  texts() {
    S.texts = S.texts || {};
    C().innerHTML = `
      <div class="card"><div class="toolbar" style="margin:0">
        <input id="txSearch" placeholder="Search a text… (e.g. Hire, Services, Download)" style="flex:1;min-width:220px">
      </div><p class="hint" style="margin:12px 0 0">Every heading, button and label on the website. Leave a box empty to keep the default (shown in grey).
      Write <b>*word*</b> to show that word in the accent colour — e.g. <code>Selected *designs*</code>.</p></div>
      ${TEXTS.map(([group, rows]) => card(group, "", `<div class="grid2">${rows.map(([k, def, long]) => {
        const v = S.texts[k] ?? "";
        const input = long
          ? `<textarea data-tx="${k}" rows="3" placeholder="${esc(def)}">${esc(v)}</textarea>`
          : `<input data-tx="${k}" value="${esc(v)}" placeholder="${esc(def)}">`;
        return `<label class="field tx-row ${long ? "full" : ""}" data-s="${esc((k + " " + def + " " + v).toLowerCase())}"><span>${esc(k.split(".")[1].replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase()))}</span>${input}</label>`;
      }).join("")}</div>`, "type")).join("")}`;
    $$("[data-tx]").forEach((el) => el.addEventListener("input", () => {
      const k = el.dataset.tx, v = el.value;
      if (v.trim() === "" || v === TEXT_DEFAULTS[k]) delete S.texts[k]; else S.texts[k] = v;
      markDirty();
    }));
    $("#txSearch").oninput = (e) => {
      const q = e.target.value.trim().toLowerCase();
      $$(".tx-row").forEach((r) => r.classList.toggle("hidden", !!q && !r.dataset.s.includes(q)));
      $$("#content > .card").forEach((c, i) => { if (i) c.classList.toggle("hidden", !!q && !$$(".tx-row:not(.hidden)", c).length); });
    };
  },

  cv() {
    C().innerHTML = card("CV file (PDF)", "Upload your CV PDF to Google Drive → Share → “Anyone with the link” → copy the link and paste it here. Visitors can then view it on the CV page and download it.", `<div class="grid2">
      ${field("cvLink", "CV PDF link", "text", { full: true, ph: "https://drive.google.com/file/d/…/view" })}
    </div>${S.cvLink ? `<p class="hint" style="margin:10px 0 0">✓ Linked. <a href="cv.html" target="_blank" style="color:var(--accent)">Open the CV page ↗</a></p>` : ""}`, "file-text")
    + card("Online resume", "The CV page also shows a printable resume built from your Experience, Education, Skills and Contact info. These fields are only for the resume.", `<div class="grid2">
      ${field("cvPhoto", "Resume photo", "image", { full: true, hint: "Empty = uses the About photo. " + DRIVE_HINT })}
      ${field("cvSummary", "Profile summary", "textarea", { full: true, rows: 5, hint: "Empty = uses your About text" })}
    </div>`, "user-round")
    + card("Labels", "", `<p class="hint" style="margin:0">Button and heading texts of the CV page are in <a href="#texts" style="color:var(--accent)">Page Texts → CV page</a>.</p>`, "type");
    bindFields();
  },

  services() {
    C().innerHTML = listEditor("services", [
      { k: "icon", l: "Icon name", hint: "From lucide.dev/icons — e.g. palette, film, camera, pen-tool" },
      { k: "title", l: "Title" }, { k: "desc", l: "Description", t: "textarea", wide: true },
    ], { icon: "sparkles", title: "New service", desc: "" }, "Services", "Shown as animated cards. Also used in the contact form dropdown.");
  },

  skills() {
    C().innerHTML = card("Software / tools", "Shown as chips and in the scrolling marquee.", field("tools", "Tools", "tags", { full: true }), "wrench")
      + listEditor("skills", [{ k: "name", l: "Skill" }, { k: "level", l: "Level", t: "range" }],
        { name: "New skill", level: 80 }, "Skill bars", "Progress bars animate on scroll.");
    bindFields();
  },

  education() {
    C().innerHTML = listEditor("education", [
      { k: "degree", l: "Degree", wide: true }, { k: "institute", l: "Institute" }, { k: "year", l: "Year / Result", ph: "e.g. 2020 · CGPA 3.5" },
    ], { degree: "", institute: "", year: "" }, "Education", "");
  },

  process() {
    C().innerHTML = listEditor("process", [{ k: "title", l: "Step title" }, { k: "desc", l: "Description", t: "textarea", wide: true }],
      { title: "New step", desc: "" }, "Work process", "Numbered steps shown in the “How I work” section.");
  },

  testimonials() {
    C().innerHTML = listEditor("testimonials", [
      { k: "clientName", l: "Client name" }, { k: "role", l: "Company / role" },
      { k: "rating", l: "Rating (1–5)", t: "num" }, { k: "photo", l: "Photo (optional)", hint: "Drive link or image URL" },
      { k: "content", l: "What they said", t: "textarea", wide: true },
    ], { clientName: "", role: "", rating: 5, photo: "", content: "" }, "Client testimonials",
    "Only add real feedback from your clients. The section stays hidden until at least one testimonial exists.");
  },

  pricing() {
    C().innerHTML = card("Visibility", "", field("showPricing", "Show the pricing section on the website", "switch", { full: true }), "eye")
      + listEditor("packages", [
        { k: "name", l: "Package name" }, { k: "price", l: "Price", ph: "e.g. ৳1,500 or Custom quote" },
        { k: "highlight", l: "Highlight as most popular", t: "bool" }, { k: "features", l: "Features", t: "lines", wide: true },
      ], { name: "New package", price: "", highlight: false, features: [] }, "Packages", "The “Get started” button opens WhatsApp with the package name.");
    bindFields();
  },

  faq() {
    C().innerHTML = listEditor("faqs", [{ k: "q", l: "Question", wide: true }, { k: "a", l: "Answer", t: "textarea", wide: true }],
      { q: "", a: "" }, "Frequently asked questions", "");
  },

  contact() {
    C().innerHTML = card("Contact info", "", `<div class="grid2">
      ${field("contactEmail", "Email")}${field("contactPhone", "Phone")}
      ${field("whatsappNumber", "WhatsApp number", "text", { hint: "Country code + number, e.g. 8801828380707" })}
    </div>`, "contact")
    + card("Social links", "Leave empty to hide an icon.", `<div class="grid2">
      ${field("facebookUrl", "Facebook")}${field("instagramUrl", "Instagram")}
      ${field("youtubeUrl", "YouTube")}${field("linkedinUrl", "LinkedIn")}${field("behanceUrl", "Behance")}
    </div>`, "share-2");
    bindFields();
  },

  settings() {
    const secs = Object.keys(DEFAULTS.sections);
    C().innerHTML = card("Theme", "", `<div class="grid3">${field("accent", "Accent colour", "color")}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">${["#22c55e", "#10b981", "#06b6d4", "#3b82f6", "#8b5cf6", "#f59e0b", "#f43f5e"].map((c) =>
        `<button class="icon-btn" data-color="${c}" style="background:${c}" title="${c}"></button>`).join("")}</div>`, "palette")
    + card("Show / hide sections", "", `<div class="grid3">${secs.map((s) =>
      `<label class="switch"><span style="text-transform:capitalize">${s}</span><input type="checkbox" data-sec="${s}" ${S.sections[s] !== false ? "checked" : ""}></label>`).join("")}</div>`, "eye")
    + card("SEO & footer", "", `<div class="grid2">${field("seoTitle", "Browser tab title", "text", { full: true })}
      ${field("seoDescription", "Search description", "textarea", { full: true, rows: 2 })}
      ${field("footerTag", "Footer tab text", "text", { hint: "e.g. Graphic Designer, Chattogram" })}${field("footerText", "Footer bottom line")}</div>`, "search")
    + card("Backup", "Download all content as a JSON file, or restore from one (then press Save).", `
      <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn ghost" id="exportBtn"><i data-lucide="download"></i> Export backup</button>
      <label class="btn ghost"><i data-lucide="upload"></i> Import settings<input type="file" id="importFile" accept=".json" hidden></label>
      <button class="btn danger" id="resetBtn"><i data-lucide="rotate-ccw"></i> Reset texts to defaults</button></div>`, "database");
    bindFields();
    $$("[data-color]").forEach((b) => (b.onclick = () => { S.accent = b.dataset.color; markDirty(); RENDER.settings(); icons(); }));
    $$("[data-sec]").forEach((el) => el.addEventListener("change", () => { S.sections[el.dataset.sec] = el.checked; markDirty(); }));
    $("#exportBtn").onclick = () => {
      const blob = new Blob([JSON.stringify({ settings: S, projects, experience }, null, 2)], { type: "application/json" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
      a.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    };
    $("#importFile").onchange = async (e) => {
      try { const j = JSON.parse(await e.target.files[0].text()); S = { ...S, ...(j.settings || j) }; markDirty(); toast("Imported — press Save to publish"); RENDER.settings(); icons(); }
      catch { toast("Invalid file", true); }
    };
    $("#resetBtn").onclick = () => {
      if (!confirm("Reset all texts/lists to defaults? (Images, contact and stats are kept.) You still need to press Save.")) return;
      const keep = ["heroImageId", "cvLink", "cvPhoto", "aboutImage", "contactEmail", "contactPhone", "whatsappNumber", "facebookUrl", "instagramUrl", "youtubeUrl", "linkedinUrl", "behanceUrl", "yearsExperience", "projectsDone", "happyClients"];
      const kept = Object.fromEntries(keep.map((k) => [k, S[k]]));
      S = { ...structuredClone(DEFAULTS), ...kept, texts: {} }; markDirty(); RENDER.settings(); icons();
    };
  },

  /* ---- Experience (Firestore collection) ---- */
  experience() {
    C().innerHTML = card("Work experience", "Saved instantly. Use “Order” to control position (lower = first). Write each responsibility on its own line.", `
      <div class="list">${experience.map((e, i) => `
        <div class="li" style="grid-template-columns:1fr auto">
          <div><b>${esc(e.role)}</b><div class="hint" style="margin:2px 0 0">${esc(e.company)} · ${esc(e.period)}</div></div>
          <div style="display:flex;gap:6px"><button class="icon-btn" data-edit="${i}"><i data-lucide="pencil"></i></button>
          <button class="icon-btn del" data-del="${i}"><i data-lucide="trash-2"></i></button></div>
        </div>`).join("") || `<div class="empty">No experience yet.</div>`}</div>
      <button class="btn ghost add-row" id="addExp"><i data-lucide="plus"></i> Add experience</button>`, "milestone");
    $("#addExp").onclick = () => expModal();
    $$("[data-edit]").forEach((b) => (b.onclick = () => expModal(experience[+b.dataset.edit])));
    $$("[data-del]").forEach((b) => (b.onclick = async () => {
      const e = experience[+b.dataset.del];
      if (!confirm(`Delete “${e.role}”?`)) return;
      try { await deleteDoc(doc(db, "experience", e.id)); experience = experience.filter((x) => x !== e); syncCache(); toast("Deleted"); RENDER.experience(); icons(); }
      catch (err) { toast("Delete failed: " + (err.code || err.message), true); }
    }));
  },

  /* ---- Portfolio (Firestore collection) ---- */
  portfolio() {
    const types = [...new Set(projects.map((p) => p.type).filter(Boolean))];
    C().innerHTML = `
      <div class="toolbar">
        <button class="btn primary" id="addProj"><i data-lucide="image-plus"></i> Add item</button>
        <div class="seg" id="seg">${["All", "Design", "Video"].map((s) => `<button data-s="${s}" class="${pf.cat === s ? "active" : ""}">${s}</button>`).join("")}</div>
        <select id="ptype"><option value="">All types</option>${types.map((t) => `<option ${pf.type === t ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>
        <input id="psearch" placeholder="Search title…" value="${esc(pf.q)}">
        <span class="hint" style="margin:0 0 0 auto">${projects.length} items</span>
      </div>
      <div class="pgrid" id="pgrid"></div>`;
    $("#addProj").onclick = () => projectModal();
    $$("#seg button").forEach((b) => (b.onclick = () => { pf.cat = b.dataset.s; RENDER.portfolio(); icons(); }));
    $("#ptype").onchange = (e) => { pf.type = e.target.value; drawProjects(); };
    $("#psearch").oninput = (e) => { pf.q = e.target.value; drawProjects(); };
    drawProjects();
  },

  /* ---- Messages ---- */
  messages() {
    C().innerHTML = messages.length ? messages.map(msgHtml).join("")
      : `<div class="card empty">${user ? "No messages yet." : "Sign in to read messages."}</div>`;
    bindMsgActions();
  },
};

/* ---------------- Portfolio helpers ---------------- */
const pf = { cat: "All", type: "", q: "" };
const isVid = (p) => !!ytId(p.driveFileId) || p.category === "Video";
function drawProjects() {
  const list = projects.filter((p) =>
    (pf.cat === "All" || (pf.cat === "Video") === isVid(p)) &&
    (!pf.type || p.type === pf.type) &&
    (!pf.q || (p.title || "").toLowerCase().includes(pf.q.toLowerCase())));
  $("#pgrid").innerHTML = list.map((p) => `
    <div class="pcard">
      <div class="thumb"><img src="${esc(imgUrl(p.thumbnailId || p.driveFileId, 400))}" loading="lazy" alt="" referrerpolicy="no-referrer">
        <span class="tag">${isVid(p) ? "Video" : "Design"}${p.type ? " · " + esc(p.type) : ""}</span>${p.featured ? `<span class="star">★</span>` : ""}</div>
      <div class="meta"><span title="${esc(p.title || "")}">#${p.order ?? "–"} ${esc(p.title || "Untitled")}</span>
        <button class="icon-btn" data-pe="${p.id}" title="Edit"><i data-lucide="pencil"></i></button>
        <button class="icon-btn del" data-pd="${p.id}" title="Delete"><i data-lucide="trash-2"></i></button></div>
    </div>`).join("") || `<div class="empty" style="grid-column:1/-1">No items match.</div>`;
  $$("[data-pe]").forEach((b) => (b.onclick = () => projectModal(projects.find((p) => p.id === b.dataset.pe))));
  $$("[data-pd]").forEach((b) => (b.onclick = async () => {
    if (!confirm("Delete this portfolio item?")) return;
    try { await deleteDoc(doc(db, "projects", b.dataset.pd)); projects = projects.filter((p) => p.id !== b.dataset.pd); syncCache(); toast("Deleted"); drawProjects(); icons(); }
    catch (err) { toast("Delete failed: " + (err.code || err.message), true); }
  }));
  icons();
}

function projectModal(p) {
  const isNew = !p;
  p = p || { category: "Design", driveFileId: "", title: "", type: "", thumbnailId: "", featured: false, order: (Math.max(0, ...projects.map((x) => x.order || 0)) + 1) };
  const types = [...new Set(projects.map((x) => x.type).filter(Boolean))];
  openModal(`
    <h3>${isNew ? "Add portfolio item" : "Edit portfolio item"}</h3>
    <img class="modal-prev" id="mPrev" src="${esc(imgUrl(p.thumbnailId || p.driveFileId, 800))}" onerror="this.style.display='none'" alt="">
    <div class="grid2">
      <label class="field full"><span>Image / video link *</span><input id="mLink" value="${esc(p.driveFileId)}" placeholder="Google Drive link or YouTube link"><small>Images: Google Drive link. Videos: YouTube link (or Drive video link).</small></label>
      <label class="field"><span>Category</span><select id="mCat"><option ${p.category === "Design" ? "selected" : ""}>Design</option><option ${p.category === "Video" ? "selected" : ""}>Video</option></select></label>
      <label class="field"><span>Type (filter tab)</span><input id="mType" list="typeList" value="${esc(p.type || "")}" placeholder="e.g. Poster, Thumbnail, Logo"><datalist id="typeList">${types.map((t) => `<option value="${esc(t)}">`).join("")}</datalist></label>
      <label class="field full"><span>Title (optional)</span><input id="mTitle" value="${esc(p.title || "")}"></label>
      <label class="field"><span>Order</span><input id="mOrder" type="number" value="${esc(p.order ?? "")}"><small>Lower numbers appear first</small></label>
      <label class="field"><span>Custom thumbnail (optional)</span><input id="mThumb" value="${esc(p.thumbnailId || "")}" placeholder="Drive link"></label>
      <label class="switch full"><span>Feature in the video showcase</span><input type="checkbox" id="mFeat" ${p.featured ? "checked" : ""}></label>
    </div>
    <div class="modal-acts"><button class="btn ghost" id="mCancel">Cancel</button><button class="btn primary" id="mSave"><i data-lucide="save"></i> Save</button></div>`);
  const prev = () => { const el = $("#mPrev"); el.style.display = ""; el.src = imgUrl($("#mThumb").value || $("#mLink").value, 800); };
  $("#mLink").oninput = () => { if (ytId($("#mLink").value)) $("#mCat").value = "Video"; prev(); };
  $("#mThumb").oninput = prev;
  $("#mCancel").onclick = closeModal;
  $("#mSave").onclick = async () => {
    const data = {
      driveFileId: $("#mLink").value.trim(), category: $("#mCat").value, type: $("#mType").value.trim(),
      title: $("#mTitle").value.trim(), order: +$("#mOrder").value || 0, thumbnailId: $("#mThumb").value.trim(), featured: $("#mFeat").checked,
    };
    if (!data.driveFileId) return toast("Link is required", true);
    $("#mSave").disabled = true;
    try {
      if (isNew) {
        const ref = await addDoc(collection(db, "projects"), { ...data, createdAt: serverTimestamp() });
        projects.push({ id: ref.id, ...data, createdAt: new Date().toISOString() });
      } else {
        await updateDoc(doc(db, "projects", p.id), data);
        Object.assign(p, data);
      }
      projects = sortItems(projects);
      syncCache(); closeModal(); toast("Saved ✓"); if (page === "portfolio") RENDER.portfolio(); icons();
    } catch (err) { toast("Save failed: " + (err.code || err.message), true); $("#mSave").disabled = false; }
  };
}

function expModal(e) {
  const isNew = !e;
  e = e || { company: "", role: "", period: "", description: "", order: 0 };
  openModal(`
    <h3>${isNew ? "Add experience" : "Edit experience"}</h3>
    <div class="grid2">
      <label class="field"><span>Job title *</span><input id="eRole" value="${esc(e.role)}"></label>
      <label class="field"><span>Company *</span><input id="eCo" value="${esc(e.company)}"></label>
      <label class="field"><span>Period *</span><input id="ePer" value="${esc(e.period)}" placeholder="16/03/2024–Present"><small>Write “Present” for your current job</small></label>
      <label class="field"><span>Order</span><input id="eOrd" type="number" value="${esc(e.order ?? 0)}"><small>0 = sorted by date automatically</small></label>
      <label class="field"><span>Location</span><input id="eLoc" value="${esc(e.location || "")}" placeholder="Chattogram"><small>Empty = taken from text after the comma in company</small></label>
      <label class="field"><span>Employment type</span><input id="eType" value="${esc(e.type || "")}" placeholder="Full-time / Part-time / Freelance"></label>
      <label class="field full"><span>Skills used (tags)</span><input id="eSkills" value="${esc(Array.isArray(e.skills) ? e.skills.join(", ") : e.skills || "")}" placeholder="Photoshop, Premiere Pro, Photography"><small>Comma separated</small></label>
      <label class="field full"><span>Responsibilities</span><textarea id="eDesc" rows="7">${esc(e.description)}</textarea><small>One per line</small></label>
    </div>
    <div class="modal-acts"><button class="btn ghost" id="mCancel">Cancel</button><button class="btn primary" id="mSave"><i data-lucide="save"></i> Save</button></div>`);
  $("#mCancel").onclick = closeModal;
  $("#mSave").onclick = async () => {
    const data = { role: $("#eRole").value.trim(), company: $("#eCo").value.trim(), period: $("#ePer").value.trim(), description: $("#eDesc").value, order: +$("#eOrd").value || 0,
      location: $("#eLoc").value.trim(), type: $("#eType").value.trim(),
      skills: $("#eSkills").value.split(",").map((x) => x.trim()).filter(Boolean) };
    if (!data.role || !data.company || !data.period) return toast("Title, company and period are required", true);
    $("#mSave").disabled = true;
    try {
      if (isNew) {
        const ref = await addDoc(collection(db, "experience"), { ...data, createdAt: serverTimestamp() });
        experience.push({ id: ref.id, ...data });
      } else {
        await updateDoc(doc(db, "experience", e.id), { ...data, updatedAt: serverTimestamp() });
        Object.assign(e, data);
      }
      syncCache(); closeModal(); toast("Saved ✓"); RENDER.experience(); icons();
    } catch (err) { toast("Save failed: " + (err.code || err.message), true); $("#mSave").disabled = false; }
  };
}

/* ---------------- Messages helpers ---------------- */
function msgHtml(m) {
  const date = m.createdAt?.toDate ? m.createdAt.toDate().toLocaleString() : "";
  return `<div class="msg ${m.status === "new" ? "new" : ""}">
    <div class="msg-h"><div><b>${esc(m.name)}</b> <small>· ${esc(m.email)}</small></div><div><span class="status ${m.status}">${esc(m.status || "")}</span> <small>${date}</small></div></div>
    ${m.subject ? `<small style="color:var(--accent)">${esc(m.subject)}</small>` : ""}
    <p>${esc(m.message)}</p>
    <div class="acts">
      <a class="btn ghost sm" href="mailto:${esc(m.email)}?subject=${encodeURIComponent("Re: " + (m.subject || "Your message"))}" data-reply="${m.id}"><i data-lucide="reply"></i> Reply by email</a>
      ${m.status === "new" ? `<button class="btn ghost sm" data-read="${m.id}"><i data-lucide="check"></i> Mark read</button>` : ""}
      <button class="btn danger sm" data-mdel="${m.id}"><i data-lucide="trash-2"></i> Delete</button>
    </div></div>`;
}
function bindMsgActions() {
  const setStatus = async (id, status) => {
    try { await updateDoc(doc(db, "messages", id), { status }); messages.find((m) => m.id === id).status = status; buildMenu(); go(page); }
    catch (err) { toast("Failed: " + (err.code || err.message), true); }
  };
  $$("[data-read]").forEach((b) => (b.onclick = () => setStatus(b.dataset.read, "read")));
  $$("[data-reply]").forEach((b) => b.addEventListener("click", () => setTimeout(() => setStatus(b.dataset.reply, "replied"), 300)));
  $$("[data-mdel]").forEach((b) => (b.onclick = async () => {
    if (!confirm("Delete this message permanently?")) return;
    try { await deleteDoc(doc(db, "messages", b.dataset.mdel)); messages = messages.filter((m) => m.id !== b.dataset.mdel); buildMenu(); go(page); toast("Deleted"); }
    catch (err) { toast("Failed: " + (err.code || err.message), true); }
  }));
}

/* ---------------- Modal / toast ---------------- */
function openModal(html) { $("#modalCard").innerHTML = html; $("#modal").classList.add("open"); icons(); }
function closeModal() { $("#modal").classList.remove("open"); }
$("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") closeModal(); });
function toast(msg, err = false) {
  const t = $("#toast"); t.textContent = msg; t.classList.toggle("err", err); t.classList.add("show");
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 3200);
}
