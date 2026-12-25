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

  /* Prayer times — anywhere in the world, via Aladhan */
  var prayerGrid = document.getElementById("prayer-grid");
  if (prayerGrid) {
    var prayerNote = document.getElementById("prayer-note");
    var prayerDate = document.getElementById("prayer-date");
    var cityInput = document.getElementById("prayer-city");
    var countryInput = document.getElementById("prayer-country");
    var methodSelect = document.getElementById("prayer-method");
    var methodNames = { "1": "Karachi", "3": "Muslim World League", "2": "ISNA", "4": "Makkah (Umm al-Qura)", "5": "Egyptian" };
    function fmt12(t) {
      var p = t.split(":"), h = parseInt(p[0], 10), m = p[1];
      var ap = h >= 12 ? "PM" : "AM";
      h = h % 12 || 12;
      return h + ":" + m + " " + ap;
    }
    function renderPrayer(data, placeLabel) {
      var t = data.data.timings;
      var order = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];
      var nowMin = new Date().getHours() * 60 + new Date().getMinutes();
      var nextSet = false;
      var dl = document.getElementById("dhuhr-label");
      if (dl) dl.textContent = new Date().getDay() === 5 ? "Jumu'ah" : "Dhuhr";
      order.forEach(function (name) {
        var card = prayerGrid.querySelector('[data-prayer="' + name + '"]');
        if (!card || !t[name]) return;
        card.classList.remove("next");
        var clean = t[name].split(" ")[0];
        card.querySelector("b").textContent = fmt12(clean);
        var mins = parseInt(clean.split(":")[0], 10) * 60 + parseInt(clean.split(":")[1], 10);
        if (!nextSet && name !== "Sunrise" && mins > nowMin) { card.classList.add("next"); nextSet = true; }
      });
      if (!nextSet) {
        var fajr = prayerGrid.querySelector('[data-prayer="Fajr"]');
        if (fajr) fajr.classList.add("next");
      }
      if (prayerDate && data.data.date && data.data.date.readable) {
        var hijri = data.data.date.hijri ? " • " + data.data.date.hijri.day + " " + data.data.date.hijri.month.en + " " + data.data.date.hijri.year + " AH" : "";
        prayerDate.textContent = data.data.date.readable + hijri + " — " + placeLabel;
      }
      if (prayerNote) {
        var m = methodSelect ? methodSelect.value : "1";
        prayerNote.innerHTML = 'Source: <a href="https://aladhan.com" target="_blank" rel="noopener">Aladhan</a> (' + (methodNames[m] || "Karachi") + ' method). Times are for the selected place; please confirm with your local mosque.';
      }
    }
    function prayerError(msg) {
      if (prayerNote) prayerNote.innerHTML = msg + ' See <a href="https://aladhan.com/prayer-times" target="_blank" rel="noopener">Aladhan prayer times</a> or ask your local mosque.';
    }
    function loadByCity(city, country) {
      var method = methodSelect ? methodSelect.value : "1";
      if (prayerNote) prayerNote.textContent = "Loading prayer times for " + city + ", " + country + "…";
      fetch("https://api.aladhan.com/v1/timingsByCity?city=" + encodeURIComponent(city) + "&country=" + encodeURIComponent(country) + "&method=" + encodeURIComponent(method))
        .then(function (r) { if (!r.ok) throw new Error("bad response"); return r.json(); })
        .then(function (data) {
          if (!data || !data.data || !data.data.timings) throw new Error("no timings");
          renderPrayer(data, city + ", " + country);
        })
        .catch(function () { prayerError("Prayer times could not be loaded for " + city + ", " + country + " — please check the spelling and try again."); });
    }
    function loadByCoords(lat, lon) {
      var method = methodSelect ? methodSelect.value : "1";
      if (prayerNote) prayerNote.textContent = "Loading prayer times for your location…";
      fetch("https://api.aladhan.com/v1/timings?latitude=" + lat + "&longitude=" + lon + "&method=" + encodeURIComponent(method))
        .then(function (r) { if (!r.ok) throw new Error("bad response"); return r.json(); })
        .then(function (data) {
          if (!data || !data.data || !data.data.timings) throw new Error("no timings");
          var tz = data.data.meta && data.data.meta.timezone ? data.data.meta.timezone.replace(/_/g, " ") : "Your location";
          renderPrayer(data, tz);
        })
        .catch(function () { prayerError("Prayer times could not be loaded for your location right now."); });
    }
    var prayerForm = document.getElementById("prayer-form");
    if (prayerForm) prayerForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var city = (cityInput.value || "").trim(), country = (countryInput.value || "").trim();
      if (!city || !country) { prayerError("Please enter both a city and a country."); return; }
      loadByCity(city, country);
    });
    document.querySelectorAll(".city-chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        cityInput.value = chip.getAttribute("data-city");
        countryInput.value = chip.getAttribute("data-country");
        loadByCity(cityInput.value, countryInput.value);
      });
    });
    if (methodSelect) methodSelect.addEventListener("change", function () {
      var city = (cityInput.value || "Dhaka").trim(), country = (countryInput.value || "Bangladesh").trim();
      if (city && country) loadByCity(city, country);
    });
    var locateBtn = document.getElementById("prayer-locate");
    if (locateBtn) locateBtn.addEventListener("click", function () {
      if (!navigator.geolocation) { prayerError("Location is not available in this browser."); return; }
      if (prayerNote) prayerNote.textContent = "Finding your location…";
      navigator.geolocation.getCurrentPosition(
        function (pos) { loadByCoords(pos.coords.latitude.toFixed(5), pos.coords.longitude.toFixed(5)); },
        function () { prayerError("Location permission was not given — search by city instead."); },
        { timeout: 10000 }
      );
    });
    loadByCity("Dhaka", "Bangladesh");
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
        var img = card.querySelector("img");
        lbArt.innerHTML = svg ? svg.outerHTML : (img ? '<img src="' + img.getAttribute("src") + '" alt="' + (img.getAttribute("alt") || "") + '">' : "");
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

})();
