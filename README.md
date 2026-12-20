# Hamid Hossen — Portfolio (নতুন ভার্সন)

Plain HTML/CSS/JS: build করার দরকার নেই, Node.js-ও লাগবে না। পুরনো সাইটের Firebase ডাটাবেসই ব্যবহার করে,
তাই আগের ৯০টি ডিজাইন, ১১টি ভিডিও আর ৩টি experience সব নিজে থেকেই দেখাবে।

## ফাইলগুলো
| ফাইল | কাজ |
|---|---|
| `index.html` | Home পেজ |
| `about.html` | About (ছবি সহ) + Stats + Skills |
| `experience.html` | Work experience timeline + Academic background |
| `videos.html` | Featured ভিডিও + 3D carousel + সব ভিডিও |
| `designs.html` | Drag করা যায় এমন 3D গ্যালারি + grid |
| `contact.html` | Contact form + FAQ |
| `cv.html` | CV দেখা (PDF) + Download + Print করা যায় এমন অনলাইন resume |
| `admin.html` | এডমিন প্যানেল (`/admin`) |
| `assets/css/style.css`, `admin.css` | ডিজাইন ও অ্যানিমেশন |
| `assets/js/core.js` | Firebase সংযোগ + default লেখা |
| `assets/js/main.js` | ওয়েবসাইট রেন্ডার ও অ্যানিমেশন |
| `assets/js/admin.js` | এডমিন প্যানেল |
| `assets/js/seed.js` | ডাটাবেসের ব্যাকআপ কপি (Firebase না চললে এটা দেখায়) |

## ডিজাইন ও অ্যানিমেশন
- Font: Archivo (heading) + Inter (body), Google Fonts থেকে ফ্রি
- Heading-এর শব্দগুলো একটা একটা করে নিচ থেকে উঠে আসে; পেজ বদলালে পর্দা (curtain) transition হয়
- Floating pill header: Home / About / Videos / Designs / Contact, sliding active pill সহ
- Home-এ 1080×1080 rounded ছবি: ঘুরন্ত glowing border, zoom, light sweep, mouse-এ 3D tilt
- Designs: drag করা যায় এমন অসীম 3D গ্যালারি, ক্যাটাগরি filter, lightbox
- Videos: 3D coverflow carousel, featured player
- Footer: বাঁ পাশে tab, বড় করে নাম (দ্বিতীয় অংশ accent রঙে)
- Desktop-এ smooth scroll আর custom cursor ("View" / "Play" / "Drag" লেখা)

> Design-এ "Type" (যেমন Poster, Thumbnail, Logo) দিলে Designs পেজে filter tab দেখা যাবে।

## এডমিন প্যানেল
`yoursite.com/admin` এ যান → **Sign in with Google** → `hamid0524567@gmail.com` দিয়ে লগইন করুন।

**লগইন না হলে:** লগইন বাটনের নিচে কারণ লেখা দেখাবে। সবচেয়ে কমন কারণ — নতুন ডোমেইন (যেমন `xyz.vercel.app`)
Firebase-এ যোগ করা নেই। ঠিক করতে: Firebase Console → Authentication → Settings → **Authorized domains** → Add domain → আপনার সাইটের ডোমেইন।
`admin.html` ফাইল ডাবল-ক্লিক করে খুললে কাজ করবে না — লাইভ সাইটের `/admin` থেকে খুলুন।

- **Page Texts (all pages):** সাইটের প্রতিটা heading, বাটন, লেবেল এখান থেকে বদলানো যায়। `*শব্দ*` লিখলে সেই শব্দ সবুজ হবে।
- **CV / Resume:** Google Drive-এ CV-র PDF দিয়ে link বসান — CV পেজে দেখা ও download করা যাবে।
- **About & Stats:** About পেজের ছবি, ছবির উপরের badge, লেখা।
- লেখা, সার্ভিস, স্কিল, FAQ, ছবি বদলে **Save changes** চাপুন (অথবা Ctrl+S)
- Portfolio / Experience এর popup-এ Save চাপলেই সাথে সাথে সেভ হয়
- ছবি দিতে: Google Drive-এ upload → Share → "Anyone with the link" → link কপি করে পেস্ট করুন
- ভিডিও দিতে: YouTube link পেস্ট করুন
- Settings: থিমের রং, কোন সেকশন দেখাবে/লুকাবে, SEO, ব্যাকআপ export/import
- Testimonials আর Pricing সেকশন এখন লুকানো আছে। Testimonial যোগ করলে আর Pricing অন করলে দেখা যাবে।

## GitHub/Vercel এ আপডেট করা
1. GitHub repo (`hamidportfolio`) এর পুরনো ফাইলগুলো মুছে দিন (চাইলে আগে একটা ব্যাকআপ branch রেখে দিন)
2. এই ফোল্ডারের সব ফাইল upload করুন (GitHub → Add file → Upload files)
3. Vercel project → Settings → Build & Development:
   **Framework Preset = Other**, Build Command খালি, Output Directory খালি (বা `.`)
4. Deploy হয়ে গেলে নতুন সাইট দেখা যাবে

> Google login এর জন্য আপনার ডোমেইন Firebase Console → Authentication → Settings → Authorized domains এ থাকতে হবে
> (পুরনো সাইটে লগইন কাজ করলে ডোমেইন আগে থেকেই যোগ করা আছে)।

## কম্পিউটারে চালিয়ে দেখা
```
python -m http.server 5500
```
তারপর browser-এ `http://localhost:5500` খুলুন।
