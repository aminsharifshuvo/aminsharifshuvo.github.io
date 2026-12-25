'use strict';
/* AI Zone — honest free tools.
   Client-side (no API): Site Assistant (rule-based), Writing template generator,
   extractive Summarizer.
   API-dependent: Translation (MyMemory free API), Image generation (Pollinations).
   Pure functions are exported for Node tests; DOM code is guarded. */

var STOPWORDS = {};
('a an the and or but if then else when while of at by for with about into through after over between out against during without before under around among is are was were be been being have has had do does did will would shall should can could may might must i you he she it we they this that these those my your his her its our their me him them us as to in on from not no so than too very just also').split(' ').forEach(function (w) { STOPWORDS[w] = true; });

function splitSentences(text) {
  var clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  var parts = clean.match(/[^.!?]+[.!?]+["'”’)]?|[^.!?]+$/g) || [];
  return parts.map(function (s) { return s.trim(); }).filter(function (s) { return s.length > 0; });
}

function wordsOf(text) {
  return String(text || '').toLowerCase().match(/[a-z0-9']+/g) || [];
}

/* Extractive summarizer: score each sentence by keyword frequency
   (normalised by length), with a small bonus for opening/closing
   sentences, then return the top N in original order. */
function summarizeText(text, count) {
  var n = Math.max(1, parseInt(count, 10) || 3);
  var sentences = splitSentences(text);
  if (!sentences.length) return '';
  if (sentences.length <= n) return sentences.join(' ');

  var freq = {};
  sentences.forEach(function (s) {
    wordsOf(s).forEach(function (w) {
      if (w.length > 2 && !STOPWORDS[w]) freq[w] = (freq[w] || 0) + 1;
    });
  });

  var scored = sentences.map(function (s, i) {
    var ws = wordsOf(s).filter(function (w) { return w.length > 2 && !STOPWORDS[w]; });
    var score = 0;
    ws.forEach(function (w) { score += freq[w] || 0; });
    score = ws.length ? score / Math.sqrt(ws.length) : 0;
    if (i === 0) score *= 1.25;                       /* lead sentence bonus */
    if (i === sentences.length - 1) score *= 1.1;     /* closing bonus */
    if (ws.length < 3) score *= 0.4;                  /* fragments rank low */
    return { s: s, i: i, score: score };
  });

  return scored.slice()
    .sort(function (a, b) { return b.score - a.score || a.i - b.i; })
    .slice(0, n)
    .sort(function (a, b) { return a.i - b.i; })
    .map(function (x) { return x.s; })
    .join(' ');
}

/* Rule-based Site Assistant: answers only about this website.
   Replies are plain text; known paths/URLs are linkified in the DOM layer. */
function assistantReply(input) {
  var q = String(input || '').toLowerCase().trim();
  if (!q) return 'Please type a question — for example: "When are the prayer times?" or "When is the SSC exam?"';
  function has() {
    for (var i = 0; i < arguments.length; i++) if (q.indexOf(arguments[i]) !== -1) return true;
    return false;
  }

  if (has('tasbih', 'adhkar', 'dhikr', 'qibla', 'hijri', 'ramadan', 'zakat', 'quiz', 'baby name', 'name meaning', 'dua')) {
    return 'Islamic Tools page: islamic.html — tasbih counter, morning/evening adhkar, Qibla compass, Hijri calendar, Ramadan countdown, zakat calculator, Islamic quiz, baby name meanings and duas with references.';
  }
  if (has('pet', 'bird', 'pakhi', 'budgie', 'cockatiel', 'lovebird', 'finch', 'pigeon', 'kobutor', 'quail', 'murgi', 'chicken', 'duck', 'rabbit', 'khorgosh', 'aquarium', 'fish', 'mach', 'goat', 'chagol', 'cat', 'biral', 'egg hatch', 'incubation')) {
    return 'Pets & Birds guide: pets.html — Bangladesh birds and halal pets with full food charts, diseases, egg incubation calculator, symptom checker, food safety search and a Pet AI Assistant.';
  }
  if (has('result', 'emergency', '999', 'blood', 'train', 'bus ticket', 'nid', 'passport', 'licence', 'license', 'gold price', 'dollar', 'cgpa', 'gsm', 'yarn', 'textile calculator', 'poll', 'guestbook', 'dictionary', 'scholarship', 'admission')) {
    return 'Bangladesh Services & Student Zone: services.html — SSC/HSC results, emergency numbers, blood donors, tickets, NID/passport, textile & CGPA calculators, poll, guestbook, quote cards and dictionary.';
  }
  if (has('prayer', 'salah', 'salat', 'namaz', 'fajr', 'maghrib', 'isha', 'dhuhr', 'asr')) {
    return 'Prayer times for any city in the world are on the home page: index.html#prayer-times — search your city or use your location. It shows Fajr, Dhuhr, Asr, Maghrib and Isha, with the next prayer highlighted.';
  }
  if (has('mosque', 'masjid', 'salafi mosque')) {
    return 'Salafi / Ahle Hadith mosque locations in Bangladesh are on the home page: index.html#salafi-mosques — search by district or division, with the Salafi Connect 64-district directory.';
  }
  if (has('job', 'chakri', 'circular', 'niyog')) {
    return 'Latest Bangladesh government job circulars with deadlines are on the home page: index.html#govt-jobs — always verify the official circular before applying.';
  }
  if (has('ssc')) {
    return 'SSC & Equivalent 2027: the exams are scheduled from 14 March to 15 April 2027. See the exam section on the home page: index.html#updates';
  }
  if (has('hsc')) {
    return 'HSC & Equivalent 2027: the exams are scheduled from 6 June to 13 July 2027. See the exam section on the home page: index.html#updates';
  }
  if (has('exam', 'routine', 'board')) {
    return 'Bangladesh board exams 2027 — SSC: 14 March to 15 April 2027. HSC: 6 June to 13 July 2027. Details are on the home page: index.html#updates';
  }
  if (has('halaqa', 'course', 'dai', 'class', 'lecture', 'ds islamic')) {
    return 'Course & Halaqa updates: the Friday halaqa at DS Islamic Center, Uttara runs every Friday from 3:45 pm. The Online Dai Training (sisters only) starts 26 December. See index.html#updates for the latest course and halaqa cards.';
  }
  if (has('video', 'channel', 'youtube', 'watch', 'shorts')) {
    return 'Watch on the Videos page: video.html — channels: AMIN SHARIF https://www.youtube.com/@aminsharifshuvo (hadith, verses, duas, Seerah), ZAHIN SHUVO https://www.youtube.com/@zahinshuvo (good manners) and THIS IS SHUVO https://www.youtube.com/@thisisshuvoofficial (tree plantation and nature).';
  }
  if (has('cv', 'resume', 'biodata')) {
    return 'Shuvo\'s CV is on the home page: index.html#cv — you can read his education, skills and experience there and download the PDF.';
  }
  if (has('contact', 'whatsapp', 'email', 'phone', 'message', 'reach')) {
    return 'Contact Shuvo: WhatsApp https://wa.me/8801728590595 or email aminsharifshuvo@gmail.com. There is also a contact section here: index.html#contact';
  }
  if (has('quran', "qur'an", 'surah', 'tafsir', 'recitation')) {
    return 'Read the Qur\'an with translation, tafsir and recitation on the Quran page: quran.html — the big buttons open on quran.com.';
  }
  if (has('hadith', 'sunnah', 'bukhari', 'muslim')) {
    return 'Authentic hadith with references are on the Hadith page: hadith.html — the big buttons open on sunnah.com.';
  }
  if (has('tool', 'calculator', 'converter', 'zakat', 'age', 'bmi')) {
    return 'Free everyday tools (calculators and converters) are on the Tools page: tools.html — and the AI tools on this page are just below: writing, translation, summarizer and image generation.';
  }
  if (has('news', 'headline', 'somoy')) {
    return 'The latest Bangladesh news headlines are on the home page: index.html#news';
  }
  if (has('telegram', 'salaf lens', 'channel join')) {
    return 'Join the SALAF LENS Telegram channel: https://t.me/salaflens — daily reminders upon the Qur\'an and authentic Sunnah.';
  }
  if (has('image', 'picture', 'draw', 'photo', 'generate')) {
    return 'You can generate a free image further down this page in the AI Image Generation section — try an Islamic geometric pattern, nature, mosque architecture or calligraphy art prompt (no people or faces, please).';
  }
  if (has('translate', 'translation', 'bangla', 'english to')) {
    return 'Use the AI Translation tool on this page: ai.html#translation — Bangla and English first, plus 100+ languages, auto-detect and a quick Bangla-English swap.';
  }
  if (has('summar', 'shorten')) {
    return 'Use the AI Summarizer on this page — paste a long text and it picks the most important sentences (3, 5 or 8) right in your browser.';
  }
  if (has('essay', 'letter', 'application', 'paragraph', 'write', 'writing')) {
    return 'Use the AI Writing template generator on this page — choose essay, letter, application or paragraph, enter a topic, and it builds a structured outline you can fill in.';
  }
  if (has('who is', 'about', 'shuvo', 'amin')) {
    return 'Amin Sharif Shuvo is a Textile Engineering student at DIU from Uttara, Dhaka, sharing knowledge upon the Qur\'an and authentic Sunnah. More about him: index.html#about and his CV: index.html#cv';
  }
  if (has('explore', 'discover')) {
    return 'The Explore page collects more to discover: explore.html';
  }
  if (has('salam', 'hello', 'hi', 'hey')) {
    return 'Wa alaikumus salam! I am the Site Assistant. Ask me about prayer times, SSC/HSC exams, courses and halaqa, videos, the CV, tools, news, or how to contact Shuvo.';
  }
  if (has('thank', 'jazak', 'shukran')) {
    return 'Wa iyyak — you are welcome. May Allah bless you. Anything else about this website?';
  }
  return 'I only answer questions about this website, and I did not recognise that one. Try asking about: prayer times, SSC or HSC exams, courses and halaqa, videos and channels, the CV, Quran or Hadith pages, tools, news, or contact / WhatsApp. For general questions, use the full AI links below (ChatGPT, Gemini, Claude, Perplexity).';
}

/* Structured writing template generator (client-side, honest template —
   it gives the skeleton and prompts; you write the words). */
function writingTemplate(topic, type) {
  var t = String(topic || '').trim() || 'Your Topic';
  var kind = String(type || 'essay').toLowerCase();
  var title = t.replace(/\w\S*/g, function (w) { return w.charAt(0).toUpperCase() + w.slice(1); });

  if (kind === 'letter') {
    return [
      'LETTER — ' + title,
      '',
      '[Your address]',
      '[Date]',
      '',
      'Dear [Name],',
      '',
      'Opening: I hope this letter finds you well. I am writing to you about ' + t + '.',
      '[Say in one or two sentences why you are writing.]',
      '',
      'Body paragraph 1 — the main news or reason:',
      '[Write the most important point about ' + t + ' first. Give a clear example.]',
      '',
      'Body paragraph 2 — details and feelings:',
      '[Add supporting details. How does this affect you or the reader?]',
      '',
      'Body paragraph 3 — what happens next:',
      '[Ask a question, make a plan, or say what you hope will happen.]',
      '',
      'Closing: [Sum up in one sentence.] Please write back soon.',
      '',
      'With best wishes,',
      '[Your name]',
      '',
      'Checklist: address and date at the top? One idea per paragraph? Friendly closing and your name?'
    ].join('\n');
  }

  if (kind === 'application') {
    return [
      'APPLICATION — ' + title,
      '',
      '[Date]',
      'To',
      'The [Headmaster / Principal / Manager],',
      '[School / College / Office name],',
      '[Address].',
      '',
      'Subject: Application for ' + t + '.',
      '',
      'Sir/Madam,',
      '',
      'With due respect, I beg to state that [state your situation clearly — who you are, class/section or position, and the reason related to ' + t + '].',
      '',
      '[Second paragraph: give the exact dates or details, and explain why this is necessary. Keep it short and polite.]',
      '',
      'I, therefore, pray and hope that you would be kind enough to grant my application and oblige thereby.',
      '',
      'Yours faithfully,',
      '[Your name]',
      '[Class / Section / Roll, or designation]',
      '',
      'Checklist: date and address correct? Subject line clear? Polite tone, no extra stories? Name and roll at the end?'
    ].join('\n');
  }

  if (kind === 'paragraph') {
    return [
      'PARAGRAPH — ' + title,
      '',
      'Topic sentence: ' + title + ' is [one clear sentence that states the main idea].',
      '',
      'Supporting sentences (write 6–8):',
      '1. [Define or introduce ' + t + ' — what is it, where/when does it happen?]',
      '2. [Give the first important detail or cause.]',
      '3. [Give the second detail, with an example.]',
      '4. [Give the third detail — benefits, problems, or how it affects people.]',
      '5. [Add one more point: what should be done, or your own observation.]',
      '',
      'Concluding sentence: [Restate the main idea in different words — why ' + t + ' matters.]',
      '',
      'Checklist: one paragraph only (no line breaks)? Every sentence about the same topic? Linking words used (first, also, however, therefore, finally)?'
    ].join('\n');
  }

  /* Default: essay */
  return [
    'ESSAY — ' + title,
    '',
    'INTRODUCTION',
    title + ' is a topic that matters to many people today. [Hook: start with a striking fact, a question, or a short example.] In this essay I will discuss what ' + t + ' means, why it is important, and what we should do about it.',
    '',
    'BODY PARAGRAPH 1 — What it is / background',
    '[Define ' + t + '. Give background: when, where, and how it began or happens. Add one example.]',
    '',
    'BODY PARAGRAPH 2 — Importance / benefits',
    '[Explain the good sides or why ' + t + ' is important. Support each point with a reason or example. Use linking words: firstly, moreover, for example.]',
    '',
    'BODY PARAGRAPH 3 — Problems / the other side',
    '[Discuss challenges, disadvantages, or a different point of view. Use: however, on the other hand, nevertheless.]',
    '',
    'BODY PARAGRAPH 4 — Solutions / what should be done',
    '[Suggest practical steps — by individuals, society, or the government. Use: therefore, as a result, in order to.]',
    '',
    'CONCLUSION',
    'In conclusion, ' + t + ' [restate your main idea in new words]. [End with a hope, a call to action, or a final thought.]',
    '',
    'Checklist: introduction states your position? One idea per paragraph? Examples given? Conclusion does not copy the introduction word for word?'
  ].join('\n');
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { summarizeText: summarizeText, assistantReply: assistantReply, writingTemplate: writingTemplate };
}

/* ---------------- DOM layer (browser only) ---------------- */
if (typeof document !== 'undefined') {
  var $ = function (id) { return document.getElementById(id); };

  function copyText(text, btn) {
    function done() {
      if (!btn) return;
      var old = btn.textContent;
      btn.textContent = 'Copied ✓';
      setTimeout(function () { btn.textContent = old; }, 1600);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(); });
    } else fallback();
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { /* user can copy manually */ }
      document.body.removeChild(ta);
    }
  }

  function linkify(el, text) {
    /* Escape first, then link known internal paths and https URLs. */
    var esc = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    esc = esc.replace(/(https:\/\/[^\s]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
    esc = esc.replace(/\b(index|quran|hadith|video|tools|ai|explore)\.html(#[a-z-]+)?/g,
      function (m) { return '<a href="' + m + '">' + m + '</a>'; });
    esc = esc.replace(/([\w.+-]+@[\w-]+\.[\w.]+)/g, '<a href="mailto:$1">$1</a>');
    el.innerHTML = esc;
  }

  document.addEventListener('DOMContentLoaded', function () {

    /* ---- 1. Site Assistant chatbot ---- */
    var chatLog = $('chat-log'), chatForm = $('chat-form'), chatInput = $('chat-input');
    function addBubble(text, who) {
      if (!chatLog) return;
      var row = document.createElement('div');
      row.className = 'chat-row ' + who;
      var bubble = document.createElement('div');
      bubble.className = 'chat-bubble';
      if (who === 'bot') linkify(bubble, text); else bubble.textContent = text;
      row.appendChild(bubble);
      chatLog.appendChild(row);
      chatLog.scrollTop = chatLog.scrollHeight;
    }
    function ask(q) {
      q = String(q || '').trim();
      if (!q) return;
      addBubble(q, 'user');
      setTimeout(function () { addBubble(assistantReply(q), 'bot'); }, 250);
    }
    if (chatForm) {
      addBubble('Assalamu alaikum! I am the Site Assistant. Ask me about prayer times, SSC/HSC exams, halaqa, videos, the CV, tools or contact — or tap a question below.', 'bot');
      chatForm.addEventListener('submit', function (e) {
        e.preventDefault();
        ask(chatInput.value);
        chatInput.value = '';
        chatInput.focus();
      });
      document.querySelectorAll('.quick-chip').forEach(function (chip) {
        chip.addEventListener('click', function () { ask(chip.getAttribute('data-q') || chip.textContent); });
      });
    }

    /* ---- 2. AI Writing template generator ---- */
    var writeBtn = $('write-generate'), writeOut = $('write-output'), writeCopy = $('write-copy');
    if (writeBtn) {
      writeBtn.addEventListener('click', function () {
        var topic = $('write-topic').value.trim();
        if (!topic) { writeOut.textContent = 'Please enter a topic first — for example: "Importance of Tree Plantation".'; return; }
        writeOut.textContent = writingTemplate(topic, $('write-type').value);
      });
      writeCopy.addEventListener('click', function () { copyText(writeOut.textContent, writeCopy); });
    }

    /* ---- 3. AI Translation (MyMemory free API) ---- */
    var trBtn = $('tr-translate'), trOut = $('tr-output'), trCopy = $('tr-copy');
    function googleTranslateUrl() {
      var from = $('tr-from').value, to = $('tr-to').value, text = $('tr-input').value;
      return 'https://translate.google.com/?sl=' + encodeURIComponent(from) +
             '&tl=' + encodeURIComponent(to) + '&text=' + encodeURIComponent(text) + '&op=translate';
    }
    if (trBtn) {
      function syncGoogle() { $('tr-google').href = googleTranslateUrl(); }
      ['tr-from', 'tr-to', 'tr-input'].forEach(function (id) {
        $(id).addEventListener('change', syncGoogle);
        $(id).addEventListener('input', syncGoogle);
      });
      var quick = $('tr-quick');
      if (quick) quick.addEventListener('click', function () {
        var from = $('tr-from'), to = $('tr-to');
        if (from.value === 'bn' && to.value === 'en') { from.value = 'en'; to.value = 'bn'; }
        else { from.value = 'bn'; to.value = 'en'; }
        var input = $('tr-input');
        if (trOut.textContent && trOut.getAttribute('data-result') === '1') {
          input.value = trOut.textContent;
          trOut.textContent = '';
          trOut.removeAttribute('data-result');
        }
        syncGoogle();
      });
      $('tr-swap').addEventListener('click', function () {
        var from = $('tr-from'), to = $('tr-to'), tmp = from.value;
        from.value = to.value;
        to.value = tmp === 'auto' ? (from.value === 'bn' ? 'en' : 'bn') : tmp;
        syncGoogle();
        var input = $('tr-input');
        if (trOut.textContent && trOut.getAttribute('data-result') === '1') {
          input.value = trOut.textContent;
          trOut.textContent = '';
          trOut.removeAttribute('data-result');
        }
      });
      trCopy.addEventListener('click', function () { copyText(trOut.textContent, trCopy); });
      trBtn.addEventListener('click', function () {
        var text = $('tr-input').value.trim();
        var from = $('tr-from').value, to = $('tr-to').value;
        var gLink = $('tr-google');
        gLink.href = googleTranslateUrl();
        if (!text) { trOut.textContent = 'Please type or paste some text to translate first.'; return; }
        if (from === to) { trOut.textContent = 'Source and target languages are the same — please choose two different languages.'; return; }
        trBtn.disabled = true;
        trOut.removeAttribute('data-result');
        trOut.textContent = 'Translating…';
        var pair = (from === 'auto' ? 'autodetect' : from) + '|' + to;
        var url = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(text) +
                  '&langpair=' + encodeURIComponent(pair);
        fetch(url).then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.json();
        }).then(function (data) {
          var translated = data && data.responseData && data.responseData.translatedText;
          if (!translated || /INVALID|QUERY LENGTH|NO QUERY/i.test(translated)) throw new Error('empty result');
          trOut.textContent = translated;
          trOut.setAttribute('data-result', '1');
        }).catch(function () {
          trOut.innerHTML = '';
          var msg = document.createElement('span');
          msg.textContent = 'Sorry — the free translation service could not translate that just now (it has a daily limit and a 500-character limit per request). Please try again in a little while, shorten the text, or use ';
          var a = document.createElement('a');
          a.href = googleTranslateUrl(); a.target = '_blank'; a.rel = 'noopener';
          a.textContent = 'Google Translate';
          trOut.appendChild(msg); trOut.appendChild(a);
          trOut.appendChild(document.createTextNode(' instead.'));
        }).then(function () { trBtn.disabled = false; });
      });
    }

    /* ---- 4. AI Summarizer (client-side extractive) ---- */
    var sumBtn = $('sum-generate'), sumOut = $('sum-output'), sumStats = $('sum-stats'), sumCopy = $('sum-copy');
    if (sumBtn) {
      sumBtn.addEventListener('click', function () {
        var text = $('sum-input').value.trim();
        if (!text) { sumOut.textContent = 'Please paste a text first — a few paragraphs work best.'; sumStats.textContent = ''; return; }
        var summary = summarizeText(text, $('sum-count').value);
        sumOut.textContent = summary;
        var origWords = wordsOf(text).length, sumWords = wordsOf(summary).length;
        var pct = origWords ? Math.max(1, Math.round((1 - sumWords / origWords) * 100)) : 0;
        sumStats.textContent = 'Original: ' + origWords + ' words · Summary: ' + sumWords +
          ' words · ' + pct + '% shorter · ' + splitSentences(summary).length + ' sentence(s) kept from ' +
          splitSentences(text).length + '.';
      });
      sumCopy.addEventListener('click', function () { copyText(sumOut.textContent, sumCopy); });
    }

    /* ---- 5. AI Image Generation (Pollinations free service) ---- */
    var imgBtn = $('img-generate'), imgEl = $('img-result'), imgStatus = $('img-status'),
        imgDownload = $('img-download'), imgPrompt = $('img-prompt');
    var PRESETS = {
      geometric: 'Islamic geometric pattern, emerald green and gold, intricate eight-pointed stars, seamless tile design, no people, no text',
      nature: 'peaceful green forest with a clear stream and soft morning light, lush trees, serene nature, no people',
      mosque: 'beautiful mosque architecture at golden hour, elegant dome and minaret, emerald and gold details, clear sky, no people',
      calligraphy: 'Islamic calligraphy art, flowing golden Arabic-style letterforms on deep emerald background, ornate border, decorative artwork'
    };
    if (imgBtn) {
      document.querySelectorAll('.preset-chip').forEach(function (chip) {
        chip.addEventListener('click', function () {
          imgPrompt.value = PRESETS[chip.getAttribute('data-preset')] || chip.textContent;
          imgPrompt.focus();
        });
      });
      imgBtn.addEventListener('click', function () {
        var prompt = imgPrompt.value.trim();
        if (!prompt) { imgStatus.textContent = 'Please describe the image first, or tap one of the suggested prompts above.'; return; }
        var seed = Math.floor(Math.random() * 1000000);
        var url = 'https://image.pollinations.ai/prompt/' + encodeURIComponent(prompt) +
                  '?width=1024&height=1024&nologo=true&seed=' + seed;
        imgBtn.disabled = true;
        imgStatus.textContent = 'Generating your image… the free service can take 10–60 seconds. Please wait.';
        imgEl.classList.add('loading');
        imgDownload.classList.add('hide');
        imgEl.onload = function () {
          imgEl.classList.remove('loading');
          imgBtn.disabled = false;
          imgStatus.textContent = 'Done. Download it below — or generate again for a different version.';
          imgDownload.href = url;
          imgDownload.classList.remove('hide');
        };
        imgEl.onerror = function () {
          imgEl.classList.remove('loading');
          imgBtn.disabled = false;
          imgStatus.textContent = 'Sorry — the free image service did not respond. Please wait a moment and try again, or shorten the prompt.';
        };
        imgEl.alt = 'AI-generated image: ' + prompt;
        imgEl.src = url;
      });
    }
  });
}
