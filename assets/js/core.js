// ============================================================
//  Core: Firebase connection, default content, shared helpers
//  (used by both index.html and admin.html)
// ============================================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore, doc, getDoc, setDoc, collection, getDocs, addDoc, updateDoc, deleteDoc, serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { SEED } from "./seed.js";

export const firebaseConfig = {
  projectId: "gen-lang-client-0325649375",
  appId: "1:738754140926:web:4dbe05c3d43c5f28d663af",
  apiKey: "AIzaSyDhIA4ukHH8OXDNOdZue-eaxcFfxYeIt2c",
  authDomain: "gen-lang-client-0325649375.firebaseapp.com",
  storageBucket: "gen-lang-client-0325649375.firebasestorage.app",
  messagingSenderId: "738754140926",
};
export const DATABASE_ID = "ai-studio-4cac2b91-8b3e-4dbe-8b81-600bda0fc2be";
export const ADMIN_EMAIL = "hamid0524567@gmail.com";

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, DATABASE_ID);
export { doc, getDoc, setDoc, collection, getDocs, addDoc, updateDoc, deleteDoc, serverTimestamp };

// ---------- Default content (everything here is editable from /admin) ----------
export const DEFAULTS = {
  heroName: "Hamid Hossen",
  heroRole: "Graphic Designer & Video Editor",
  heroRoles: ["Graphic Designer", "Video Editor", "Thumbnail Artist", "Event Photographer"],
  heroDescription:
    "I craft high-impact visuals and cinematic edits that make brands, causes and creators stand out — from posters and social media designs to documentaries and YouTube videos.",
  heroImageId: "",
  cvLink: "",
  available: true,
  availableText: "Available for freelance projects",

  aboutTitle: "Turning ideas into visuals that speak",
  aboutText:
    "I am a passionate Graphic Designer and Video Editor based in Chattogram, Bangladesh. Since 2024 I have been the Graphics Designer cum Video Editor at Alhaj Shamsul Hoque Foundation, designing campaign posters, banners, social media creatives and editing documentaries and online videos. Alongside that I work with freelance clients who need clean, meaningful and on-brand design.",
  location: "Chandgaon, Chattogram, Bangladesh",
  languages: "Bangla, English, Arabic",
  freelance: "Available",
  aboutImage: "",
  aboutBadge: "Since 2024",
  aboutBadgeSub: "Designing & editing",
  cvSummary: "",
  cvPhoto: "",
  yearsExperience: "4+",
  projectsDone: "350+",
  happyClients: "50+",
  videosEdited: "100+",

  services: [
    { icon: "palette", title: "Graphic Design", desc: "Posters, banners, flyers, brochures and print-ready layouts with a strong visual hierarchy." },
    { icon: "film", title: "Video Editing", desc: "Documentaries, promos, reels and YouTube videos with clean cuts, colour and sound." },
    { icon: "youtube", title: "Thumbnail Design", desc: "Click-worthy YouTube thumbnails built to raise CTR and match your channel style." },
    { icon: "megaphone", title: "Social Media Creatives", desc: "Ad visuals, campaign posts and carousel designs for Facebook and Instagram." },
    { icon: "pen-tool", title: "Branding & Logo", desc: "Logos, visiting cards, ID cards and brand kits that stay consistent everywhere." },
    { icon: "camera", title: "Event Photography", desc: "Coverage of programs and activities, with edited photos ready for publishing." },
  ],

  skills: [
    { name: "Adobe Photoshop", level: 92 },
    { name: "Adobe Illustrator", level: 85 },
    { name: "Adobe Premiere Pro", level: 88 },
    { name: "Adobe After Effects", level: 70 },
    { name: "CapCut / Mobile Editing", level: 85 },
    { name: "Lightroom / Photo Editing", level: 80 },
  ],
  tools: ["Photoshop", "Illustrator", "Premiere Pro", "After Effects", "Lightroom", "CapCut", "Canva", "InDesign", "Audition", "Figma"],

  education: [
    { degree: "Master of Arts (MA) — Islamic Studies", institute: "National University, Bangladesh", year: "" },
    { degree: "Bachelor of Arts (Hons) — Islamic Studies", institute: "National University, Bangladesh", year: "" },
  ],

  process: [
    { title: "Discover", desc: "We talk about your goal, audience, deadline and references." },
    { title: "Concept", desc: "I sketch ideas, pick colours, type and the story for the video." },
    { title: "Create", desc: "Design or edit with regular previews so you stay in the loop." },
    { title: "Deliver", desc: "Final files in every size and format you need — on time." },
  ],

  testimonials: [],

  showPricing: false,
  packages: [
    { name: "Basic", price: "Custom quote", features: ["1 design or short video", "2 revisions", "Source file on request"], highlight: false },
    { name: "Standard", price: "Custom quote", features: ["Up to 5 designs or a 3-min edit", "4 revisions", "Social media sizes"], highlight: true },
    { name: "Premium", price: "Custom quote", features: ["Full campaign kit or long edit", "Unlimited revisions", "Priority delivery"], highlight: false },
  ],

  faqs: [
    { q: "How long does a project take?", a: "A single design usually takes 1–2 days; a video depends on its length and footage. You get a clear timeline before I start." },
    { q: "How many revisions do I get?", a: "Revisions are included until the design matches the brief we agreed on." },
    { q: "Which file formats will I receive?", a: "JPG/PNG for social media, PDF for print and MP4 for videos. Source files (PSD/AI/PRPROJ) on request." },
    { q: "How do we communicate?", a: "WhatsApp, email or Messenger — whichever suits you. I share previews at each stage." },
  ],

  contactEmail: "hamid0524567@gmail.com",
  contactPhone: "+880 1828-380707",
  whatsappNumber: "8801828380707",
  facebookUrl: "https://www.facebook.com/hamid.hossain.108/",
  instagramUrl: "https://www.instagram.com/hamid.hossain.108",
  youtubeUrl: "",
  linkedinUrl: "",
  behanceUrl: "",

  accent: "#22c55e",
  sections: {
    tools: true, services: true, designs: true, videos: true, process: true, testimonials: true, pricing: true,
    about: true, experience: true, skills: true, education: true, contact: true, faq: true,
  },
  footerTag: "Graphic Designer, Chattogram",
  footerText: "Designing stories, one frame at a time.",
  seoTitle: "Hamid Hossen — Graphic Designer & Video Editor",
  seoDescription: "Portfolio of Hamid Hossen, Graphic Designer & Video Editor from Chattogram, Bangladesh.",
};

