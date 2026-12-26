// ─────────────────────────────────────────────────────────────
//  EDIT YOUR WEBSITE TEXT HERE
//  Change anything between the quotes "like this", save, refresh.
//  Lines marked  ✏️  are placeholders I made up — please replace them.
// ─────────────────────────────────────────────────────────────
window.SITE = {
  name: "Saugat",
  fullName: "Saugat Sharma",
  role: "Video Editor & Motion Designer",
  location: "Nepal",
  available: "Open for new projects",

  // Contact
  email: "saugatsharmaaa@gmail.com",
  whatsapp: "9779869335992",                  // country code + number, no + or spaces
  instagram: "https://www.instagram.com/saugatsharmaaa/",
  linkedin: "https://www.linkedin.com/in/saugat-sharma-8534763a0/",

  // Optional: put a photo of you in assets/img/ and write its name here, e.g. "assets/img/me.jpg"
  photo: "assets/img/me.jpg",

  hero: {
    lineOne: "Edits that",
    accent: "move",
    lineTwo: "people.",
    text: "I cut short-form reels, brand ads and motion graphics that stop the scroll and keep people watching to the very last frame.",
  },

  // The wide film shown big under the hero ("Featured film"). Use its name from workInfo below.
  featured: "notnorml-vsl-video-updated",

  // The 5 fanned cards at the top (centre one is at the front) and the phone in the contact card.
  // Use the names from workInfo below.
  heroVideos: ["cinematographer", "yolo-bfcm-2", "e-sewa"],
  // The phone can play a hand-picked part of a reel instead of its loop (here: the captioned intro of YOLO BFCM 2)
  phoneClips: {
    "cinematographer": { src: "assets/hero/phone-cine-intro.mp4", poster: "assets/hero/phone-cine-intro.jpg" },
    "yolo-bfcm-2": { src: "assets/hero/phone-bfcm2-intro.mp4?v=68", poster: "assets/hero/phone-bfcm2-intro.jpg" },
  },

  // The wide film in "Long-form" (opens up as you scroll to it). clip = the muted preview it plays.
  longForm: { slug: "siddhartha-capital", clip: "assets/hero/siddhartha-wide.mp4?v=52", poster: "assets/hero/siddhartha-wide.jpg" },
  phoneVideo: "ultima-cine-3",

  // The animated tiles under the hero
  skillsTitle: ["What", "I do"],
  skills: ["Cut", "Rise", "Captions", "Glow", "Kinetic", "Colour", "Sound", "Story", "Shine", "Motion"],

  stats: [
    { value: "500", plus: true, label: "reels edited" },
    { value: "20", plus: true, label: "brands" },
    { value: "4", plus: true, label: "years editing" },
  ],

  services: {
    title: "One editor for\neverything you post",
    text: "From raw footage to a finished, scroll-stopping post: editing, motion graphics, captions, colour and sound, all handled in one place.",
    items: [
      { label: "Short-form", value: "Reels", icon: "reel", video: "yolo-v6",
        text: "Instagram Reels, TikToks and Shorts cut for retention: tight pacing, hooks in the first second and clean story flow." },
      { label: "After Effects", value: "Motion", icon: "motion", video: "e-sewa",
        text: "Kinetic typography, animated UI cards, logo reveals and graphics that explain your product in seconds." },
      { label: "Brand & Ads", value: "Promos", icon: "spark", video: "notnorml-video2-main-1",
        text: "Product ads and launch videos for brands, with on-brand fonts, colours and a clear call to action." },
      { label: "Finishing", value: "Colour", icon: "wave", video: "insta-v2",
        text: "Colour grading, sound design, music sync and styled captions in English and Romanized Nepali." },
    ],
  },

  // "How it works": what working with you looks like, step by step.
  // ✏️ check the "note" lines (days, revision rounds) match how you really work.
  process: {
    title: ["How it", "works"],
    intro: "No agency back-and-forth. You send the footage, I send back something ready to post.",
    steps: [
      { title: "Send your footage", note: "Day 0",
        text: "Share one Drive or Blip link: raw clips, script or voice-over, your logo, and a reel or two you like the style of." },
      { title: "First cut", note: "5–6 hours",
        text: "I edit the whole piece: hook, pacing, captions, motion graphics, colour and sound. You get a full draft, not a rough assembly." },
      { title: "Your notes", note: "2 revision rounds",
        text: "Send changes with time stamps on WhatsApp or email. I fix them and send the new version." },
      { title: "Ready to post", note: "Every format",
        text: "Final files sized for Reels, TikTok, Shorts and YouTube, plus a cover frame if you need one." },
    ],
  },

  // Questions people ask before booking. ✏️ check every answer, especially times, revisions and price.
  faq: [
    { q: "How long does an edit take?",
      a: "Most edits are ready in 5–6 hours. Longer pieces like VSLs and brand films can take a little more, depending on length. Need it sooner? Just ask." },
    { q: "How many revisions do I get?",
      a: "Two rounds of changes are included. Small fixes after that are no problem; a completely new direction counts as a new edit." },
    { q: "How much does a video cost?",
      a: "It depends on the length, how much motion graphics it needs and how many videos you want. Send me your project and you'll get a fixed price before any work starts." },
    { q: "Can you add Nepali captions?",
      a: "Yes. Styled captions in English or Romanized Nepali, timed word by word and designed to match your brand." },
    { q: "Do you work with clients outside Nepal?",
      a: "Yes. Files, feedback and calls all happen online, so it works the same wherever you are." },
  ],

  // Quick picks above the message box in the contact card (tap to add them to your message)
  needs: ["Reels", "Brand ad", "VSL", "Motion graphics", "Colour & sound"],

  // Big statement near the end — words light up as you scroll. Put *stars* around words to make them lime + italic.
  manifesto: "Cutting stories, chasing *retention*, turning raw footage into *reels* people actually finish. *Four years*, 500+ reels, one obsession: the *perfect cut.*",

  // The two giant moving rows behind your photo, and the signature drawn over it
  signoff: {
    rowOne: "Edited in Nepal · Cut for the world ·",
    rowTwo: "500+ reels · 20+ brands · 4 years ·",
    signature: "Saugat",
  },

  about: {
    title: ["About", "me"],
    // The big paragraph that lights up word by word as you scroll
    text: "I'm Saugat, a passionate video editor from Nepal with skills that range from motion graphics to cinematic edits, and everything in between. In four years I've cut 500+ reels for 20+ brands, turning raw footage into videos people actually finish.",
  },

  // From LinkedIn, newest first
  experience: [
    { period: "Sep 2026 — Now", role: "Video Editor", company: "NotNorml Media",
      text: "Full-time, on-site in Lalitpur. Editing reels, brand ads and motion graphics for the agency's clients." },
    { period: "Jan — Sep 2026", role: "Video Editor", company: "Danfe Solutions",
      text: "Full-time in Kathmandu. Edited videos for clients across restaurants, clubs, clothing and more, and widened my editing range." },
    { period: "Dec 2025", role: "Freelance Video Editor", company: "First Camp Treks",
      text: "Freelance edits for a trekking company, made in DaVinci Resolve and Canva." },
    { period: "2022 — 2025", role: "Video Editor Intern", company: "Nepali Football Community",
      text: "Football edits and highlights, cut in DaVinci Resolve." },
    { period: "2022 — 2024", role: "Video Editor", company: "Karma Kreatives",
      text: "Editing, colour grading and reel cover design for clients and for the company itself." },
    { period: "Mar — Jun 2022", role: "Video Editor", company: "Biratnagar City FC",
      text: "Match clips for the club, plus coverage of the Purbanchal University Futsal Cup and Jamboree Futsal League." },
  ],

  tools: ["After Effects", "DaVinci Resolve", "Photoshop", "Canva"],

  // Brands you've worked with (scrolling strip)   ✏️ confirm these
  clients: ["YOLO", "Kings Lounge Kathmandu", "Ultima Lifestyle", "Babal Host", "Nest Nepal", "Siddhartha Capital", "Talent Sathi", "eSewa", "Nest SMS", "SMS Pasal"],

  // Names + order for the videos in "best work".  ✏️ titles are my guesses from the thumbnails — fix them
  // The key on the left is the file name in lowercase with dashes ("Yolo v6.mp4" → "yolo-v6",
  // "Babal host v2.1.mp4" → "babal-host-v2-1"). Lower "order" = shown first in the work carousel.
  workInfo: {
    // newest work first  ✏️ check these titles
    "notnorml-vsl-video-updated":    { order: 0.1, client: "NotNorml Media", title: "Video Sales Letter" },
    "yolo-bfcm":                     { order: 0.2, client: "YOLO",           title: "Black Friday Sale" },
    "leroy-part-1":                  { order: 0.3, client: "Leroy",          title: "Part 1" },
    "notnorml-professional-video-1": { order: 0.4, client: "NotNorml Media", title: "Professional Video" },
    "cinematographer":               { order: 0.5, client: "Cinematographer", title: "Showreel Edit" },
    "yolo-bfcm-2":                   { order: 0.01, client: "YOLO",           title: "Black Friday Sale, Part 2" },
    "leroy-part-2":                  { order: 0.7, client: "Leroy",          title: "Part 2" },
    "nest-nepal-v2-1":        { order: 1,  client: "Nest Nepal",         title: "Free Zoom, 40 Minutes" },
    "e-sewa":                 { order: 2,  client: "eSewa",              title: "Everyday Payments, Together" },
    "ultima-cine-3":          { order: 3,  client: "Ultima",             title: "Rose Gold, Cinematic" },
    "insta-edit":             { order: 4,  client: "Instagram Edit",     title: "Notice, Animated" },
    "yolo-v2-1":              { order: 5,  client: "YOLO",               title: "Become a Retail Partner" },
    "ultima-cine-1":          { order: 6,  client: "Ultima",             title: "Diva — Black Edition" },
    "babal-host-v1":          { order: 0.03,  client: "Babal Host",         title: "Hosting, Explained" },
    "notnorml-video2-main-1": { order: 8,  client: "NotNorml Media",     title: "Turn Clicks into Customers" },
    "insta-v2":               { order: 9,  client: "Colour Grade",       title: "Car Reel, Final Grade" },
    "siddhartha-capital":     { order: 11, client: "Siddhartha Capital", title: "14 Years in Nepal's Capital Market" },
    "yolo-v6":                { order: 0.02, client: "YOLO",               title: "Ramro, Brand Story" },
    "babal-host-v2-1":        { order: 13, client: "Babal Host",         title: "Website, Email & Domain" },
    "talent-sathi-v1":        { order: 14, client: "Talent Sathi",       title: "Find Your Potential" },
    "talent-sathi":           { order: 15, client: "Talent Sathi",       title: "Hiring, Explained" },
    "nest-sms-v1":            { order: 16, client: "Nest SMS",           title: "Bulk SMS for Business" },
    "sms-pasal":              { order: 17, client: "SMS Pasal",          title: "Brand Promo" },
    "yolo-v1":                { order: 18, client: "YOLO",               title: "If You're Watching This" },
    "nest-v2-1":              { order: 19, client: "Nest Nepal",         title: "Grow Online" },
  },


  cta: {
    lineOne: "Got footage?",
    accent: "Let's make it",
    lineTwo: "unmissable.",
    text: "Tell me about your brand and what you want to post. I usually reply within a day.",
  },
};
