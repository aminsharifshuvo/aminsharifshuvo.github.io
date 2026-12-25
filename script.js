// Amin Sharif Shuvo — personal website helpers (dependency-free)
(function () {
  "use strict";

  /* Mobile nav */
  var burger = document.querySelector(".burger");
  var nav = document.querySelector(".nav");
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("click", function (e) {
      if (nav.classList.contains("open") && !nav.contains(e.target) && !burger.contains(e.target)) {
        nav.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* Active nav link */
  var here = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav a").forEach(function (a) {
    var href = (a.getAttribute("href") || "").split("#")[0];
    if (href === here || (here === "" && href === "index.html")) {
      a.classList.add("active");
      a.setAttribute("aria-current", "page");
    }
  });

  /* Footer year */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  /* Scroll reveal */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* Back to top */
  var toTop = document.querySelector(".to-top");
  if (toTop) {
    var onScroll = function () {
      toTop.classList.toggle("show", window.scrollY > 600);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* Search boxes -> quran.com / sunnah.com */
  document.querySelectorAll("form.search[data-search]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = form.querySelector("input[type='search']");
      var q = input ? input.value.trim() : "";
      var base = form.getAttribute("data-search");
      var url = q ? base + encodeURIComponent(q) : base.replace(/\?q=$/, "");
      window.open(url, "_blank", "noopener");
    });
  });

  /* Daily reminder — verified references only, rotates by date */
  var reminders = [
    { ar: "إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ",
      en: "“Actions are but by intentions, and every person shall have only that which he intended.”",
      ref: "Sahih al-Bukhari 1" },
    { ar: "كُنْ فِي الدُّنْيَا كَأَنَّكَ غَرِيبٌ، أَوْ عَابِرُ سَبِيلٍ",
      en: "“Be in this world as if you were a stranger or a traveller.”",
      ref: "Sahih al-Bukhari 6416" },
    { ar: "مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ",
      en: "“Charity does not decrease wealth.”",
      ref: "Sahih Muslim 2588" },
    { ar: "مَا مِنْ مُسْلِمٍ يَغْرِسُ غَرْسًا، أَوْ يَزْرَعُ زَرْعًا، فَيَأْكُلُ مِنْهُ طَيْرٌ أَوْ إِنْسَانٌ أَوْ بَهِيمَةٌ، إِلَّا كَانَ لَهُ بِهِ صَدَقَةٌ",
      en: "“No Muslim plants a tree or sows a seed, and then a bird, a person or an animal eats from it, except that it is charity for him.”",
      ref: "Sahih al-Bukhari 2320" },
    { ar: "يَا أَيُّهَا الَّذِينَ آمَنُوا اسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ ۚ إِنَّ اللَّهَ مَعَ الصَّابِرِينَ",
      en: "“O you who believe, seek help through patience and prayer. Indeed, Allah is with the patient.”",
      ref: "Quran 2:153" },
    { ar: "إِنَّ مَعَ الْعُسْرِ يُسْرًا",
      en: "“Indeed, with hardship comes ease.”",
      ref: "Quran 94:6" },
    { ar: "وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ",
      en: "“And whoever relies upon Allah — then He is sufficient for him.”",
      ref: "Quran 65:3" },
    { ar: "مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ",
      en: "“Whoever travels a path seeking knowledge, Allah makes easy for him a path to Paradise.”",
      ref: "Sahih Muslim 2699" }
  ];
  var drAr = document.getElementById("dr-arabic");
  var drEn = document.getElementById("dr-meaning");
  var drRef = document.getElementById("dr-ref");
  if (drAr && drEn && drRef) {
    var now = new Date();
    var dayNumber = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
    var item = reminders[((dayNumber % reminders.length) + reminders.length) % reminders.length];
    drAr.textContent = item.ar;
    drEn.textContent = item.en;
    drRef.textContent = item.ref;
  }
})();