// ---------- Editable page texts (admin → "Page texts") ----------
// Write *word* to show that word in the accent colour.
export const TEXTS = [
  ["Navigation", [
    ["nav.home", "Home"], ["nav.about", "About"], ["nav.experience", "Experience"], ["nav.videos", "Videos"], ["nav.designs", "Designs"],
    ["nav.cv", "CV"], ["nav.contact", "Contact"], ["nav.hire", "Hire Me"],
  ]],
  ["Home page", [
    ["home.rolesPrefix", "I create"], ["home.ctaPrimary", "View my work"], ["home.ctaSecondary", "Watch videos"], ["home.ctaCv", "My CV"],
    ["home.chip1", "Photoshop"], ["home.chip1Sub", "Design"], ["home.chip2", "Premiere"], ["home.chip2Sub", "Editing"],
    ["home.servicesEyebrow", "What I do"], ["home.servicesTitle", "Services I *offer*"],
    ["home.servicesText", "Creative solutions for brands, organisations and content creators — from a single poster to a full campaign.", true],
    ["home.designsEyebrow", "Graphic design work"], ["home.designsTitle", "Selected *designs*"], ["home.designsBtn", "View all designs"],
    ["home.videosEyebrow", "Motion & video editing"], ["home.videosTitle", "Latest *video* edits"], ["home.videosBtn", "All videos"],
    ["home.processEyebrow", "How I work"], ["home.processTitle", "Simple *process*"], ["home.processText", "Clear steps, regular previews and on-time delivery."],
    ["home.testiEyebrow", "Testimonials"],
    ["home.pricingEyebrow", "Packages"], ["home.pricingTitle", "Pick a *plan*"], ["home.pricingText", "Every project is different — message me for an exact quote."],
  ]],
  ["Call-to-action box (bottom of pages)", [
    ["cta.eyebrow", "Have a project in mind?"], ["cta.title", "Let's create something *great*"],
    ["cta.text", "Posters, social media creatives, thumbnails or a full video edit — tell me what you need.", true],
    ["cta.btn", "Start a project"], ["cta.btn2", "WhatsApp"],
  ]],
  ["About page", [
    ["about.pageTitle", "About *me*"], ["about.pageText", "Graphic designer and video editor from Chattogram, telling stories with visuals.", true],
    ["about.eyebrow", "Who I am"], ["about.hireBtn", "Hire me"], ["about.cvBtn", "View CV"],
    ["about.skillsEyebrow", "Skills & tools"], ["about.skillsTitle", "Tools I *master*"],
    ["about.skillsText", "From pixel-perfect print layouts to story-driven video edits — the software I use every day.", true],
    ["about.xpBtn", "See my experience"],
  ]],
  ["Experience page", [
    ["exp.pageTitle", "My *journey*"], ["exp.pageText", "Where I've worked, what I was responsible for, and where I studied.", true],
    ["exp.xpEyebrow", "Career path"], ["exp.xpTitle", "Work *experience*"], ["exp.xpText", "Professional roles, newest first."],
    ["exp.eduEyebrow", "Education"], ["exp.eduTitle", "Academic *background*"], ["exp.eduText", "Degrees and institutions."],
  ]],
  ["Videos page", [
    ["videos.pageTitle", "Video *edits*"], ["videos.pageText", "Documentaries, promos and online videos — press play and feel the edit.", true],
    ["videos.featured", "Featured"], ["videos.reelEyebrow", "Swipe through"], ["videos.reelTitle", "Video *reel*"],
    ["videos.allEyebrow", "Library"], ["videos.allTitle", "All *videos*"],
  ]],
  ["Designs page", [
    ["designs.pageTitle", "Graphic *design*"],
    ["designs.pageText", "Posters, banners, social media creatives and print work. Drag through the gallery and tap any piece to see it up close.", true],
    ["designs.gridEyebrow", "Grid view"], ["designs.gridTitle", "All *designs*"], ["designs.loadMore", "Load more"],
    ["designs.hint", "Drag to explore · Tap to view"],
  ]],
  ["CV page", [
    ["cv.pageTitle", "My *resume*"], ["cv.pageText", "View my CV online or download the PDF.", true],
    ["cv.download", "Download CV"], ["cv.open", "Open in new tab"], ["cv.print", "Print"],
    ["cv.webTitle", "Resume at a *glance*"], ["cv.noFile", "The PDF CV is not uploaded yet — see the online resume below."],
    ["cv.summary", "Profile"], ["cv.experience", "Experience"], ["cv.education", "Education"], ["cv.skills", "Skills"], ["cv.tools", "Software"], ["cv.languages", "Languages"],
  ]],
  ["Contact page", [
    ["contact.pageTitle", "Let's *talk*"],
    ["contact.pageText", "Have a project in mind? I am always open to new creative opportunities and collaborations.", true],
    ["contact.eyebrow", "Get in touch"], ["contact.title", "Reach me *directly*"],
    ["contact.emailLabel", "Email me"], ["contact.phoneLabel", "Call me"], ["contact.waLabel", "WhatsApp"], ["contact.locLabel", "Location"],
    ["contact.formTitle", "Send a message"], ["contact.nameLabel", "Your name *"], ["contact.emailField", "Email *"],
    ["contact.serviceLabel", "Service"], ["contact.servicePlaceholder", "Select a service"], ["contact.msgLabel", "Message *"],
    ["contact.msgPlaceholder", "Tell me about your project..."], ["contact.sendBtn", "Send message"],
    ["contact.success", "Thanks! Your message has been sent ✓"],
    ["contact.faqEyebrow", "FAQ"], ["contact.faqTitle", "Common *questions*"], ["contact.faqText", "Can't find your answer? Send me a message on WhatsApp."],
  ]],
  ["Stats labels", [
    ["stat.years", "Years experience"], ["stat.projects", "Projects done"], ["stat.clients", "Happy clients"], ["stat.videos", "Videos edited"],
  ]],
];
export const TEXT_DEFAULTS = Object.fromEntries(TEXTS.flatMap(([, rows]) => rows.map(([k, v]) => [k, v])));

