/* Shuvo AI Assistant — free, rule-based auto chat bot.
   No API key and no paid service. It answers from a verified on-site
   knowledge base only; unknown questions fall back to contact options. */
(function () {
  "use strict";

  var AYAT = [
    ["فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ", "So remember Me; I will remember you. Be grateful to Me and do not deny Me.", "আমাকে স্মরণ করো, আমিও তোমাদের স্মরণ করব; আমার প্রতি কৃতজ্ঞ হও এবং অকৃতজ্ঞ হয়ো না।", "Quran 2:152"],
    ["إِنَّ اللَّهَ مَعَ الصَّابِرِينَ", "Indeed, Allah is with the patient.", "নিশ্চয় আল্লাহ ধৈর্যশীলদের সঙ্গে আছেন।", "Quran 2:153"],
    ["وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ", "And when My servants ask you concerning Me — indeed I am near.", "আমার বান্দারা যখন আমার সম্পর্কে জিজ্ঞেস করে, নিশ্চয় আমি নিকটে।", "Quran 2:186"],
    ["لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا", "Allah does not charge a soul except with that within its capacity.", "আল্লাহ কোনো প্রাণকে তার সাধ্যের বাইরে দায়িত্ব দেন না।", "Quran 2:286"],
    ["فَإِنَّ مَعَ الْعُسْرِ يُسْرًا", "For indeed, with hardship will be ease.", "নিশ্চয় কষ্টের সঙ্গেই স্বস্তি রয়েছে।", "Quran 94:5"],
    ["أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ", "Unquestionably, by the remembrance of Allah hearts are assured.", "জেনে রাখো, আল্লাহর স্মরণেই অন্তরসমূহ প্রশান্ত হয়।", "Quran 13:28"],
    ["وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ", "And whoever relies upon Allah — then He is sufficient for him.", "যে আল্লাহর ওপর ভরসা করে, আল্লাহই তার জন্য যথেষ্ট।", "Quran 65:3"],
    ["وَقُل رَّبِّ زِدْنِي عِلْمًا", "And say: My Lord, increase me in knowledge.", "বলো: হে আমার রব, আমার জ্ঞান বাড়িয়ে দিন।", "Quran 20:114"],
    ["رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ", "Our Lord, give us in this world good and in the Hereafter good and shield us from the punishment of the Fire.", "হে আমাদের রব, দুনিয়াতে কল্যাণ দিন, আখিরাতেও কল্যাণ দিন এবং আগুনের শাস্তি থেকে রক্ষা করুন।", "Quran 2:201"]
  ];

  var HADITH = [
    ["Actions are but by intentions, and every person shall have only that which he intended.", "কাজ নিয়তের ওপর নির্ভরশীল; প্রত্যেকে তাই পাবে যা সে নিয়ত করেছে।", "Sahih al-Bukhari 1"],
    ["Be in this world as if you were a stranger or a traveller along a path.", "দুনিয়াতে এমনভাবে থাকো যেন তুমি অপরিচিত বা পথের মুসাফির।", "Sahih al-Bukhari 6416"],
    ["Whoever travels a path seeking knowledge, Allah makes easy for him a path to Paradise.", "যে জ্ঞান অন্বেষণের পথে চলে, আল্লাহ তার জন্য জান্নাতের পথ সহজ করেন।", "Sahih Muslim 2699"],
    ["No Muslim plants a tree or sows a seed, then a bird, person or animal eats from it, except that it is charity for him.", "কোনো মুসলিম গাছ লাগালে বা বীজ বুনলে, তা থেকে পাখি, মানুষ বা পশু খেলে তা তার জন্য সদকা হয়।", "Sahih al-Bukhari 2320"],
    ["Charity does not decrease wealth, and Allah increases the honour of one who forgives.", "সদকা সম্পদ কমায় না; ক্ষমাকারীর সম্মান আল্লাহ বাড়িয়ে দেন।", "Sahih Muslim 2588"],
    ["Whoever believes in Allah and the Last Day should speak good or remain silent.", "যে আল্লাহ ও শেষ দিনে বিশ্বাস করে, সে ভালো কথা বলুক অথবা চুপ থাকুক।", "Sahih al-Bukhari 6018"]
  ];

  function dayIndex(list) {
    var n = Math.floor(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()) / 864e5);
    return list[((n % list.length) + list.length) % list.length];
  }

  function detectLang(q) {
    if (/[\u0980-\u09FF]/.test(q)) return "bn";
    var s = " " + q.toLowerCase().replace(/[^a-z0-9 ]+/g, " ") + " ";
    var roman = [" ami ", " tumi ", " apni ", " ki ", " kobe ", " kothay ", " kivabe ", " dao ", " bolo ", " ache ", " hobe ", " namaz ", " hadis ", " ayat ", " shuvo ke ", " website e ", " video gula ", " conference kobe ", " jogajog ", " dhonnobad ", " assalamu ", " salaam "];
    for (var i = 0; i < roman.length; i++) if (s.indexOf(roman[i]) !== -1) return "roman";
    return "en";
  }

  function pick(lang, en, bn, roman) {
    return lang === "bn" ? bn : (lang === "roman" ? roman : en);
  }

  function reply(input) {
    var raw = String(input || "").trim();
    var q = raw.toLowerCase();
    var lang = detectLang(raw);
    function has() {
      for (var i = 0; i < arguments.length; i++) if (q.indexOf(arguments[i]) !== -1) return true;
      return false;
    }
    if (!raw) return pick(lang,
      "Please ask me about Shuvo, this website, Quran, hadith, prayer times, videos, tools or the conference.",
      "শুভ, এই ওয়েবসাইট, কুরআন, হাদীস, নামাজের সময়, ভিডিও, টুলস বা কনফারেন্স সম্পর্কে জিজ্ঞেস করুন।",
      "Shuvo, website, Quran, hadis, namaz-er somoy, video, tools ba conference niye jiggasa koro.");

    if (has("assalamu", "salam", "আসসালামু", "সালাম", "hello", "hi", "hey", "হ্যালো")) return pick(lang,
      "Wa alaikumus salam. I am Shuvo's AI Assistant — a free rule-based assistant on this website. Ask me about Shuvo, Quran, hadith, prayer times, videos, tools or the conference.",
      "ওয়া আলাইকুমুস সালাম। আমি শুভর AI Assistant — এই ওয়েবসাইটের ফ্রি rule-based সহকারী। শুভ, কুরআন, হাদীস, নামাজের সময়, ভিডিও, টুলস বা কনফারেন্স সম্পর্কে জিজ্ঞেস করুন।",
      "Wa alaikumus salam. Ami Shuvo-r AI Assistant — website-er free rule-based assistant. Shuvo, Quran, hadis, namaz, video, tools ba conference niye jiggasa koro.");

    if (has("who are you", "tumi ke", "তুমি কে", "api", "chatgpt", "real ai", "asol ai", "আসল ai")) return pick(lang,
      "I am an honest rule-based AI assistant built into this website. I use a verified knowledge base and do not use a paid API key, so I only answer topics I know and suggest contact for anything else.",
      "আমি এই ওয়েবসাইটে তৈরি একটি rule-based AI assistant। যাচাই করা তথ্যভাণ্ডার থেকে উত্তর দিই, কোনো paid API key ব্যবহার করি না; না জানলে যোগাযোগের উপায় বলি।",
      "Ami website-e banano rule-based AI assistant. Verified knowledge base theke answer di, paid API key nai; na janle contact-er upay boli.");

    if (has("conference", "কনফারেন্স", "dawatus", "দাওয়াতুস", "23 january", "২৩ জানুয়ারি")) return pick(lang,
      "The 3rd Da'watus Sunnah Conference is on Saturday, 23 January 2027 at 3:00 PM, Friends Club Math, Sector 3, Uttara, Dhaka. Details, speakers, poster and countdown: conference.html\nFrame & countdown: https://conference.rushdnetwork.com",
      "তৃতীয় দা‘ওয়াতুস সুন্নাহ কনফারেন্স শনিবার, ২৩ জানুয়ারি ২০২৭, বিকেল ৩টায়, ফ্রেন্ডস ক্লাব মাঠ, সেক্টর ৩, উত্তরা, ঢাকা। বক্তা, পোস্টার ও কাউন্টডাউন: conference.html\nফ্রেম ও কাউন্টডাউন: https://conference.rushdnetwork.com",
      "3rd Da'watus Sunnah Conference Saturday, 23 January 2027 bikel 3tay, Friends Club Math, Sector 3, Uttara, Dhaka. Speaker, poster, countdown: conference.html\nFrame: https://conference.rushdnetwork.com");

    if (has("prayer", "salah", "salat", "namaz", "নামাজ", "fajr", "ফজর", "maghrib", "মাগরিব", "isha", "এশা", "dhuhr", "যোহর", "asr", "আসর", "jummah", "জুমা")) return pick(lang,
      "Prayer times for Dhaka and any city are here: index.html#prayer-times\nThe site uses Aladhan (Karachi method by default). Please confirm with your local mosque.",
      "ঢাকা ও যেকোনো শহরের নামাজের সময় এখানে: index.html#prayer-times\nসাইটে Aladhan ব্যবহার হয় (সাধারণত Karachi method)। স্থানীয় মসজিদের সময়ের সঙ্গে মিলিয়ে নিন।",
      "Dhaka shoho jekono shohor-er namaz-er somoy ekhane: index.html#prayer-times\nAladhan use hoy (Karachi method). Local masjid-er somoy miliye nio.");

    if (has("daily ayat", "ayat of", "ajker ayat", "আজকের আয়াত", "একটি আয়াত", "ekta ayat", "an ayat", "verse")) {
      var a = dayIndex(AYAT);
      return a[0] + "\n\n" + (lang === "en" ? a[1] : a[2]) + "\n— " + a[3] + pick(lang, "\nMore: quran.html", "\nআরও: quran.html", "\nAro: quran.html");
    }
    if (has("daily hadith", "hadith of", "ajker hadis", "আজকের হাদীস", "একটি হাদীস", "ekta hadis", "a hadith")) {
      var h = dayIndex(HADITH);
      return "“" + (lang === "en" ? h[0] : h[1]) + "”\n— " + h[2] + pick(lang, "\nMore: hadith.html", "\nআরও: hadith.html", "\nAro: hadith.html");
    }

    if (has("quran", "qur'an", "কুরআন", "surah", "সূরা", "tafsir", "তাফসির", "ayat", "আয়াত")) return pick(lang,
      "Read the Quran with translation, tafsir and recitation: quran.html\nDaily verified ayat also appear on the home page. For a specific ayat, ask like “Quran 2:153”.",
      "অনুবাদ, তাফসির ও তিলাওয়াতসহ কুরআন পড়ুন: quran.html\nহোমপেজে প্রতিদিন যাচাই করা আয়াতও থাকে। নির্দিষ্ট আয়াতের জন্য লিখুন “Quran 2:153”।",
      "Translation, tafsir, tilawat shoho Quran poro: quran.html\nHomepage-e daily verified ayat ache. Specific ayat chaile lekho “Quran 2:153”.");

    if (has("hadith", "হাদীস", "hadis", "bukhari", "বুখারী", "muslim", "মুসলিম", "sunnah", "সুন্নাহ")) return pick(lang,
      "Authentic hadith with references: hadith.html\nI can also give today's verified hadith — just ask “today's hadith”.",
      "রেফারেন্সসহ সহীহ হাদীস: hadith.html\nআজকের যাচাই করা হাদীস চাইলে লিখুন “আজকের হাদীস”।",
      "Reference shoho sahih hadis: hadith.html\nAjker verified hadis chaile lekho “ajker hadis”.");

    if (has("video", "ভিডিও", "youtube", "ইউটিউব", "channel", "চ্যানেল", "shorts")) return pick(lang,
      "Videos: video.html\n• AMIN SHARIF — hadith, verses, duas, Seerah: https://www.youtube.com/@aminsharifshuvo\n• ZAHIN SHUVO — good manners: https://www.youtube.com/@zahinshuvo\n• THIS IS SHUVO — tree plantation & nature: https://www.youtube.com/@thisisshuvoofficial",
      "ভিডিও: video.html\n• AMIN SHARIF — হাদীস, আয়াত, দোয়া, সীরাত: https://www.youtube.com/@aminsharifshuvo\n• ZAHIN SHUVO — শিষ্টাচার: https://www.youtube.com/@zahinshuvo\n• THIS IS SHUVO — গাছ লাগানো ও প্রকৃতি: https://www.youtube.com/@thisisshuvoofficial",
      "Video: video.html\n• AMIN SHARIF — hadis, ayat, dua, Seerah: https://www.youtube.com/@aminsharifshuvo\n• ZAHIN SHUVO — shishtachar: https://www.youtube.com/@zahinshuvo\n• THIS IS SHUVO — gach lagano o prokriti: https://www.youtube.com/@thisisshuvoofficial");

    if (has("tool", "টুল", "calculator", "ক্যালকুলেটর", "converter", "zakat", "যাকাত", "tasbih", "তাসবীহ", "qibla", "কিবলা", "translator", "অনুবাদ")) return pick(lang,
      "Free tools: tools.html — calculators, converters, QR, PDF tools and more.\nIslamic tools: islamic.html — tasbih, adhkar, Qibla, zakat, quiz and duas.\nAI Zone: ai.html — writing, translation, summarizer and image tools.",
      "ফ্রি টুলস: tools.html — ক্যালকুলেটর, কনভার্টার, QR, PDF টুলস ইত্যাদি।\nইসলামিক টুলস: islamic.html — তাসবীহ, আযকার, কিবলা, যাকাত, কুইজ ও দোয়া।\nAI Zone: ai.html — লেখা, অনুবাদ, সারাংশ ও ছবির টুলস।",
      "Free tools: tools.html — calculator, converter, QR, PDF tools.\nIslamic tools: islamic.html — tasbih, adhkar, Qibla, zakat, quiz, dua.\nAI Zone: ai.html — writing, translation, summarizer, image tools.");

    if (has("cv", "resume", "সিভি", "download", "ডাউনলোড", "pdf")) return pick(lang,
      "Downloads are on the home page: index.html#downloads — CV, study notes and conference poster.",
      "ডাউনলোড হোমপেজে: index.html#downloads — সিভি, পড়ার নোট ও কনফারেন্স পোস্টার।",
      "Download homepage-e: index.html#downloads — CV, study notes, conference poster.");

    if (has("contact", "যোগাযোগ", "jogajog", "whatsapp", "হোয়াটসঅ্যাপ", "email", "ইমেইল", "phone", "ফোন")) return pick(lang,
      "Contact Shuvo:\nWhatsApp: https://wa.me/8801728590595\nEmail: aminsharifshuvo@gmail.com\nContact section: index.html#contact",
      "শুভর সঙ্গে যোগাযোগ:\nWhatsApp: https://wa.me/8801728590595\nEmail: aminsharifshuvo@gmail.com\nযোগাযোগ অংশ: index.html#contact",
      "Shuvo-r sathe jogajog:\nWhatsApp: https://wa.me/8801728590595\nEmail: aminsharifshuvo@gmail.com\nContact section: index.html#contact");

    if (has("salaf lens", "সালাফ লেন্স", "telegram", "টেলিগ্রাম")) return pick(lang,
      "SALAF LENS is Shuvo's dawah project. Telegram: https://t.me/salaflens\nWebsite: https://sites.google.com/view/salaflens/home",
      "SALAF LENS শুভর দাওয়াহ প্রজেক্ট। Telegram: https://t.me/salaflens\nওয়েবসাইট: https://sites.google.com/view/salaflens/home",
      "SALAF LENS Shuvo-r dawah project. Telegram: https://t.me/salaflens\nWebsite: https://sites.google.com/view/salaflens/home");

    if (has("blog", "ব্লগ", "article", "আর্টিকেল", "lekha", "লেখা")) return pick(lang,
      "Read Shuvo's articles: blog.html",
      "শুভর লেখা পড়ুন: blog.html",
      "Shuvo-r lekha poro: blog.html");

    if (has("exam", "পরীক্ষা", "ssc", "hsc", "routine", "রুটিন")) return pick(lang,
      "Bangladesh board exams 2027 — SSC: 14 March–15 April 2027; HSC: 6 June–13 July 2027. Details: index.html#updates",
      "বাংলাদেশ বোর্ড পরীক্ষা ২০২৭ — SSC: ১৪ মার্চ–১৫ এপ্রিল ২০২৭; HSC: ৬ জুন–১৩ জুলাই ২০২৭। বিস্তারিত: index.html#updates",
      "BD board exam 2027 — SSC: 14 March–15 April 2027; HSC: 6 June–13 July 2027. Details: index.html#updates");

    if (has("pet", "পোষা", "bird", "পাখি", "pakhi", "budgie", "pigeon", "কবুতর", "fish", "মাছ")) return pick(lang,
      "Pets & Birds guide: pets.html — food, care, diseases, breeding and egg incubation.",
      "পোষা প্রাণী ও পাখির গাইড: pets.html — খাবার, যত্ন, রোগ, প্রজনন ও ডিমের হিসাব।",
      "Pets & Birds guide: pets.html — khabar, jotno, rog, breeding, dim-er hisab.");

    if (has("who is shuvo", "shuvo ke", "শুভ কে", "about shuvo", "amin sharif shuvo", "who is amin", "shuvo", "শুভ")) return pick(lang,
      "Amin Sharif Shuvo is a Textile Engineering student at DIU, from Uttara, Dhaka, and an Islamic content creator sharing Quran and authentic Sunnah reminders. More: index.html#about",
      "আমিন শরীফ শুভ DIU-এর টেক্সটাইল ইঞ্জিনিয়ারিং শিক্ষার্থী, উত্তরা, ঢাকার বাসিন্দা এবং কুরআন ও সহীহ সুন্নাহভিত্তিক ইসলামিক কনটেন্ট নির্মাতা। আরও: index.html#about",
      "Amin Sharif Shuvo DIU Textile Engineering student, Uttara Dhaka theke, Quran o sahih Sunnah niye Islamic content banay. Aro: index.html#about");

    if (has("website", "ওয়েবসাইট", "site", "সাইট", "ki ki ache", "কী কী আছে", "features")) return pick(lang,
      "This website has Quran, hadith, videos, prayer times, conference, blog, downloads, tools, AI Zone, Islamic tools, BD services, pets, chat and Bangla/English switch. Start: index.html",
      "এই ওয়েবসাইটে আছে কুরআন, হাদীস, ভিডিও, নামাজের সময়, কনফারেন্স, ব্লগ, ডাউনলোড, টুলস, AI Zone, ইসলামিক টুলস, বিডি সেবা, পোষা প্রাণী, চ্যাট ও বাংলা/English switch। শুরু: index.html",
      "Website-e ache Quran, hadis, video, namaz-er somoy, conference, blog, downloads, tools, AI Zone, Islamic tools, BD services, pets, chat, Bangla/English switch. Shuru: index.html");

    if (has("thank", "ধন্যবাদ", "dhonnobad", "jazak", "জাযাক", "shukran")) return pick(lang,
      "Wa iyyak — you are welcome. May Allah bless you.",
      "ওয়া ইয়্যাক — আপনাকেও ধন্যবাদ। আল্লাহ আপনাকে বরকত দিন।",
      "Wa iyyak — tomakeo dhonnobad. Allah tomake borkot din.");

    return pick(lang,
      "I don't know that yet — I only answer from this website's verified knowledge base. Try asking about Shuvo, Quran, hadith, prayer times, conference, videos or tools. For anything else, contact Shuvo: https://wa.me/8801728590595 or aminsharifshuvo@gmail.com",
      "এটা এখনো জানি না — আমি শুধু এই ওয়েবসাইটের যাচাই করা তথ্য থেকে উত্তর দিই। শুভ, কুরআন, হাদীস, নামাজের সময়, কনফারেন্স, ভিডিও বা টুলস সম্পর্কে জিজ্ঞেস করুন। অন্য কিছুর জন্য শুভর সঙ্গে যোগাযোগ করুন: https://wa.me/8801728590595 অথবা aminsharifshuvo@gmail.com",
      "Eta ekhono jani na — ami shudhu website-er verified tothyo theke answer di. Shuvo, Quran, hadis, namaz, conference, video ba tools niye jiggasa koro. Onno kichur jonno Shuvo-ke contact koro: https://wa.me/8801728590595 ba aminsharifshuvo@gmail.com");
  }

  function prayerReply(input) {
    var lang = detectLang(input);
    var url = "https://api.aladhan.com/v1/timingsByCity?city=Dhaka&country=Bangladesh&method=1";
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error("bad");
      return r.json();
    }).then(function (d) {
      var t = d && d.data && d.data.timings;
      if (!t) throw new Error("none");
      function f(x) { return String(x || "").split(" ")[0]; }
      var friday = new Date().getDay() === 5;
      var lines = "Fajr " + f(t.Fajr) + " • " + (friday ? "Jumu'ah" : "Dhuhr") + " " + f(t.Dhuhr) +
        " • Asr " + f(t.Asr) + " • Maghrib " + f(t.Maghrib) + " • Isha " + f(t.Isha);
      return pick(lang,
        "Today's Dhaka prayer times (Aladhan, Karachi method):\n" + lines + "\nPlease confirm with your local mosque. Any city: index.html#prayer-times",
        "আজকের ঢাকার নামাজের সময় (Aladhan, Karachi method):\n" + lines + "\nস্থানীয় মসজিদের সময় মিলিয়ে নিন। যেকোনো শহর: index.html#prayer-times",
        "Ajker Dhaka namaz-er somoy (Aladhan, Karachi method):\n" + lines + "\nLocal masjid-er somoy miliye nio. Jekono shohor: index.html#prayer-times");
    }).catch(function () { return reply(input); });
  }

  function answer(input) {
    var q = String(input || "").toLowerCase();
    if (/(prayer|salah|salat|namaz|নামাজ|fajr|ফজর|maghrib|মাগরিব|isha|এশা|jummah|জুমা)/.test(q) &&
        /(today|time|somoy|সময়|koyta|কয়টা|dhaka|ঢাকা|namaz|নামাজ|prayer)/.test(q) &&
        typeof fetch === "function") {
      return prayerReply(input);
    }
    return Promise.resolve(reply(input));
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { reply: reply, answer: answer, detectLang: detectLang };
  }
  if (typeof document === "undefined") return;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function linkify(s) {
    return esc(s)
      .replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>')
      .replace(/\b([a-z0-9-]+\.html(?:#[a-z0-9-]+)?)\b/gi, '<a href="$1">$1</a>')
      .replace(/\b([a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})\b/gi, '<a href="mailto:$1">$1</a>');
  }

  function init() {
    if (document.getElementById("ass-bot-btn")) return;
    var btn = document.createElement("button");
    btn.id = "ass-bot-btn"; btn.className = "ass-bot-btn"; btn.type = "button";
    btn.setAttribute("aria-label", "Open Shuvo AI Assistant chat");
    btn.setAttribute("aria-expanded", "false");
    btn.innerHTML = '<span class="dot" aria-hidden="true"></span><span class="label">AI Assistant</span>';

    var panel = document.createElement("section");
    panel.className = "ass-bot-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Shuvo AI Assistant");
    panel.innerHTML =
      '<div class="ass-bot-head"><div class="ass-bot-avatar" aria-hidden="true">AS</div>' +
      '<div class="ass-bot-title"><b>Shuvo AI Assistant</b><small>Auto replies • Bangla / English / Roman Bangla</small></div>' +
      '<button class="ass-bot-close" type="button" aria-label="Close chat">&times;</button></div>' +
      '<div class="ass-bot-msgs" aria-live="polite"></div>' +
      '<div class="ass-bot-chips"></div>' +
      '<form class="ass-bot-form"><input class="ass-bot-input" type="text" autocomplete="off" maxlength="500" placeholder="Ask anything… / জিজ্ঞেস করুন…" aria-label="Type your question">' +
      '<button class="ass-bot-send" type="submit">Send</button></form>' +
      '<div class="ass-bot-note">Free rule-based assistant — verified site knowledge only, no paid API.</div>';

    document.body.appendChild(panel);
    document.body.appendChild(btn);

    var msgs = panel.querySelector(".ass-bot-msgs");
    var form = panel.querySelector(".ass-bot-form");
    var input = panel.querySelector(".ass-bot-input");
    var chips = panel.querySelector(".ass-bot-chips");
    var greeted = false;

    function add(text, who) {
      var div = document.createElement("div");
      div.className = "ass-bot-msg " + who;
      div.innerHTML = linkify(text);
      msgs.appendChild(div);
      msgs.scrollTop = msgs.scrollHeight;
      return div;
    }
    function ask(text) {
      var value = String(text || "").trim();
      if (!value) return;
      add(value, "user");
      var typing = add("Typing…", "bot ass-bot-typing");
      setTimeout(function () {
        answer(value).then(function (res) {
          typing.remove();
          add(res, "bot");
        }).catch(function () {
          typing.remove();
          add(reply(value), "bot");
        });
      }, 350);
    }

    ["Conference kobe?", "Ajker hadis", "Namaz er somoy", "Video gula", "Shuvo ke?"].forEach(function (label) {
      var chip = document.createElement("button");
      chip.type = "button"; chip.className = "ass-bot-chip"; chip.textContent = label;
      chip.addEventListener("click", function () { ask(label); });
      chips.appendChild(chip);
    });

    function toggle(open) {
      panel.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) {
        if (!greeted) {
          greeted = true;
          add("Assalamu alaikum! Ami Shuvo-r AI Assistant. Bangla, English ba Roman Bangla-te jiggasa koro — Quran, hadis, namaz, conference, video, tools shoho website-er shob kichu niye help korbo, in sha Allah.", "bot");
        }
        setTimeout(function () { input.focus(); }, 50);
      }
    }
    btn.addEventListener("click", function () { toggle(!panel.classList.contains("open")); });
    panel.querySelector(".ass-bot-close").addEventListener("click", function () { toggle(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && panel.classList.contains("open")) toggle(false);
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var value = input.value;
      input.value = "";
      ask(value);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
