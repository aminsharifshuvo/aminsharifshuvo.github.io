/* Islamic Tools page — tasbih, adhkar, Qibla, Hijri, zakat, quiz, names, duas.
   All religious texts carry their Qur'an / hadith references. */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

  /* ---------- Tasbih ---------- */
  var count = 0, target = 33;
  var countEl = $('tasbih-count'), statusEl = $('tasbih-status'), progEl = $('tasbih-progress');
  function tasbihRender() {
    if (!countEl) return;
    countEl.textContent = count;
    statusEl.textContent = 'Target: ' + target + '  •  Remaining: ' + Math.max(0, target - count);
    progEl.style.width = Math.min(100, target ? (count / target) * 100 : 0) + '%';
  }
  if ($('tasbih-btn')) {
    $('tasbih-btn').addEventListener('click', function () {
      count++;
      if (count === target) {
        statusEl.textContent = 'Alhamdulillah — target of ' + target + ' complete.';
        if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
      } else if (navigator.vibrate) navigator.vibrate(15);
      tasbihRender();
      if (count === target) statusEl.textContent = 'Alhamdulillah — target of ' + target + ' complete. Tap to continue or reset.';
    });
    Array.prototype.forEach.call(document.querySelectorAll('.dhikr-chip'), function (chip) {
      chip.addEventListener('click', function () {
        document.querySelectorAll('.dhikr-chip').forEach(function (c) { c.classList.remove('active'); });
        chip.classList.add('active');
        $('tasbih-name').textContent = chip.getAttribute('data-dhikr');
        count = 0; tasbihRender();
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll('.tasbih-target'), function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('.tasbih-target').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        target = parseInt(btn.getAttribute('data-target'), 10) || 33;
        count = 0; tasbihRender();
      });
    });
    $('tasbih-custom').addEventListener('change', function () {
      var v = parseInt(this.value, 10);
      if (v > 0) { target = v; count = 0; document.querySelectorAll('.tasbih-target').forEach(function (b) { b.classList.remove('active'); }); tasbihRender(); }
    });
    $('tasbih-reset').addEventListener('click', function () { count = 0; tasbihRender(); });
    tasbihRender();
  }

  /* ---------- Adhkar ---------- */
  var ADHKAR = [
    { title: 'Ayat al-Kursi', repeat: 1, ref: "Qur'an 2:255",
      ar: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
      en: 'Allah — there is no god but He, the Ever-Living, the Sustainer of all. Neither drowsiness nor sleep overtakes Him. To Him belongs whatever is in the heavens and the earth…' },
    { title: 'Surah Al-Ikhlas', repeat: 3, ref: "Qur'an 112; Abu Dawud 5082",
      ar: 'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ',
      en: 'Say: He is Allah, the One. Allah, the Eternal Refuge. He neither begets nor is born, nor is there anything like Him.' },
    { title: 'Surah Al-Falaq', repeat: 3, ref: "Qur'an 113; Abu Dawud 5082",
      ar: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ',
      en: 'Say: I seek refuge in the Lord of the daybreak, from the evil of what He created…' },
    { title: 'Surah An-Nas', repeat: 3, ref: "Qur'an 114; Abu Dawud 5082",
      ar: 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ',
      en: 'Say: I seek refuge in the Lord of mankind, the King of mankind, the God of mankind, from the evil of the retreating whisperer…' },
    { title: 'Sayyidul Istighfar (best way to seek forgiveness)', repeat: 1, ref: 'Sahih al-Bukhari 6306',
      ar: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ خَلَقْتَنِي وَأَنَا عَبْدُكَ وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
      en: 'O Allah, You are my Lord, none has the right to be worshipped but You. You created me and I am Your servant, and I abide by Your covenant and promise as much as I can…' },
    { title: 'Hasbunallah wa ni‘mal wakeel', repeat: 7, ref: "Qur'an 3:173; Abu Dawud 5081",
      ar: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ',
      en: 'Allah is sufficient for us, and He is the best Disposer of affairs.' },
    { title: 'La ilaha illallah wahdahu…', repeat: 100, ref: 'Sahih al-Bukhari 3293; Sahih Muslim 2691',
      ar: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
      en: 'None has the right to be worshipped but Allah alone, with no partner. His is the dominion and His is the praise, and He is able to do all things.' },
    { title: 'SubhanAllahi wa bihamdihi', repeat: 100, ref: 'Sahih al-Bukhari 6405; Sahih Muslim 2691',
      ar: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
      en: 'Glory and praise be to Allah.' },
    { title: 'Bismillahilladhi la yadurru…', repeat: 3, ref: 'Abu Dawud 5088; At-Tirmidhi 3388',
      ar: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
      en: 'In the name of Allah, with whose name nothing on earth or in heaven can cause harm, and He is the All-Hearing, All-Knowing.' },
    { title: 'Raditu billahi Rabba…', repeat: 3, ref: 'Abu Dawud 5072; At-Tirmidhi 3389',
      ar: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',
      en: 'I am pleased with Allah as my Lord, Islam as my religion, and Muhammad (peace be upon him) as my Prophet.' }
  ];
  function renderAdhkar() {
    var list = $('adhkar-list'); if (!list) return;
    list.innerHTML = ADHKAR.map(function (a, i) {
      return '<article class="card adhkar-card"><h3>' + esc(a.title) + '</h3>' +
        '<p class="arabic-text" lang="ar" dir="rtl">' + esc(a.ar) + '</p>' +
        '<p>' + esc(a.en) + '</p>' +
        '<p class="note">Repeat: ' + a.repeat + '× &nbsp;•&nbsp; ' + esc(a.ref) + '</p>' +
        '<div class="btn-row"><button class="btn btn-gold btn-sm adhkar-count" type="button" data-i="' + i + '" data-left="' + a.repeat + '">Count (' + a.repeat + ' left)</button></div></article>';
    }).join('');
    Array.prototype.forEach.call(list.querySelectorAll('.adhkar-count'), function (btn) {
      btn.addEventListener('click', function () {
        var left = parseInt(btn.getAttribute('data-left'), 10) - 1;
        btn.setAttribute('data-left', left);
        if (left <= 0) { btn.textContent = 'Done — Alhamdulillah'; btn.disabled = true; if (navigator.vibrate) navigator.vibrate(80); }
        else btn.textContent = 'Count (' + left + ' left)';
      });
    });
  }
  if ($('adhkar-list')) {
    renderAdhkar();
    Array.prototype.forEach.call(document.querySelectorAll('.adhkar-tab'), function (tab) {
      tab.addEventListener('click', function () {
        document.querySelectorAll('.adhkar-tab').forEach(function (t) { t.classList.remove('active'); });
        tab.classList.add('active'); renderAdhkar();
      });
    });
  }

  /* ---------- Qibla ---------- */
  var KAABA = { lat: 21.4225, lng: 39.8262 };
  var qiblaBearing = null, heading = null;
  function qiblaFrom(lat, lng) {
    var phi1 = lat * Math.PI / 180, phi2 = KAABA.lat * Math.PI / 180;
    var dLambda = (KAABA.lng - lng) * Math.PI / 180;
    var y = Math.sin(dLambda) * Math.cos(phi2);
    var x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLambda);
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  }
  function compassPoint(deg) {
    var pts = ['North', 'North-East', 'East', 'South-East', 'South', 'South-West', 'West', 'North-West'];
    return pts[Math.round(deg / 45) % 8];
  }
  function qiblaRender(lat, lng, label) {
    qiblaBearing = qiblaFrom(lat, lng);
    $('qibla-result').innerHTML = 'Qibla from <b>' + esc(label) + '</b>: <b>' + qiblaBearing.toFixed(1) + '°</b> from north (' + compassPoint(qiblaBearing) + ').';
    updateNeedle();
  }
  function updateNeedle() {
    var needle = $('qibla-needle'); if (!needle || qiblaBearing === null) return;
    var rot = heading === null ? qiblaBearing : (qiblaBearing - heading);
    needle.style.transform = 'translate(-50%,-50%) rotate(' + (rot - 90) + 'deg)';
  }
  if ($('qibla-locate')) {
    $('qibla-locate').addEventListener('click', function () {
      if (!navigator.geolocation) { $('qibla-result').textContent = 'Geolocation is not available in this browser — please choose a city.'; return; }
      $('qibla-result').textContent = 'Finding your location…';
      navigator.geolocation.getCurrentPosition(function (pos) {
        qiblaRender(pos.coords.latitude, pos.coords.longitude, 'your location (' + pos.coords.latitude.toFixed(3) + ', ' + pos.coords.longitude.toFixed(3) + ')');
      }, function () {
        $('qibla-result').textContent = 'Location permission was not granted — please choose a city or enter coordinates.';
      }, { timeout: 10000 });
    });
    $('qibla-city').addEventListener('change', function () {
      if (!this.value) return;
      var p = this.value.split(','), name = this.options[this.selectedIndex].text;
      qiblaRender(parseFloat(p[0]), parseFloat(p[1]), name);
    });
    $('qibla-manual').addEventListener('click', function () {
      var lat = parseFloat($('qibla-lat').value), lng = parseFloat($('qibla-lng').value);
      if (isNaN(lat) || isNaN(lng)) { $('qibla-result').textContent = 'Please enter valid latitude and longitude.'; return; }
      qiblaRender(lat, lng, lat.toFixed(3) + ', ' + lng.toFixed(3));
    });
    $('qibla-compass').addEventListener('click', function () {
      function listen() {
        window.addEventListener('deviceorientationabsolute', onOrient, true);
        window.addEventListener('deviceorientation', onOrient, true);
        $('qibla-note').textContent = 'Compass on: hold the phone flat and turn until the gold arrow points up — that is the Qibla.';
      }
      function onOrient(e) {
        if (typeof e.webkitCompassHeading === 'number') heading = e.webkitCompassHeading;
        else if (e.alpha !== null && e.alpha !== undefined) heading = (360 - e.alpha) % 360;
        updateNeedle();
      }
      if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') {
        DeviceOrientationEvent.requestPermission().then(function (r) {
          if (r === 'granted') listen();
          else $('qibla-note').textContent = 'Compass permission was not granted — use the bearing number with a physical compass.';
        }).catch(function () { $('qibla-note').textContent = 'Compass is not available on this device — use the bearing number.'; });
      } else if (window.DeviceOrientationEvent) listen();
      else $('qibla-note').textContent = 'This device has no compass sensor — use the bearing number with a physical compass.';
    });
  }

  /* ---------- Hijri calendar & countdowns ---------- */
  var hijriFmt = null;
  try { hijriFmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' }); } catch (e) { hijriFmt = null; }
  var MONTHS = ['Muharram', 'Safar', "Rabi' al-Awwal", "Rabi' al-Thani", 'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', "Sha'ban", 'Ramadan', 'Shawwal', "Dhul-Qa'dah", 'Dhul-Hijjah'];
  function hijriParts(date) {
    if (!hijriFmt) return null;
    var parts = hijriFmt.formatToParts(date), out = {};
    parts.forEach(function (p) { out[p.type] = parseInt(p.value, 10); });
    return out; // {day, month, year}
  }
  function findHijri(day, month, maxDays) {
    var d = new Date(); d.setHours(12, 0, 0, 0);
    for (var i = 0; i <= (maxDays || 400); i++) {
      var t = new Date(d.getTime() + i * 86400000), h = hijriParts(t);
      if (h && h.day === day && h.month === month) return { date: t, days: i };
    }
    return null;
  }
  function fmtDate(d) { return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
  if ($('hijri-today')) {
    var today = new Date(), h = hijriParts(today);
    if (h) {
      $('hijri-today').textContent = h.day + ' ' + MONTHS[h.month - 1] + ' ' + h.year + ' AH';
      $('hijri-greg').textContent = fmtDate(today);
      var ramadan = findHijri(1, 9), fitr = findHijri(1, 10), adha = findHijri(10, 12);
      if (ramadan) {
        $('ramadan-count').textContent = ramadan.days === 0 ? 'Ramadan is here!' : ramadan.days + ' days';
        $('ramadan-date').textContent = '1 Ramadan expected around ' + fmtDate(ramadan.date) + ' (subject to moon sighting).';
      }
      if (fitr) $('eid-fitr').textContent = fitr.days + ' days — ' + fmtDate(fitr.date);
      if (adha) $('eid-adha').textContent = adha.days + ' days — ' + fmtDate(adha.date);
      var events = [
        ['1 Ramadan — start of fasting', findHijri(1, 9)],
        ['Laylat al-Qadr — seek it in the last 10 nights of Ramadan', findHijri(21, 9)],
        ['Eid al-Fitr — 1 Shawwal', fitr],
        ['Day of Arafah — 9 Dhul-Hijjah', findHijri(9, 12)],
        ['Eid al-Adha — 10 Dhul-Hijjah', adha],
        ['Islamic New Year — 1 Muharram', findHijri(1, 1)],
        ['Day of Ashura — 10 Muharram', findHijri(10, 1)]
      ].filter(function (e) { return e[1]; }).sort(function (a, b) { return a[1].days - b[1].days; });
      $('hijri-events').innerHTML = events.map(function (e) {
        return '<li><b>' + esc(e[0]) + '</b> — ' + fmtDate(e[1].date) + ' (' + e[1].days + ' days)</li>';
      }).join('');
    } else {
      $('hijri-today').textContent = 'Hijri calendar is not supported in this browser.';
    }
  }

  /* ---------- Zakat ---------- */
  function num(id) { var v = parseFloat(($(id) || {}).value); return isNaN(v) || v < 0 ? 0 : v; }
  function zakatCalc() {
    var out = $('zakat-result'); if (!out) return;
    var goldValue = num('z-gold-g') * num('z-gold-p');
    var silverValue = num('z-silver-g') * num('z-silver-p');
    var total = num('z-cash') + goldValue + silverValue + num('z-business') - num('z-debts');
    var nisab = $('z-nisab').value === 'silver' ? 595 * num('z-silver-p') : 85 * num('z-gold-p');
    var fmt = function (n) { return 'BDT ' + Math.round(n).toLocaleString('en-IN'); };
    if (total <= 0 && nisab <= 0) { out.textContent = 'Enter your amounts (and the gold/silver price) to calculate.'; return; }
    var lines = 'Zakatable wealth: <b>' + fmt(Math.max(0, total)) + '</b><br>Nisab threshold: <b>' + (nisab > 0 ? fmt(nisab) : 'enter the metal price') + '</b><br>';
    if (nisab > 0 && total >= nisab) lines += 'Zakat due (2.5%): <b>' + fmt(total * 0.025) + '</b> — may Allah accept it.';
    else if (nisab > 0) lines += 'Your wealth is below the nisab, so zakat is not obligatory on it. Voluntary charity (sadaqah) is always beloved to Allah.';
    out.innerHTML = lines;
  }
  Array.prototype.forEach.call(document.querySelectorAll('.zakat-in'), function (el) {
    el.addEventListener('input', zakatCalc); el.addEventListener('change', zakatCalc);
  });

  /* ---------- Quiz ---------- */
  var QUIZ = [
    { q: 'Which surah was revealed first?', options: ['Al-Fatihah', 'Al-Alaq', 'Al-Baqarah', 'Ya-Sin'], answer: 1, ref: "The first revelation was the opening of Surah Al-Alaq (96:1–5) — Sahih al-Bukhari 3." },
    { q: 'What is the longest surah in the Qur\'an?', options: ['Aal-e-Imran', 'An-Nisa', 'Al-Baqarah', 'Al-Ma\'idah'], answer: 2, ref: 'Al-Baqarah has 286 verses, the longest surah.' },
    { q: 'What is the shortest surah in the Qur\'an?', options: ['Al-Ikhlas', 'An-Nasr', 'Al-Kawthar', 'Al-Asr'], answer: 2, ref: 'Al-Kawthar has only 3 verses.' },
    { q: 'How many pillars does Islam have?', options: ['Three', 'Four', 'Five', 'Seven'], answer: 2, ref: '“Islam is built upon five…” — Sahih al-Bukhari 8; Sahih Muslim 16.' },
    { q: 'Who was the first muezzin (caller to prayer) of Islam?', options: ['Umar ibn al-Khattab', 'Bilal ibn Rabah', 'Zayd ibn Harithah', 'Salman al-Farsi'], answer: 1, ref: 'Bilal ibn Rabah (may Allah be pleased with him) was the first muezzin.' },
    { q: 'Which month begins the Hijri year?', options: ['Ramadan', 'Rajab', 'Muharram', 'Shawwal'], answer: 2, ref: 'Muharram is the first month of the Hijri calendar.' },
    { q: 'What is the rate of zakat on savings above the nisab?', options: ['1%', '2.5%', '5%', '10%'], answer: 1, ref: 'Zakat on money is one-fortieth = 2.5% — Sahih al-Bukhari 1454.' },
    { q: 'Laylat al-Qadr is sought in which part of Ramadan?', options: ['First 10 nights', 'Middle 10 nights', 'Last 10 nights', 'Only the 27th night'], answer: 2, ref: '“Seek Laylat al-Qadr in the last ten nights of Ramadan.” — Sahih al-Bukhari 2020.' },
    { q: 'Ramadan is which month of the Hijri year?', options: ['7th', '8th', '9th', '10th'], answer: 2, ref: 'Ramadan is the ninth month — Qur\'an 2:185.' },
    { q: 'Eid al-Fitr is celebrated on…', options: ['1 Ramadan', '1 Shawwal', '10 Dhul-Hijjah', '1 Muharram'], answer: 1, ref: 'Eid al-Fitr is on 1 Shawwal, the day after Ramadan ends.' }
  ];
  var qi = 0, score = 0;
  function quizRender() {
    if (!$('quiz-question')) return;
    var item = QUIZ[qi];
    $('quiz-progress').textContent = 'Question ' + (qi + 1) + ' of ' + QUIZ.length + '  •  Score: ' + score;
    $('quiz-question').textContent = item.q;
    $('quiz-feedback').hidden = true;
    $('quiz-next').hidden = true; $('quiz-restart').hidden = true;
    $('quiz-options').innerHTML = item.options.map(function (o, i) {
      return '<button class="btn btn-outline quiz-opt" type="button" data-i="' + i + '">' + esc(o) + '</button>';
    }).join('');
    Array.prototype.forEach.call(document.querySelectorAll('.quiz-opt'), function (btn) {
      btn.addEventListener('click', function () {
        var picked = parseInt(btn.getAttribute('data-i'), 10);
        var correct = picked === item.answer;
        if (correct) score++;
        Array.prototype.forEach.call(document.querySelectorAll('.quiz-opt'), function (b, i) {
          b.disabled = true;
          if (i === item.answer) b.classList.add('quiz-right');
          else if (i === picked) b.classList.add('quiz-wrong');
        });
        var fb = $('quiz-feedback');
        fb.hidden = false;
        fb.innerHTML = (correct ? '<b>Correct — Alhamdulillah!</b> ' : '<b>Not quite.</b> ') + esc(item.ref);
        $('quiz-progress').textContent = 'Question ' + (qi + 1) + ' of ' + QUIZ.length + '  •  Score: ' + score;
        if (qi < QUIZ.length - 1) $('quiz-next').hidden = false;
        else {
          $('quiz-restart').hidden = false;
          fb.innerHTML += '<br><b>Final score: ' + score + ' / ' + QUIZ.length + '</b>' + (score === QUIZ.length ? ' — MashaAllah, perfect!' : ' — keep learning, may Allah increase you in knowledge.');
        }
      });
    });
  }
  if ($('quiz-question')) {
    quizRender();
    $('quiz-next').addEventListener('click', function () { qi++; quizRender(); });
    $('quiz-restart').addEventListener('click', function () { qi = 0; score = 0; quizRender(); });
  }

  /* ---------- Baby names ---------- */
  var NAMES = [
    ['Arwa', 'Girl', 'Female mountain goat; name of an aunt of the Prophet (peace be upon him)'],
    ['Sidra', 'Girl', 'Lote tree — Sidrat al-Muntaha, mentioned in the Qur\'an (53:14)'],
    ['Maryam', 'Girl', 'Mother of Isa (Jesus), honoured with a surah named after her (Qur\'an 19)'],
    ['Fatimah', 'Girl', 'Daughter of the Prophet (peace be upon him)'],
    ['Khadijah', 'Girl', 'First wife of the Prophet (peace be upon him), first believer'],
    ['Aisha', 'Girl', 'Wife of the Prophet (peace be upon him), scholar of the Ummah'],
    ['Asma', 'Girl', 'Asma bint Abi Bakr, called Zat-un-Nataqain'],
    ['Hafsa', 'Girl', 'Wife of the Prophet (peace be upon him), keeper of the Qur\'an manuscript'],
    ['Zainab', 'Girl', 'Daughter of the Prophet (peace be upon him)'],
    ['Ruqayyah', 'Girl', 'Daughter of the Prophet (peace be upon him)'],
    ['Sumayyah', 'Girl', 'First martyr of Islam'],
    ['Rumaysa', 'Girl', 'Umm Sulaym, a noble companion (Sahih Muslim 2456)'],
    ['Salma', 'Girl', 'Safe, peaceful'],
    ['Noor', 'Girl', 'Light (Qur\'an 24:35)'],
    ['Huda', 'Girl', 'Guidance'],
    ['Iman', 'Girl', 'Faith'],
    ['Layla', 'Girl', 'Night'],
    ['Jannah', 'Girl', 'Paradise / garden'],
    ['Safa', 'Girl', 'Purity; the hill of Safa in Makkah (Qur\'an 2:158)'],
    ['Marwah', 'Girl', 'The hill of Marwah in Makkah (Qur\'an 2:158)'],
    ['Muhammad', 'Boy', 'The praised one — name of the Prophet (peace be upon him)'],
    ['Abdullah', 'Boy', 'Servant of Allah — most beloved name to Allah (Sahih Muslim 2132)'],
    ['Abdur-Rahman', 'Boy', 'Servant of the Most Merciful (Sahih Muslim 2132)'],
    ['Ibrahim', 'Boy', 'Prophet Ibrahim, father of the prophets'],
    ['Yusuf', 'Boy', 'Prophet Yusuf; a surah is named after him (Qur\'an 12)'],
    ['Hamza', 'Boy', 'Uncle of the Prophet (peace be upon him), Lion of Allah'],
    ['Bilal', 'Boy', 'First muezzin of Islam'],
    ['Zayd', 'Boy', 'Growth, abundance; Zayd ibn Harithah, beloved of the Prophet'],
    ['Anas', 'Boy', 'Anas ibn Malik, servant of the Prophet for ten years'],
    ['Umar', 'Boy', 'Umar ibn al-Khattab, second caliph, Al-Faruq'],
    ['Uthman', 'Boy', 'Uthman ibn Affan, third caliph, compiler of the Qur\'an'],
    ['Ali', 'Boy', 'Ali ibn Abi Talib, fourth caliph'],
    ['Hasan', 'Boy', 'Grandson of the Prophet (peace be upon him)'],
    ['Husayn', 'Boy', 'Grandson of the Prophet (peace be upon him)'],
    ['Talha', 'Boy', 'Talha ibn Ubaydullah, one of the ten promised Paradise'],
    ['Zubayr', 'Boy', 'Az-Zubayr ibn al-Awwam, disciple of the Prophet'],
    ['Khalid', 'Boy', 'Khalid ibn al-Walid, Sword of Allah'],
    ['Rayyan', 'Boy', 'Gate of Paradise for those who fast (Sahih al-Bukhari 1896)'],
    ['Tariq', 'Boy', 'Morning star (Qur\'an 86:1–3)'],
    ['Saad', 'Boy', 'Sa\'d ibn Abi Waqqas, one of the ten promised Paradise']
  ];
  var nameGender = 'all';
  function renderNames() {
    var box = $('name-results'); if (!box) return;
    var q = ($('name-search').value || '').toLowerCase().trim();
    var hits = NAMES.filter(function (n) {
      return (nameGender === 'all' || n[1] === nameGender) &&
        (!q || (n[0] + ' ' + n[1] + ' ' + n[2]).toLowerCase().indexOf(q) !== -1);
    });
    box.innerHTML = hits.map(function (n) {
      return '<article class="card name-card"><h3>' + esc(n[0]) + ' <span class="chip">' + n[1] + '</span></h3><p>' + esc(n[2]) + '</p></article>';
    }).join('') || '<p class="note">No name found in this small list — try another spelling.</p>';
    $('name-count').textContent = hits.length + ' name(s) shown.';
  }
  if ($('name-results')) {
    renderNames();
    $('name-search').addEventListener('input', renderNames);
    Array.prototype.forEach.call(document.querySelectorAll('.name-filter'), function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('.name-filter').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active'); nameGender = btn.getAttribute('data-gender'); renderNames();
      });
    });
  }

  /* ---------- Duas ---------- */
  var DUAS = [
    { title: 'Dua in Distress', ref: 'Sahih Muslim 2713',
      ar: 'لَا إِلَهَ إِلَّا اللَّهُ الْعَظِيمُ الْحَلِيمُ، لَا إِلَهَ إِلَّا اللَّهُ رَبُّ الْعَرْشِ الْعَظِيمِ، لَا إِلَهَ إِلَّا اللَّهُ رَبُّ السَّمَاوَاتِ وَرَبُّ الْأَرْضِ وَرَبُّ الْعَرْشِ الْكَرِيمِ',
      en: 'None has the right to be worshipped but Allah, the Magnificent, the Forbearing. None has the right to be worshipped but Allah, Lord of the Magnificent Throne…' },
    { title: 'Dua for Illness', ref: 'Sahih al-Bukhari 5743',
      ar: 'اللَّهُمَّ رَبَّ النَّاسِ أَذْهِبِ الْبَأْسَ اشْفِهِ وَأَنْتَ الشَّافِي لَا شِفَاءَ إِلَّا شِفَاؤُكَ شِفَاءً لَا يُغَادِرُ سَقَمًا',
      en: 'O Allah, Lord of mankind, remove the hardship and heal — You are the Healer; there is no healing but Yours, a healing that leaves no illness behind.' },
    { title: 'Dua for Travel', ref: "Qur'an 43:13–14; Sahih Muslim 1342",
      ar: 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ',
      en: 'Glory be to Him who has subjected this to us, and we could never have done it by ourselves; and to our Lord we shall surely return.' },
    { title: 'Dua Against Anxiety & Sorrow', ref: 'Sahih al-Bukhari 6369',
      ar: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ وَالْعَجْزِ وَالْكَسَلِ وَالْبُخْلِ وَالْجُبْنِ وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ',
      en: 'O Allah, I seek refuge in You from anxiety and sorrow, weakness and laziness, miserliness and cowardice, the burden of debt and being overpowered by men.' },
    { title: 'Dua for Parents', ref: "Qur'an 17:24",
      ar: 'رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',
      en: 'My Lord, have mercy upon them as they brought me up when I was small.' },
    { title: 'Dua for Knowledge', ref: "Qur'an 20:114",
      ar: 'رَّبِّ زِدْنِي عِلْمًا',
      en: 'My Lord, increase me in knowledge.' },
    { title: 'Dua for Good in Both Worlds', ref: "Qur'an 2:201",
      ar: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
      en: 'Our Lord, give us good in this world and good in the Hereafter, and shield us from the punishment of the Fire.' },
    { title: 'Dua When Leaving Home', ref: 'Abu Dawud 5095; At-Tirmidhi 3426',
      ar: 'بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
      en: 'In the name of Allah, I place my trust in Allah; there is no might and no power except with Allah.' }
  ];
  if ($('dua-list')) {
    $('dua-list').innerHTML = DUAS.map(function (d) {
      return '<article class="card adhkar-card"><h3>' + esc(d.title) + '</h3>' +
        '<p class="arabic-text" lang="ar" dir="rtl">' + esc(d.ar) + '</p><p>' + esc(d.en) + '</p>' +
        '<p class="note">' + esc(d.ref) + '</p></article>';
    }).join('');
  }
})();