// ---------- Fast loading: show the last saved copy instantly, refresh in background ----------
const CACHE_KEY = "hh-portfolio-cache-v2";
export function readCache() {
  try { return JSON.parse(localStorage.getItem(CACHE_KEY) || "null"); } catch { return null; }
}
export function writeCache(patch) {
  try {
    const cur = readCache() || {};
    localStorage.setItem(CACHE_KEY, JSON.stringify({ ...cur, ...patch, at: Date.now() }));
  } catch {}
}
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))]);

async function fetchAllFresh() {
  const [s, e, p] = await Promise.all([
    getDoc(doc(db, "siteSettings", "main")),
    getDocs(collection(db, "experience")),
    getDocs(collection(db, "projects")),
  ]);
  const conv = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: ts(d.data().createdAt), updatedAt: ts(d.data().updatedAt) }));
  const data = { settings: s.exists() ? s.data() : {}, experience: conv(e), projects: conv(p) };
  writeCache(data);
  return data;
}
/** Public pages: cached copy first (instant), otherwise live data with a short timeout, otherwise the bundled snapshot. */
export async function loadAll() {
  const cache = readCache();
  const fresh = fetchAllFresh();
  fresh.catch(() => {});
  const out = (d) => ({ settings: mergeSettings(d.settings), experience: d.experience || [], projects: d.projects || [] });
  // recent copy (< 20 min): show instantly, refresh quietly for the next page
  if (cache && cache.settings && Date.now() - (cache.at || 0) < 20 * 60 * 1000) return out(cache);
  try {
    return out(await withTimeout(fresh, cache ? 2500 : 4000));
  } catch (e) {
    console.warn("Using saved copy", e);
    return out(cache && cache.settings ? cache : SEED);
  }
}

