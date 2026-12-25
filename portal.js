/* Amin Sharif Shuvo — portal: visit history, favourites, notifications,
   universal search and the Dhaka weather widget. All client-side. */
(function () {
  "use strict";

  var HISTORY_KEY = "ass-history";
  var FAVS_KEY = "ass-favs";
  var WEATHER_URL = "https://api.open-meteo.com/v1/forecast?latitude=23.81&longitude=90.41&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=Asia%2FDhaka";

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      var val = raw ? JSON.parse(raw) : fallback;
      return Array.isArray(val) ? val : fallback;
    } catch (e) { return fallback; }
  }
  function writeJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* private mode */ }
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmtTime(ts) {
    try {
      return new Date(ts).toLocaleString("en-GB", {
        day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true
      });
    } catch (e) { return ""; }
  }

  /* ---------- Recently visited (recorded on every page) ---------- */
  function recordVisit() {
    var url = location.pathname.split("/").pop() || "index.html";
    if (location.hash) url += location.hash;
    var title = document.title.replace(/\s*[—-]\s*Amin Sharif Shuvo\s*$/, "") || "Home";
    var list = readJSON(HISTORY_KEY, []).filter(function (h) { return h && h.url !== url; });
    list.unshift({ title: title, url: url, time: Date.now() });
    writeJSON(HISTORY_KEY, list.slice(0, 30));
  }

  function renderHistory() {
    var box = document.getElementById("history-list");
    if (!box) return;
    var list = readJSON(HISTORY_KEY, []).slice(0, 6);
    if (!list.length) {
      box.innerHTML = '<li class="dash-empty">Pages you visit on this site will appear here.</li>';
      return;
    }
    box.innerHTML = list.map(function (h) {
      return '<li class="hist-item"><span class="grow"><a href="' + esc(h.url) + '">' + esc(h.title) +
        "</a><small>" + esc(fmtTime(h.time)) + "</small></span></li>";
    }).join("");
  }

  /* ---------- Favourite websites ---------- */
  var PRESET_FAVS = [
    { name: "AMIN SHARIF — YouTube", url: "https://www.youtube.com/@aminsharifshuvo" },
    { name: "SALAF LENS — Telegram", url: "https://t.me/salaflens" },
    { name: "Facebook", url: "https://www.facebook.com" },
    { name: "Quran.com", url: "https://quran.com" },
    { name: "Sunnah.com", url: "https://sunnah.com" },
    { name: "Somoy News", url: "https://somoynews.com.bd/" }
  ];

  function renderFavs() {
    var box = document.getElementById("fav-list");
    if (!box) return;
    var own = readJSON(FAVS_KEY, []);
    var html = PRESET_FAVS.map(function (f) {
      return '<li class="fav-item"><span class="grow"><a href="' + esc(f.url) +
        '" target="_blank" rel="noopener">' + esc(f.name) + "</a></span></li>";
    }).join("");
    html += own.map(function (f, i) {
      return '<li class="fav-item"><span class="grow"><a href="' + esc(f.url) +
        '" target="_blank" rel="noopener">' + esc(f.name) + "</a><small>" + esc(f.url) +
        '</small></span><button class="fav-remove" type="button" data-fav-remove="' + i +
        '" aria-label="Remove ' + esc(f.name) + '">✕</button></li>';
    }).join("");
    box.innerHTML = html;
    box.querySelectorAll("[data-fav-remove]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var list = readJSON(FAVS_KEY, []);
        list.splice(Number(btn.getAttribute("data-fav-remove")), 1);
        writeJSON(FAVS_KEY, list);
        renderFavs();
      });
    });
  }

  function initFavForm() {
    var form = document.getElementById("fav-form");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("fav-name").value.trim();
      var url = document.getElementById("fav-url").value.trim();
      if (!name || !url) return;
      if (!/^https?:\/\//i.test(url)) url = "https://" + url;
      var list = readJSON(FAVS_KEY, []);
      list.push({ name: name, url: url });
      writeJSON(FAVS_KEY, list);
      form.reset();
      renderFavs();
    });
  }

  /* ---------- Notifications ---------- */
  function initNotifications() {
    var btn = document.getElementById("notif-enable");
    var status = document.getElementById("notif-status");
    if (!btn) return;
    function setStatus(msg) { if (status) status.textContent = msg; }
    if (!("Notification" in window)) {
      btn.disabled = true;
      setStatus("This browser does not support notifications.");
      return;
    }
    if (Notification.permission === "granted") {
      setStatus("Notifications are on. They work while this site is open in your browser.");
    } else if (Notification.permission === "denied") {
      setStatus("Notifications are blocked in your browser settings for this site.");
    }
    btn.addEventListener("click", function () {
      Notification.requestPermission().then(function (perm) {
        if (perm === "granted") {
          setStatus("Notifications are on. They work while this site is open in your browser.");
          try {
            new Notification("Amin Sharif Shuvo", {
              body: "Notifications enabled. Updates will appear here while the site is open."
            });
          } catch (e) { /* some mobile browsers need a service worker */ }
        } else {
          setStatus("Notification permission was not granted.");
        }
      });
    });
  }

  /* ---------- Universal search ---------- */
  var SITE_INDEX = [
    { title: "Home", url: "index.html", desc: "Amin Sharif Shuvo — main page", keys: "home main amin sharif shuvo salaf lens" },
    { title: "Quran", url: "quran.html", desc: "Read, listen and search the Qur'an", keys: "quran koran surah tafsir recitation arabic" },
    { title: "Hadith", url: "hadith.html", desc: "Authentic hadith collections", keys: "hadith sunnah bukhari muslim riyad" },
    { title: "Videos", url: "video.html", desc: "YouTube and Facebook videos", keys: "video youtube shorts reels channel" },
    { title: "My Latest Updates", url: "index.html#news", desc: "Latest videos, halaqa, exams and website updates", keys: "updates news latest videos halaqa exams" },
    { title: "Tools", url: "tools.html", desc: "Free online tools and calculators", keys: "tools calculator converter qr password age bmi" },
    { title: "AI Zone", url: "ai.html", desc: "AI assistants and prompts", keys: "ai chat assistant prompt artificial intelligence" },
    { title: "Islamic Tools", url: "islamic.html", desc: "Tasbih, adhkar, Qibla, Hijri calendar, zakat, quiz, baby names, duas", keys: "islamic tasbih adhkar dhikr qibla hijri ramadan countdown zakat quiz baby name dua eid" },
    { title: "Bangladesh Services", url: "services.html", desc: "Results, emergency numbers, tickets, NID, passport, student tools", keys: "bangladesh services ssc hsc result emergency 999 blood train bus ticket nid passport licence gold dollar weather district" },
    { title: "Pets & Birds of Bangladesh", url: "pets.html", desc: "Budgie, cockatiel, pigeon, quail, fish, rabbit, halal pets — food, diseases, incubation calculator, Pet AI Assistant", keys: "pet pets bird pakhi budgie cockatiel lovebird finch pigeon kobutor quail chicken murgi duck rabbit khorgosh fish mach aquarium goat cat egg incubation disease khabar" },
    { title: "Textile & CGPA Calculators", url: "services.html#student", desc: "GSM, yarn count, fabric consumption, CGPA", keys: "textile gsm yarn count ne tex denier fabric consumption cgpa student scholarship" },
    { title: "Poll, Guestbook & Dictionary", url: "services.html#fun", desc: "Visitor poll, guestbook, quote card, Bangla-English dictionary", keys: "poll vote guestbook quote card dictionary bangla english word meaning" },
    { title: "Chat", url: "chat.html", desc: "Community group chat and 1-to-1 stranger chat", keys: "chat group stranger talk community message" },
    { title: "Explore", url: "explore.html", desc: "Categories hub — jobs, weather, sports and more", keys: "explore categories jobs weather sports travel shopping" },
    { title: "Dashboard", url: "index.html#dashboard", desc: "History, favourites, notifications, visitors", keys: "dashboard history favourites notifications visitors" },
    { title: "Universal Search", url: "index.html#search", desc: "Search this site, news, products, AI and the web", keys: "search find universal" },
    { title: "Categories", url: "index.html#categories", desc: "Browse all 18 categories", keys: "categories browse hub sections" },
    { title: "Prayer Times — Worldwide", url: "index.html#prayer-times", desc: "Fajr, Dhuhr, Asr, Maghrib, Isha for any city", keys: "prayer salah namaz fajr maghrib dhaka makkah world city time" },
    { title: "Salafi Mosques in Bangladesh", url: "index.html#salafi-mosques", desc: "Find a Salafi / Ahle Hadith mosque by district or division", keys: "salafi mosque masjid ahle hadith location ds islamic center uttara bangladesh" },
    { title: "Government Job Circulars", url: "index.html#govt-jobs", desc: "Latest Bangladesh government job posters and deadlines", keys: "government job circular chakri niyog police bank army bwdb acc" },
    { title: "Bangladeshi News", url: "explore.html#news", desc: "Somoy, Naya Diganta, Amar Desh, Prothom Alo and more", keys: "news newspaper somoy naya diganta amar desh prothom alo jugantor bdnews24" },
    { title: "Hadith of the Day", url: "index.html#daily-hadith", desc: "A daily authentic reminder", keys: "daily hadith reminder quote" },
    { title: "About Me", url: "index.html#about", desc: "About Amin Sharif Shuvo", keys: "about profile biography textile diu" },
    { title: "My CV", url: "index.html#cv", desc: "Curriculum vitae and PDF download", keys: "cv resume curriculum vitae download pdf" },
    { title: "Projects", url: "index.html#projects", desc: "SALAF LENS and my channels", keys: "projects salaf lens channels dawah" },
    { title: "Gallery", url: "index.html#gallery", desc: "Artwork gallery", keys: "gallery art pictures images" },
    { title: "Updates & Exams", url: "index.html#updates", desc: "Exam dates, courses and halaqa updates", keys: "updates exams ssc hsc course halaqa" },
    { title: "Contact", url: "index.html#contact", desc: "Send me a message", keys: "contact message email whatsapp" },
    { title: "Telegram — SALAF LENS", url: "https://t.me/salaflens", desc: "Daily Qur'an and hadith on Telegram", keys: "telegram salaflens channel bot" }
  ];

  var SEARCH_ENGINES = {
    news: [
      { name: "Google News", url: "https://news.google.com/search?q=" },
      { name: "Somoy News", url: "https://news.google.com/search?q=site%3Asomoynews.com.bd%20" },
      { name: "Naya Diganta", url: "https://news.google.com/search?q=site%3Awww.dailynayadiganta.com%20" },
      { name: "Amar Desh", url: "https://news.google.com/search?q=site%3Awww.dailyamardesh.com%20" },
      { name: "Prothom Alo", url: "https://news.google.com/search?q=site%3Awww.prothomalo.com%20" },
      { name: "The Daily Star", url: "https://news.google.com/search?q=site%3Awww.thedailystar.net%20" },
      { name: "Jugantor", url: "https://news.google.com/search?q=site%3Awww.jugantor.com%20" },
      { name: "Ittefaq", url: "https://news.google.com/search?q=site%3Awww.ittefaq.com.bd%20" },
      { name: "Kaler Kantho", url: "https://news.google.com/search?q=site%3Awww.kalerkantho.com%20" },
      { name: "Bangladesh Pratidin", url: "https://news.google.com/search?q=site%3Awww.bd-pratidin.com%20" },
      { name: "Dhaka Tribune", url: "https://news.google.com/search?q=site%3Awww.dhakatribune.com%20" },
      { name: "Jamuna TV", url: "https://news.google.com/search?q=site%3Awww.jamuna.tv%20" },
      { name: "Channel 24", url: "https://news.google.com/search?q=site%3Awww.channel24bd.tv%20" }
    ],
    product: [
      { name: "Daraz", url: "https://www.daraz.com.bd/catalog/?q=" },
      { name: "Google Shopping", url: "https://www.google.com/search?tbm=shop&q=" }
    ],
    ai: [
      { name: "Perplexity", url: "https://www.perplexity.ai/search?q=" },
      { name: "ChatGPT", url: "https://chatgpt.com/?q=" }
    ],
    web: [
      { name: "Google", url: "https://www.google.com/search?q=" },
      { name: "Bing", url: "https://www.bing.com/search?q=" },
      { name: "DuckDuckGo", url: "https://duckduckgo.com/?q=" }
    ]
  };

  function initUniversalSearch() {
    var form = document.getElementById("uni-search-form");
    if (!form) return;
    var input = document.getElementById("uni-search-input");
    var results = document.getElementById("uni-search-results");
    var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-search-tab]"));
    var mode = "website";

    function render() {
      var q = input.value.trim();
      if (!q) { results.innerHTML = ""; return; }
      if (mode === "website") {
        var needle = q.toLowerCase();
        var hits = SITE_INDEX.filter(function (item) {
          return (item.title + " " + item.desc + " " + item.keys).toLowerCase().indexOf(needle) !== -1;
        });
        results.innerHTML = hits.length
          ? hits.map(function (item) {
              var ext = /^https?:/.test(item.url);
              return '<a class="search-hit" href="' + esc(item.url) + '"' +
                (ext ? ' target="_blank" rel="noopener"' : "") +
                "><span><b>" + esc(item.title) + "</b><span>" + esc(item.desc) +
                '</span></span><span class="arrow" aria-hidden="true">→</span></a>';
            }).join("")
          : '<p class="dash-empty">No page on this site matches “' + esc(q) + '”. Try the News, Product, AI or Web tabs.</p>';
      } else {
        results.innerHTML = SEARCH_ENGINES[mode].map(function (engine) {
          return '<a class="search-hit" href="' + engine.url + encodeURIComponent(q) +
            '" target="_blank" rel="noopener"><span><b>Search ' + esc(engine.name) +
            '</b><span>“' + esc(q) + '” — opens in a new tab</span></span>' +
            '<span class="arrow" aria-hidden="true">↗</span></a>';
        }).join("");
      }
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        mode = tab.getAttribute("data-search-tab");
        tabs.forEach(function (t) {
          var on = t === tab;
          t.classList.toggle("active", on);
          t.setAttribute("aria-selected", on ? "true" : "false");
        });
        render();
        input.focus();
      });
    });
    input.addEventListener("input", render);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = input.value.trim();
      if (!q) return;
      if (mode === "website") { render(); return; }
      window.open(SEARCH_ENGINES[mode][0].url + encodeURIComponent(q), "_blank", "noopener");
    });
  }

  /* ---------- Dhaka weather (Open-Meteo) ---------- */
  function weatherLabel(code) {
    if (code === 0) return ["☀", "Clear sky"];
    if (code <= 2) return ["⛅", "Partly cloudy"];
    if (code === 3) return ["☁", "Overcast"];
    if (code === 45 || code === 48) return ["≋", "Fog"];
    if (code >= 51 && code <= 57) return ["☂", "Drizzle"];
    if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return ["☂", "Rain"];
    if (code >= 71 && code <= 77) return ["❄", "Snow"];
    if (code >= 95) return ["⚡", "Thunderstorm"];
    return ["☁", "Cloudy"];
  }

  function renderWeather(el, data, days) {
    var cur = data.current || {};
    var daily = data.daily || {};
    var label = weatherLabel(cur.weather_code);
    var todayMax = daily.temperature_2m_max && daily.temperature_2m_max[0];
    var todayMin = daily.temperature_2m_min && daily.temperature_2m_min[0];
    var html =
      '<div class="weather-now"><div class="weather-temp">' + Math.round(cur.temperature_2m) + "°C</div>" +
      '<div class="weather-meta"><b>' + label[0] + " " + label[1] + " — Dhaka, Bangladesh</b>" +
      "<span>Humidity: " + Math.round(cur.relative_humidity_2m) + "% &nbsp;•&nbsp; Wind: " +
      Math.round(cur.wind_speed_10m) + " km/h</span>" +
      (todayMax != null ? "<span>Today: " + Math.round(todayMin) + "°C – " + Math.round(todayMax) + "°C</span>" : "") +
      "</div></div>";
    if (days && daily.time) {
      html += '<div class="weather-days">' + daily.time.slice(0, days).map(function (date, i) {
        var d = weatherLabel(daily.weather_code[i]);
        var day = new Date(date + "T00:00:00").toLocaleDateString("en-GB", { weekday: "short" });
        return '<div class="weather-day"><b>' + (i === 0 ? "Today" : day) + '</b><div class="wd-ic" aria-hidden="true">' +
          d[0] + "</div><span>" + Math.round(daily.temperature_2m_min[i]) + "° – " +
          Math.round(daily.temperature_2m_max[i]) + "°C</span></div>";
      }).join("") + "</div>";
    }
    html += '<p class="weather-src">Live data: <a href="https://open-meteo.com" target="_blank" rel="noopener">Open-Meteo</a></p>';
    el.innerHTML = html;
  }

  function initWeather() {
    var widgets = document.querySelectorAll("[data-weather]");
    if (!widgets.length) return;
    fetch(WEATHER_URL)
      .then(function (r) { if (!r.ok) throw new Error("weather"); return r.json(); })
      .then(function (data) {
        widgets.forEach(function (el) {
          renderWeather(el, data, Number(el.getAttribute("data-weather")) || 0);
        });
      })
      .catch(function () {
        widgets.forEach(function (el) {
          el.innerHTML = '<p class="weather-meta">Weather is unavailable right now. ' +
            'Check <a href="https://www.bmd.gov.bd" target="_blank" rel="noopener" style="color:var(--gold-2);font-weight:700">Bangladesh Meteorological Department</a> instead.</p>';
        });
      });
  }

  /* ---------- Boot ---------- */
  /* script.js marks every same-page nav link active; keep only the matching one. */
  function fixActiveNav() {
    var links = Array.prototype.slice.call(document.querySelectorAll(".nav a.active"));
    if (links.length < 2) return;
    var here = location.pathname.split("/").pop() || "index.html";
    links.forEach(function (a) {
      var href = a.getAttribute("href") || "";
      var hash = href.indexOf("#") !== -1 ? href.slice(href.indexOf("#")) : "";
      var keep = hash ? hash === location.hash : href.split("#")[0].split("/").pop() === here && !location.hash;
      if (!keep) { a.classList.remove("active"); a.removeAttribute("aria-current"); }
    });
  }

  function init() {
    recordVisit();
    fixActiveNav();
    renderHistory();
    renderFavs();
    initFavForm();
    initNotifications();
    initUniversalSearch();
    initWeather();
    var clear = document.getElementById("history-clear");
    if (clear) {
      clear.addEventListener("click", function () {
        try { localStorage.removeItem(HISTORY_KEY); } catch (e) { /* ignore */ }
        renderHistory();
      });
    }
    initVisitorCount();
  }

  /* ---------- Visitor count (GoatCounter public counter) ---------- */
  function initVisitorCount() {
    var el = document.getElementById("visitor-count");
    if (!el) return;
    fetch("https://aminsharifshuvo.goatcounter.com/counter/TOTAL.json")
      .then(function (r) { if (!r.ok) throw new Error("counter"); return r.json(); })
      .then(function (data) {
        var n = data && (data.count != null ? data.count : data.count_unique);
        if (n == null || n === "") return; /* keep — */
        var num = Number(String(n).replace(/[^0-9.]/g, ""));
        el.textContent = isFinite(num) && String(n).trim() !== ""
          ? num.toLocaleString("en-US") : String(n);
      })
      .catch(function () { /* graceful: keep — */ });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else { init(); }
})();

  /* ---------- Salafi mosque search (Google Maps) ---------- */
  document.querySelectorAll(".mosque-search").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = form.querySelector("input");
      var q = input ? input.value.trim() : "";
      var query = q ? "Salafi mosque Ahle Hadith mosque near " + q + ", Bangladesh"
                    : "Salafi mosque Ahle Hadith mosque Bangladesh";
      window.open("https://www.google.com/maps/search/" + encodeURIComponent(query), "_blank", "noopener");
    });
  });

  /* ---------- Days-left countdowns (exams, job deadlines) ---------- */
  document.querySelectorAll("[data-countdown]").forEach(function (el) {
    var parts = (el.getAttribute("data-countdown") || "").split("-").map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return;
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var target = new Date(parts[0], parts[1] - 1, parts[2]);
    var days = Math.round((target - today) / 86400000);
    var deadline = el.getAttribute("data-countdown-kind") === "deadline";
    el.textContent = days > 1 ? days + " days left" :
      days === 1 ? (deadline ? "Last day tomorrow" : "Starts tomorrow") :
      days === 0 ? (deadline ? "Deadline today" : "Starts today") :
      (deadline ? "Deadline passed" : "Date has passed — check for updates");
  });
