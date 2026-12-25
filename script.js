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

  /* Dark / light theme toggle */
  var themeBtn = document.querySelector(".theme-toggle");
  function syncThemeBtn() {
    if (!themeBtn) return;
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    themeBtn.firstElementChild.textContent = dark ? "☀" : "☾";
  }
  syncThemeBtn();
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var dark = document.documentElement.getAttribute("data-theme") === "dark";
      var next = dark ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("ass-theme", next); } catch (e) {}
      syncThemeBtn();
    });
  }

  /* Daily hadith: date + prev/next through the verified rotation */
  var drDate = document.getElementById("dr-date");
  if (drAr && drEn && drRef) {
    var idx = ((dayNumber % reminders.length) + reminders.length) % reminders.length;
    function showReminder(i) {
      idx = ((i % reminders.length) + reminders.length) % reminders.length;
      drAr.textContent = reminders[idx].ar;
      drEn.textContent = reminders[idx].en;
      drRef.textContent = reminders[idx].ref;
    }
    if (drDate) {
      drDate.textContent = now.toLocaleDateString("en-GB", {
        weekday: "long", day: "numeric", month: "long", year: "numeric"
      });
    }
    var prevBtn = document.getElementById("dr-prev");
    var nextBtn = document.getElementById("dr-next");
    if (prevBtn) prevBtn.addEventListener("click", function () { showReminder(idx - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { showReminder(idx + 1); });
  }

  /* Prayer times — Dhaka, via Aladhan */
  var prayerGrid = document.getElementById("prayer-grid");
  if (prayerGrid) {
    var prayerNote = document.getElementById("prayer-note");
    var prayerDate = document.getElementById("prayer-date");
    var isFriday = new Date().getDay() === 5;
    if (isFriday) {
      var dl = document.getElementById("dhuhr-label");
      if (dl) dl.textContent = "Jumu'ah";
    }
    function fmt12(t) {
      var p = t.split(":"), h = parseInt(p[0], 10), m = p[1];
      var ap = h >= 12 ? "PM" : "AM";
      h = h % 12 || 12;
      return h + ":" + m + " " + ap;
    }
    fetch("https://api.aladhan.com/v1/timingsByCity?city=Dhaka&country=Bangladesh&method=1")
      .then(function (r) { if (!r.ok) throw new Error("bad response"); return r.json(); })
      .then(function (data) {
        var t = data.data.timings;
        var order = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];
        var nowMin = new Date().getHours() * 60 + new Date().getMinutes();
        var nextSet = false;
        order.forEach(function (name) {
          var card = prayerGrid.querySelector('[data-prayer="' + name + '"]');
          if (!card || !t[name]) return;
          var clean = t[name].split(" ")[0];
          card.querySelector("b").textContent = fmt12(clean);
          var mins = parseInt(clean.split(":")[0], 10) * 60 + parseInt(clean.split(":")[1], 10);
          if (!nextSet && name !== "Sunrise" && mins > nowMin) {
            card.classList.add("next");
            nextSet = true;
          }
        });
        if (!nextSet) {
          var fajr = prayerGrid.querySelector('[data-prayer="Fajr"]');
          if (fajr) fajr.classList.add("next");
        }
        if (prayerDate && data.data.date && data.data.date.readable) {
          prayerDate.textContent = data.data.date.readable + " — Dhaka, Bangladesh";
        }
        if (prayerNote) {
          prayerNote.innerHTML = 'Source: <a href="https://aladhan.com" target="_blank" rel="noopener">Aladhan</a> (Karachi method). Please confirm with your local mosque.';
        }
      })
      .catch(function () {
        if (prayerNote) {
          prayerNote.innerHTML = 'Prayer times could not be loaded right now. See <a href="https://aladhan.com/prayer-times" target="_blank" rel="noopener">Aladhan prayer times</a> or ask your local mosque.';
        }
      });
  }

  /* Gallery filters + lightbox */
  document.querySelectorAll(".filter-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".filter-btn").forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      var f = btn.getAttribute("data-filter");
      document.querySelectorAll(".gallery-card").forEach(function (card) {
        card.classList.toggle("hide", f !== "all" && card.getAttribute("data-cat") !== f);
      });
    });
  });
  var lightbox = document.getElementById("lightbox");
  if (lightbox && typeof lightbox.showModal === "function") {
    var lbArt = lightbox.querySelector(".lightbox-art");
    var lbCap = lightbox.querySelector(".lightbox-cap");
    document.querySelectorAll(".gallery-card").forEach(function (card) {
      card.addEventListener("click", function () {
        var svg = card.querySelector("svg");
        lbArt.innerHTML = svg ? svg.outerHTML : "";
        lbCap.textContent = card.getAttribute("data-caption") || "";
        lightbox.showModal();
      });
    });
    lightbox.querySelector(".lightbox-close").addEventListener("click", function () { lightbox.close(); });
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) lightbox.close();
    });
  }

  /* Contact form -> visitor's email app (mailto) */
  var contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var fd = new FormData(contactForm);
      var subject = "Website message from " + (fd.get("name") || "a visitor");
      var body = (fd.get("message") || "") + "\n\n— " + (fd.get("name") || "") +
                 " (" + (fd.get("email") || "") + ")";
      window.location.href = "mailto:aminsharifshuvo@gmail.com?subject=" +
        encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    });
  }

  /* Bangladesh board exams: days-left countdown (data-countdown="YYYY-MM-DD") */
  document.querySelectorAll("[data-countdown]").forEach(function (el) {
    var parts = (el.getAttribute("data-countdown") || "").split("-").map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return;
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var start = new Date(parts[0], parts[1] - 1, parts[2]);
    var days = Math.round((start - today) / 86400000);
    el.textContent = days > 1 ? days + " days left" :
      days === 1 ? "Starts tomorrow" :
      days === 0 ? "Starts today" :
      "Date has passed — check your board for updates";
  });

  /* Latest news — Somoy News headlines via Google News RSS + rss2json.
     Headlines + links only; feed text is inserted with textContent (escaped). */
  var newsGrid = document.getElementById("news-grid");
  if (newsGrid) {
    var newsTicker = document.getElementById("news-ticker");
    var newsStatus = document.getElementById("news-status");
    var newsFallback = document.getElementById("news-fallback");
    var newsLoading = false;
    var rssUrl = "https://news.google.com/rss/search?q=" +
      encodeURIComponent("site:somoynews.com.bd") + "&hl=bn&gl=BD&ceid=BD:bn";
    var feedUrl = "https://api.rss2json.com/v1/api.json?rss_url=" + encodeURIComponent(rssUrl);

    function safeLink(url) {
      return /^https?:\/\//i.test(url || "") ? url : "https://somoynews.com.bd/";
    }
    function cleanTitle(t) {
      return String(t || "").replace(/\s+-\s+[^-]{2,40}$/, "").replace(/\s*\|\s*[^|]{2,30}$/, "").trim();
    }
    function relTime(dateStr) {
      var d = new Date(String(dateStr || "").replace(" ", "T"));
      if (isNaN(d)) return "";
      var mins = Math.round((Date.now() - d.getTime()) / 60000);
      if (mins < 1) return "Just now";
      if (mins < 60) return mins + " min ago";
      var hrs = Math.round(mins / 60);
      if (hrs < 24) return hrs + (hrs === 1 ? " hour ago" : " hours ago");
      var days = Math.round(hrs / 24);
      if (days < 7) return days + (days === 1 ? " day ago" : " days ago");
      return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    }
    function renderNews(items) {
      newsGrid.textContent = "";
      items.forEach(function (item) {
        var card = document.createElement("a");
        card.className = "news-card";
        card.href = safeLink(item.link);
        card.target = "_blank"; card.rel = "noopener";
        var h = document.createElement("h3");
        h.textContent = cleanTitle(item.title);
        var meta = document.createElement("div"); meta.className = "news-meta";
        var src = document.createElement("span"); src.className = "news-source";
        src.textContent = "Somoy News";
        var when = document.createElement("span");
        when.textContent = relTime(item.pubDate);
        meta.appendChild(src); meta.appendChild(when);
        var read = document.createElement("span"); read.className = "news-read";
        read.textContent = "Read full report →";
        card.appendChild(h); card.appendChild(meta); card.appendChild(read);
        newsGrid.appendChild(card);
      });
      if (newsTicker) {
        newsTicker.textContent = "";
        // Two copies so the ticker loop is seamless.
        for (var copy = 0; copy < 2; copy++) {
          items.forEach(function (item) {
            var a = document.createElement("a");
            a.href = safeLink(item.link);
            a.target = "_blank"; a.rel = "noopener";
            if (copy === 1) a.setAttribute("aria-hidden", "true"), a.tabIndex = -1;
            a.textContent = cleanTitle(item.title);
            newsTicker.appendChild(a);
          });
        }
      }
      if (newsStatus) {
        newsStatus.textContent = "Latest Somoy News headlines — updated " +
          new Date().toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit" }) + ".";
      }
      if (newsFallback) newsFallback.hidden = true;
    }
    function loadNews() {
      if (newsLoading) return;
      newsLoading = true;
      fetch(feedUrl)
        .then(function (r) { if (!r.ok) throw new Error("bad response"); return r.json(); })
        .then(function (data) {
          var items = (data && data.items ? data.items : [])
            .filter(function (i) { return i && i.title && i.link; })
            .sort(function (a, b) { return new Date(b.pubDate) - new Date(a.pubDate); }).slice(0, 8);
          if (!items.length) throw new Error("empty feed");
          renderNews(items);
        })
        .catch(function () {
          if (newsStatus) newsStatus.textContent = "Live headlines are unavailable right now.";
          if (newsFallback) newsFallback.hidden = false;
          if (newsTicker && !newsTicker.querySelector("a")) {
            newsTicker.textContent = "";
            var span = document.createElement("span");
            span.textContent = "Latest Bangladesh news — tap Read Somoy News below.";
            newsTicker.appendChild(span);
          }
        })
        .then(function () { newsLoading = false; });
    }
    loadNews();
    setInterval(loadNews, 15 * 60 * 1000); /* auto-refresh every 15 minutes */
  }
})();
