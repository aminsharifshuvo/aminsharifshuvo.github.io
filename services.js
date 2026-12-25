/* Bangladesh Services & Student Zone — district weather, textile/CGPA
   calculators, local poll & guestbook, quote card, mini dictionary. */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
  function num(id) { var v = parseFloat(($(id) || {}).value); return isNaN(v) || v < 0 ? 0 : v; }

  /* ---------- District weather (Open-Meteo) ---------- */
  if ($('district-weather-form')) {
    $('district-weather-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var q = $('district-input').value.trim(), out = $('district-weather-result');
      out.hidden = false;
      if (!q) { out.textContent = 'Type a district name first — for example Gazipur.'; return; }
      out.textContent = 'Searching weather for ' + q + '…';
      fetch('https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(q) + '&count=5&language=en&format=json')
        .then(function (r) { return r.json(); })
        .then(function (geo) {
          var place = (geo.results || []).filter(function (p) { return p.country_code === 'BD'; })[0] || (geo.results || [])[0];
          if (!place) throw new Error('not found');
          return fetch('https://api.open-meteo.com/v1/forecast?latitude=' + place.latitude + '&longitude=' + place.longitude +
            '&current=temperature_2m,relative_humidity_2m,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=Asia%2FDhaka')
            .then(function (r) { return r.json(); })
            .then(function (w) {
              out.innerHTML = '<b>' + esc(place.name) + '</b>' + (place.admin1 ? ', ' + esc(place.admin1) : '') +
                ': now <b>' + Math.round(w.current.temperature_2m) + '°C</b>, humidity ' + w.current.relative_humidity_2m +
                '%, wind ' + Math.round(w.current.wind_speed_10m) + ' km/h. Today ' +
                Math.round(w.daily.temperature_2m_min[0]) + '–' + Math.round(w.daily.temperature_2m_max[0]) + '°C.';
            });
        })
        .catch(function () { out.textContent = 'Weather could not be loaded for "' + q + '" — check the spelling or try again.'; });
    });
  }

  /* ---------- GSM ---------- */
  function gsmCalc() {
    var out = $('gsm-result'); if (!out) return;
    var w = num('gsm-weight'), l = num('gsm-length'), wd = num('gsm-width');
    if (!w || !l || !wd) { out.textContent = 'Enter sample weight and size.'; return; }
    var gsm = w / ((l / 100) * (wd / 100));
    out.innerHTML = 'Fabric GSM: <b>' + gsm.toFixed(1) + ' g/m²</b>';
  }
  ['gsm-weight', 'gsm-length', 'gsm-width'].forEach(function (id) { if ($(id)) $(id).addEventListener('input', gsmCalc); });

  /* ---------- Yarn count ---------- */
  function yarnCalc() {
    var out = $('yarn-result'); if (!out) return;
    var v = num('yarn-value'), from = $('yarn-from').value;
    if (!v) { out.textContent = 'Enter a yarn count.'; return; }
    var tex = from === 'tex' ? v : from === 'ne' ? 590.5 / v : from === 'denier' ? v / 9 : 1000 / v;
    out.innerHTML = '<b>Ne</b> ' + (590.5 / tex).toFixed(2) + ' &nbsp;•&nbsp; <b>Tex</b> ' + tex.toFixed(2) +
      ' &nbsp;•&nbsp; <b>Denier</b> ' + (tex * 9).toFixed(1) + ' &nbsp;•&nbsp; <b>Nm</b> ' + (1000 / tex).toFixed(2);
  }
  ['yarn-value', 'yarn-from'].forEach(function (id) { if ($(id)) { $(id).addEventListener('input', yarnCalc); $(id).addEventListener('change', yarnCalc); } });

  /* ---------- Fabric consumption ---------- */
  function fcCalc() {
    var out = $('fc-result'); if (!out) return;
    var gsm = num('fc-gsm'), widthIn = num('fc-width'), len = num('fc-length'), qty = num('fc-qty'), wastage = num('fc-wastage');
    if (!gsm || !widthIn || !len || !qty) { out.textContent = 'Enter fabric details.'; return; }
    var widthM = widthIn * 0.0254;
    var kgPerGarment = gsm * widthM * len / 1000;
    var totalKg = kgPerGarment * qty * (1 + wastage / 100);
    var totalLen = len * qty * (1 + wastage / 100);
    out.innerHTML = 'Per garment: <b>' + kgPerGarment.toFixed(3) + ' kg</b><br>Total fabric: <b>' +
      totalKg.toFixed(1) + ' kg</b> (' + totalLen.toFixed(0) + ' metres at ' + widthIn + '" width, including ' + wastage + '% wastage)';
  }
  ['fc-gsm', 'fc-width', 'fc-length', 'fc-qty', 'fc-wastage'].forEach(function (id) { if ($(id)) $(id).addEventListener('input', fcCalc); });

  /* ---------- CGPA ---------- */
  function cgpaRow() {
    var row = document.createElement('div');
    row.className = 'form-row cgpa-row';
    row.innerHTML = '<label class="field">Credit hours <input class="input cgpa-credit" type="number" step="any" min="0" placeholder="3"></label>' +
      '<label class="field">Grade point <input class="input cgpa-grade" type="number" step="any" min="0" max="4" placeholder="3.75"></label>' +
      '<button class="btn btn-outline btn-sm cgpa-remove" type="button" aria-label="Remove course">✕</button>';
    row.querySelector('.cgpa-remove').addEventListener('click', function () { row.remove(); cgpaCalc(); });
    Array.prototype.forEach.call(row.querySelectorAll('input'), function (i) { i.addEventListener('input', cgpaCalc); });
    return row;
  }
  function cgpaCalc() {
    var out = $('cgpa-result'); if (!out) return;
    var credits = 0, points = 0;
    Array.prototype.forEach.call(document.querySelectorAll('.cgpa-row'), function (row) {
      var c = parseFloat(row.querySelector('.cgpa-credit').value) || 0;
      var g = parseFloat(row.querySelector('.cgpa-grade').value) || 0;
      credits += c; points += c * g;
    });
    out.innerHTML = credits > 0
      ? 'CGPA: <b>' + (points / credits).toFixed(2) + '</b> over ' + credits + ' credit hours'
      : 'Add your courses.';
  }
  if ($('cgpa-rows')) {
    for (var i = 0; i < 3; i++) $('cgpa-rows').appendChild(cgpaRow());
    $('cgpa-add').addEventListener('click', function () { $('cgpa-rows').appendChild(cgpaRow()); });
  }

  /* ---------- Poll (localStorage, honest local-only) ---------- */
  var POLL = {
    question: 'Which content do you enjoy most on this website?',
    options: ['Qur\'an & Hadith reminders', 'Videos', 'Islamic tools (tasbih, Qibla, zakat)', 'Bangladesh services & jobs', 'Chat with visitors']
  };
  function pollLoad() {
    try { return JSON.parse(localStorage.getItem('ass-poll') || '{"votes":[],"mine":-1}'); }
    catch (e) { return { votes: [], mine: -1 }; }
  }
  function renderPoll() {
    if (!$('poll-options')) return;
    $('poll-question').textContent = POLL.question;
    var data = pollLoad();
    var votes = POLL.options.map(function (_, i) { return data.votes[i] || 0; });
    var total = votes.reduce(function (a, b) { return a + b; }, 0);
    $('poll-options').innerHTML = POLL.options.map(function (o, i) {
      var pct = total ? Math.round(votes[i] / total * 100) : 0;
      var bar = data.mine >= 0 ? '<span class="poll-bar"><span style="width:' + pct + '%"></span></span><span class="poll-pct">' + pct + '%</span>' : '';
      return '<button class="poll-opt' + (data.mine === i ? ' mine' : '') + '" type="button" data-i="' + i + '"' +
        (data.mine >= 0 ? ' disabled' : '') + '><span>' + esc(o) + (data.mine === i ? ' ✓' : '') + '</span>' + bar + '</button>';
    }).join('') + (data.mine >= 0 ? '<p class="note">JazakAllahu khairan for voting! (' + total + ' vote(s) on this device)</p>' : '');
    Array.prototype.forEach.call(document.querySelectorAll('.poll-opt'), function (btn) {
      btn.addEventListener('click', function () {
        var d = pollLoad(), idx = parseInt(btn.getAttribute('data-i'), 10);
        d.votes[idx] = (d.votes[idx] || 0) + 1; d.mine = idx;
        try { localStorage.setItem('ass-poll', JSON.stringify(d)); } catch (e) {}
        renderPoll();
      });
    });
  }
  renderPoll();

  /* ---------- Guestbook (localStorage, honest local-only) ---------- */
  function guestLoad() {
    try { return JSON.parse(localStorage.getItem('ass-guestbook') || '[]'); } catch (e) { return []; }
  }
  function renderGuest() {
    var list = $('guest-list'); if (!list) return;
    var entries = guestLoad();
    list.innerHTML = entries.length
      ? entries.slice(0, 10).map(function (e) {
          return '<li><b>' + esc(e.name) + '</b> <span class="note">(' + esc(e.date) + ')</span><br>' + esc(e.msg) + '</li>';
        }).join('')
      : '<li class="note">No entries yet on this device — be the first to sign.</li>';
  }
  if ($('guest-form')) {
    renderGuest();
    $('guest-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('guest-name').value.trim() || 'Anonymous visitor';
      var msg = $('guest-msg').value.trim();
      if (!msg) return;
      var entries = guestLoad();
      entries.unshift({ name: name, msg: msg, date: new Date().toLocaleDateString('en-GB') });
      try { localStorage.setItem('ass-guestbook', JSON.stringify(entries.slice(0, 50))); } catch (err) {}
      $('guest-msg').value = '';
      renderGuest();
    });
  }

  /* ---------- Quote card (canvas PNG) ---------- */
  var QUOTES = [
    { text: 'So remember Me; I will remember you. Be grateful to Me and do not deny Me.', ref: "Qur'an 2:152" },
    { text: 'Indeed, with hardship comes ease.', ref: "Qur'an 94:6" },
    { text: 'And whoever relies upon Allah — then He is sufficient for him.', ref: "Qur'an 65:3" },
    { text: 'The best among you are those who learn the Qur\'an and teach it.', ref: 'Sahih al-Bukhari 5027' },
    { text: 'Make things easy and do not make them difficult; give glad tidings and do not repel people.', ref: 'Sahih al-Bukhari 69' },
    { text: 'Purity is half of faith, and Alhamdulillah fills the scale.', ref: 'Sahih Muslim 223' },
    { text: 'Take benefit of five before five: your youth before your old age…', ref: 'Al-Hakim 7846; Sahih al-Jami 1077' },
    { text: 'Allah does not look at your appearance or wealth, but at your hearts and deeds.', ref: 'Sahih Muslim 2564' }
  ];
  var quoteIdx = Math.floor((Date.now() / 86400000) % QUOTES.length);
  function drawQuote() {
    var canvas = $('quote-canvas'); if (!canvas) return;
    var ctx = canvas.getContext('2d'), q = QUOTES[quoteIdx % QUOTES.length];
    var grad = ctx.createLinearGradient(0, 0, 1080, 1080);
    grad.addColorStop(0, '#0e5440'); grad.addColorStop(1, '#04150f');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 1080, 1080);
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 6; ctx.strokeRect(40, 40, 1000, 1000);
    ctx.strokeStyle = 'rgba(201,162,39,.45)'; ctx.lineWidth = 2; ctx.strokeRect(62, 62, 956, 956);
    ctx.fillStyle = '#e6c65c'; ctx.textAlign = 'center';
    ctx.font = '140px Georgia, serif'; ctx.fillText('“', 540, 250);
    ctx.fillStyle = '#fff7dd'; ctx.font = '600 52px Georgia, serif';
    var words = q.text.split(' '), lines = [], line = '';
    words.forEach(function (w) {
      if (ctx.measureText(line + ' ' + w).width > 820 && line) { lines.push(line); line = w; }
      else line = line ? line + ' ' + w : w;
    });
    if (line) lines.push(line);
    var y = 540 - (lines.length - 1) * 38;
    lines.forEach(function (l) { ctx.fillText(l, 540, y); y += 76; });
    ctx.fillStyle = '#e6c65c'; ctx.font = '700 40px Georgia, serif';
    ctx.fillText('— ' + q.ref, 540, y + 50);
    ctx.fillStyle = 'rgba(255,247,221,.75)'; ctx.font = '32px Georgia, serif';
    ctx.fillText('Amin Sharif Shuvo • aminsharifshuvo.github.io', 540, 970);
  }
  if ($('quote-canvas')) {
    drawQuote();
    $('quote-new').addEventListener('click', function () { quoteIdx++; drawQuote(); });
    $('quote-download').addEventListener('click', function () {
      var a = document.createElement('a');
      a.download = 'quote-amin-sharif-shuvo.png';
      a.href = $('quote-canvas').toDataURL('image/png');
      a.click();
    });
  }

  /* ---------- Mini Bangla–English dictionary ---------- */
  var DICT = [
    ['Assalamu alaikum', 'আসসালামু আলাইকুম', 'Peace be upon you (greeting)'],
    ['Dhonnobad', 'ধন্যবাদ', 'Thank you'],
    ['Bhalo', 'ভালো', 'Good'],
    ['Kharap', 'খারাপ', 'Bad'],
    ['Pani', 'পানি', 'Water'],
    ['Bhat', 'ভাত', 'Rice (cooked)'],
    ['Bari / Basha', 'বাড়ি / বাসা', 'Home / house'],
    ['School', 'স্কুল', 'School'],
    ['Boi', 'বই', 'Book'],
    ['Bondhu', 'বন্ধু', 'Friend'],
    ['Bhai', 'ভাই', 'Brother'],
    ['Bon', 'বোন', 'Sister'],
    ['Ma', 'মা', 'Mother'],
    ['Baba', 'বাবা', 'Father'],
    ['Shomoy', 'সময়', 'Time'],
    ['Din', 'দিন', 'Day'],
    ['Raat', 'রাত', 'Night'],
    ['Shokal', 'সকাল', 'Morning'],
    ['Bikal', 'বিকাল', 'Afternoon'],
    ['Shondha', 'সন্ধ্যা', 'Evening'],
    ['Aaj', 'আজ', 'Today'],
    ['Agamikal', 'আগামীকাল', 'Tomorrow'],
    ['Gotokal', 'গতকাল', 'Yesterday'],
    ['Bhalobasha', 'ভালোবাসা', 'Love'],
    ['Shanti', 'শান্তি', 'Peace'],
    ['Gyan', 'জ্ঞান', 'Knowledge'],
    ['Shikkha', 'শিক্ষা', 'Education'],
    ['Kaj', 'কাজ', 'Work'],
    ['Taka', 'টাকা', 'Money / taka'],
    ['Bazaar', 'বাজার', 'Market'],
    ['Rasta', 'রাস্তা', 'Road'],
    ['Shahor', 'শহর', 'City'],
    ['Gram', 'গ্রাম', 'Village'],
    ['Desh', 'দেশ', 'Country'],
    ['Manush', 'মানুষ', 'Human / people'],
    ['Shishu', 'শিশু', 'Child'],
    ['Boro', 'বড়', 'Big'],
    ['Choto', 'ছোট', 'Small'],
    ['Notun', 'নতুন', 'New'],
    ['Purano', 'পুরনো', 'Old']
  ];
  function renderDict() {
    var list = $('dict-results'); if (!list) return;
    var q = ($('dict-search').value || '').toLowerCase().trim();
    var hits = DICT.filter(function (d) {
      return !q || (d[0] + ' ' + d[1] + ' ' + d[2]).toLowerCase().indexOf(q) !== -1;
    }).slice(0, 12);
    list.innerHTML = hits.length
      ? hits.map(function (d) { return '<li><b>' + esc(d[0]) + '</b> — ' + esc(d[1]) + ' — ' + esc(d[2]) + '</li>'; }).join('')
      : '<li class="note">Not in this small list — use Google Translate or the AI translator below.</li>';
    var g = $('dict-google');
    if (g) g.href = 'https://translate.google.com/?sl=auto&tl=bn&text=' + encodeURIComponent($('dict-search').value) + '&op=translate';
  }
  if ($('dict-results')) { renderDict(); $('dict-search').addEventListener('input', renderDict); }
})();