// ---------- Loading ----------
const ts = (v) => (v && v.toDate ? v.toDate().toISOString() : v || "");

export async function loadSettings() {
  try {
    const snap = await getDoc(doc(db, "siteSettings", "main"));
    const data = snap.exists() ? snap.data() : {};
    return mergeSettings(data);
  } catch (e) {
    console.warn("Settings: using offline snapshot", e);
    return mergeSettings(SEED.settings || {});
  }
}

export function mergeSettings(data) {
  data = data || {};
  const s = { ...DEFAULTS, ...clean(data) };
  s.sections = { ...DEFAULTS.sections, ...(data.sections || {}) };
  s.texts = { ...(data.texts || {}) };
  return s;
}
/** Text for a key: admin value if set, else default. */
export function txt(S, key) {
  const v = S.texts && S.texts[key];
  return v !== undefined && v !== "" ? v : TEXT_DEFAULTS[key] ?? "";
}
/** Escape + turn *word* into accent <em>. */
export function richTxt(s) {
  return esc(s).replace(/\*([^*]+)\*/g, "<em>$1</em>");
}

function clean(obj) {
  // ignore empty strings so defaults fill the gaps
  const out = {};
  for (const [k, v] of Object.entries(obj || {})) {
    if (v === "" || v === null || v === undefined) continue;
    out[k] = v;
  }
  return out;
}

export async function loadCollection(name) {
  try {
    const snap = await getDocs(collection(db, name));
    return snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: ts(d.data().createdAt) }));
  } catch (e) {
    console.warn(name + ": using offline snapshot", e);
    return (SEED[name] || []).map((x) => ({ ...x }));
  }
}

export function sortItems(list) {
  return [...list].sort((a, b) => {
    const oa = a.order ?? 9999, ob = b.order ?? 9999;
    if (oa !== ob) return oa - ob;
    return String(b.createdAt).localeCompare(String(a.createdAt));
  });
}

// ---------- Media helpers ----------
export function ytId(url) {
  if (!url) return null;
  const m = String(url).match(/^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|shorts\/|watch\?v=|&v=)([^#&?]*).*/);
  return m && m[2].length === 11 ? m[2] : null;
}
export function driveId(input) {
  if (!input) return null;
  const s = String(input);
  if (s.startsWith("http") && !s.includes("drive.google.com") && !s.includes("googleusercontent")) return null;
  const m = s.match(/[-\w]{25,}/);
  return m ? m[0] : null;
}
/** Image URL for a Drive link / Drive id / YouTube link / direct URL */
export function imgUrl(input, w = 1000) {
  if (!input) return "";
  const y = ytId(input);
  if (y) return `https://img.youtube.com/vi/${y}/hqdefault.jpg`;
  const id = driveId(input);
  if (id) return `https://lh3.googleusercontent.com/d/${id}=w${w}`;
  return input;
}
export function fileUrl(input) {
  const id = driveId(input);
  return id ? `https://drive.google.com/file/d/${id}/view` : input;
}
export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
