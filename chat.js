/* Amin Sharif Shuvo — community group chat + 1-to-1 stranger chat.
   Transport: Firebase Realtime Database (compat SDK from gstatic CDN).
   Paths: chat/messages, presence/$uid, typing/$uid,
          stranger/queue/$uid, stranger/rooms/$room/messages.
   HONEST NOTE: public chat stored in Firebase — NOT private/encrypted. Text only. */
(function () {
  'use strict';

  var FIREBASE_CONFIG = {
    apiKey: 'AIzaSyCYj7sDPSD9xkBNKtWgO4Tsqk2bpAgrpvo',
    authDomain: 'aminsharifshuvo-chat.firebaseapp.com',
    databaseURL: 'https://aminsharifshuvo-chat-default-rtdb.asia-southeast1.firebasedatabase.app',
    projectId: 'aminsharifshuvo-chat',
    storageBucket: 'aminsharifshuvo-chat.firebasestorage.app',
    messagingSenderId: '633941548754',
    appId: '1:633941548754:web:2e7f305213ec3d68b4570b'
  };
  var SDK = [
    ['https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js',
     'https://www.gstatic.com/firebasejs/10.14.1/firebase-database-compat.js'],
    ['https://www.gstatic.com/firebasejs/10.12.5/firebase-app-compat.js',
     'https://www.gstatic.com/firebasejs/10.12.5/firebase-database-compat.js']
  ];
  var MAX_LEN = 500, MIN_GAP_MS = 900, BURST_MAX = 6, BURST_MS = 10000;
  var WEEK_MS = 7 * 24 * 60 * 60 * 1000;

  function $(id) { return document.getElementById(id); }
  function rand(n) {
    var s = '', c = 'abcdefghijklmnopqrstuvwxyz0123456789';
    for (var i = 0; i < n; i++) s += c[Math.floor(Math.random() * c.length)];
    return s;
  }
  var myId = 'u' + rand(12);
  var db = null, connected = false, everConnected = false;
  var reconnectTimer = null, statusConnected = false, presenceArmed = false, rawConnected = false;

  var BAD = ['fuck', 'fucking', 'fucker', 'shit', 'bitch', 'bastard', 'asshole', 'dick', 'pussy',
    'cunt', 'whore', 'slut', 'nigger', 'nigga', 'faggot', 'motherfucker', 'porn', 'sex chat',
    'bal', 'baal', 'choda', 'chod', 'magi', 'khanki', 'shala', 'shali', 'haramjada', 'haramjadi',
    'kutta', 'kuttta', 'suor', 'shuyorer', 'bokachoda', 'madarchod', 'bainchod', 'chudir',
    'nunu', 'dud', 'gaand', 'gand', 'lund', 'chut', 'randi', 'bessha', 'faltu magi'];
  var BAD_RE = new RegExp('\\b(' + BAD.map(function (w) {
    return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }).join('|') + ')\\b', 'gi');
  function clean(text) {
    return String(text || '').replace(BAD_RE, '***').slice(0, MAX_LEN);
  }
  function cleanNick(n) {
    n = clean(String(n || '').replace(/[<>"'&]/g, '').trim()).slice(0, 24);
    return n || ('Guest-' + myId.slice(1, 6));
  }
  function clean(text) { return String(text || '').replace(BAD_RE, '***').slice(0, MAX_LEN); }
  function cleanNick(n) {
    n = clean(String(n || '').replace(/[<>"'&]/g, '').trim()).slice(0, 24);
    return n || ('Guest-' + myId.slice(1, 6));
  }

  /* ---------- Nickname ---------- */
  var nickInput = $('chat-nick');
  var nick = cleanNick(localStorage.getItem('ass-chat-nick') || '');
  nickInput.value = localStorage.getItem('ass-chat-nick') || '';
  nickInput.placeholder = nick;
  nickInput.addEventListener('change', function () {
    nick = cleanNick(nickInput.value);
    try { localStorage.setItem('ass-chat-nick', nickInput.value.trim()); } catch (e) {}
    writePresence();
    system(groupLog, 'You are now chatting as ' + nick + '.');
  });

  /* ---------- Tabs ---------- */
  var tabs = document.querySelectorAll('.tab-btn[data-panel]');
  function showPanel(id) {
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-panel') === id;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      $(t.getAttribute('data-panel')).hidden = !on;
    });
  }
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      showPanel(t.getAttribute('data-panel'));
      history.replaceState(null, '', t.getAttribute('data-panel') === 'panel-stranger' ? '#stranger' : '#group');
    });
  });
  if (location.hash === '#stranger') showPanel('panel-stranger');

  /* ---------- Rendering (textContent only) ---------- */
  var groupLog = $('group-log'), strangerLog = $('stranger-log');
  function timeStr(ts) {
    var d = new Date(ts || Date.now());
    return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }
  function addMsg(log, who, text, ts, mine) {
    var row = document.createElement('div');
    row.className = 'chat-line' + (mine ? ' mine' : '');
    var head = document.createElement('div'); head.className = 'chat-line-head';
    var name = document.createElement('b'); name.textContent = cleanNick(who);
    var time = document.createElement('time'); time.textContent = timeStr(ts);
    head.appendChild(name); head.appendChild(time);
    var body = document.createElement('div');
    body.className = 'chat-line-body'; body.textContent = clean(text);
    row.appendChild(head); row.appendChild(body);
    log.appendChild(row);
    while (log.children.length > 200) log.removeChild(log.firstChild);
    log.scrollTop = log.scrollHeight;
  }
  function system(log, text) {
    var row = document.createElement('div');
    row.className = 'chat-system'; row.textContent = text;
    log.appendChild(row); log.scrollTop = log.scrollHeight;
  }

  /* ---------- Rate limit + block ---------- */
  var sendTimes = [];
  function rateOk(log) {
    var now = Date.now();
    sendTimes = sendTimes.filter(function (t) { return now - t < BURST_MS; });
    if (sendTimes.length && now - sendTimes[sendTimes.length - 1] < MIN_GAP_MS) {
      system(log, 'Please wait a moment before sending again.'); return false;
    }
    if (sendTimes.length >= BURST_MAX) {
      system(log, 'You are sending too fast. Please slow down.'); return false;
    }
    sendTimes.push(now); return true;
  }
  var blocked = [];
  try { blocked = JSON.parse(localStorage.getItem('ass-chat-blocked') || '[]'); } catch (e) {}
  function block(id) {
    if (id && blocked.indexOf(id) < 0) blocked.push(id);
    try { localStorage.setItem('ass-chat-blocked', JSON.stringify(blocked.slice(-100))); } catch (e) {}
  }

  /* ---------- Status ---------- */
  var statusEl = $('chat-status');
  function setStatus(text, on) {
    statusEl.innerHTML = '';
    var dot = document.createElement('span');
    dot.className = 'status-dot ' + (on ? 'on' : 'off');
    dot.setAttribute('aria-hidden', 'true');
    statusEl.appendChild(dot);
    statusEl.appendChild(document.createTextNode(' ' + text));
  }

  /* ---------- Firebase load + init ---------- */
  function loadSdk(i) {
    if (window.firebase && window.firebase.database) return initFirebase();
    if (i >= SDK.length) {
      setStatus('Chat could not load. Check your internet and refresh.', false);
      system(groupLog, 'Chat is unavailable right now (library failed to load). Please refresh the page.');
      return;
    }
    var a = document.createElement('script'); a.src = SDK[i][0];
    a.onload = function () {
      var b = document.createElement('script'); b.src = SDK[i][1];
      b.onload = initFirebase;
      b.onerror = function () { loadSdk(i + 1); };
      document.head.appendChild(b);
    };
    a.onerror = function () { loadSdk(i + 1); };
    document.head.appendChild(a);
  }

  function initFirebase() {
    try {
      if (!window.firebase.apps.length) window.firebase.initializeApp(FIREBASE_CONFIG);
      db = window.firebase.database();
    } catch (e) {
      setStatus('Chat could not start. Please refresh.', false); return;
    }
    setStatus('Connecting…', false);
    db.ref('.info/connected').on('value', function (snap) {
      if (snap.val() === true) {
        // Cancel any pending "reconnecting" notice: brief flaps stay invisible.
        if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null; }
        var wasRawConnected = rawConnected;
        rawConnected = true;
        connected = true;
        var first = !everConnected; everConnected = true;
        if (!statusConnected) {
          setStatus('Connected — be kind, share nothing personal.', true);
          statusConnected = true;
        }
        // Re-arm presence only on a real (re)connect, not on every flap.
        if (first || !wasRawConnected) { presenceArmed = false; writePresence(); }
        if (first) system(groupLog, 'Assalamu alaikum! You joined the community group chat as ' + nick + '.');
        if (stranger.state === 'waiting') writeQueue('waiting');
      } else if (everConnected) {
        rawConnected = false;
        if (reconnectTimer) return;
        // Debounce: Firebase often reports false for a second or two while
        // the socket recovers. Keep UI + sends untouched during the grace
        // period; only show Reconnecting if still down after 8 seconds.
        reconnectTimer = setTimeout(function () {
          reconnectTimer = null;
          connected = false;
          statusConnected = false;
          presenceArmed = false;
          setStatus('Connection lost — reconnecting…', false);
        }, 8000);
      }
    });
    listenGroup(); listenPresence(); listenTyping(); listenQueue();
  }

  /* ---------- Presence / online count ---------- */
  function writePresence() {
    if (!db) return;
    var ref = db.ref('presence/' + myId);
    if (!presenceArmed) {
      // Register onDisconnect once per connection; re-registering it on
      // every heartbeat can churn the socket and look like a disconnect.
      presenceArmed = true;
      ref.onDisconnect().remove();
      ref.set({ name: nick, ts: Date.now() });
    } else {
      // Heartbeat: lightweight in-place update only.
      ref.update({ name: nick, ts: Date.now() });
    }
  }
  function listenPresence() {
    db.ref('presence').on('value', function (snap) {
      var n = snap.numChildren();
      $('group-online').textContent = 'Online: ' + Math.max(n, connected ? 1 : 0);
      // partner disconnect detection
      if (stranger.state === 'chatting' && stranger.partner && !snap.child(stranger.partner).exists()) {
        // small grace: presence may flicker on reconnect
        setTimeout(function () {
          if (stranger.state !== 'chatting' || !stranger.partner) return;
          db.ref('presence/' + stranger.partner).once('value', function (s) {
            if (!s.exists() && Date.now() - stranger.lastSeen > 20000) {
              partnerLeft('Your partner seems to have disconnected.');
            }
          });
        }, 8000);
      }
    });
    setInterval(writePresence, 60000);
  }

  /* ---------- Group chat ---------- */
  var groupSeen = {}, cleanedOld = false;
  function listenGroup() {
    db.ref('chat/messages').limitToLast(50).on('child_added', function (snap) {
      if (groupSeen[snap.key]) return; groupSeen[snap.key] = 1;
      var m = snap.val() || {};
      if (m.ts && Date.now() - m.ts > WEEK_MS) {
        // occasional client-side cleanup of >7-day messages
        if (!cleanedOld) { cleanedOld = true; snap.ref.remove().catch(function () {}); }
        return;
      }
      if (blocked.indexOf(m.uid) >= 0) return;
      addMsg(groupLog, m.name, m.text, m.ts, m.uid === myId);
    });
  }
  $('group-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var input = $('group-input'), text = clean(input.value.trim());
    if (!text) return;
    if (!connected) { system(groupLog, 'Not connected yet — please wait a moment.'); return; }
    if (!rateOk(groupLog)) return;
    db.ref('chat/messages').push({ name: nick, text: text, ts: Date.now(), uid: myId })
      .catch(function () { system(groupLog, 'Message could not be sent. Please try again.'); });
    setTyping('group', false);
    input.value = '';
  });
  $('group-report').addEventListener('click', function () {
    var lines = Array.prototype.slice.call(groupLog.querySelectorAll('.chat-line')).slice(-10)
      .map(function (el) { return el.textContent; });
    try {
      var reports = JSON.parse(localStorage.getItem('ass-chat-reports') || '[]');
      reports.push({ at: new Date().toISOString(), where: 'group', lines: lines });
      localStorage.setItem('ass-chat-reports', JSON.stringify(reports.slice(-20)));
    } catch (e) {}
    system(groupLog, 'Report saved on this device. If someone is abusive, please leave the chat and do not share anything personal. Jazakumullah khairan.');
  });

  /* ---------- Typing (typing/$uid) ---------- */
  function setTyping(scope, on) {
    if (!db) return;
    var ref = db.ref('typing/' + myId);
    ref.onDisconnect().remove();
    if (on) ref.set({ name: nick, scope: scope, typing: true, ts: Date.now() });
    else ref.remove();
  }
  var typingTimers = {};
  function showTyping(el, name, on) {
    el.textContent = on ? (cleanNick(name) + ' is typing…') : '';
    clearTimeout(typingTimers[el.id]);
    if (on) typingTimers[el.id] = setTimeout(function () { el.textContent = ''; }, 3500);
  }
  function listenTyping() {
    db.ref('typing').on('value', function (snap) {
      var groupName = '', strangerName = '';
      snap.forEach(function (child) {
        if (child.key === myId) return;
        var v = child.val() || {};
        if (!v.typing || Date.now() - (v.ts || 0) > 6000) return;
        if (v.scope === 'group') groupName = v.name;
        if (stranger.room && v.scope === 'room:' + stranger.room) {
          strangerName = v.name; stranger.lastSeen = Date.now();
        }
      });
      showTyping($('group-typing'), groupName, !!groupName);
      showTyping($('stranger-typing'), strangerName, !!strangerName);
    });
  }
  function wireTyping(input, scopeFn) {
    var last = 0, stopTimer = null;
    input.addEventListener('input', function () {
      var scope = scopeFn(); if (!scope) return;
      var now = Date.now();
      if (now - last > 2000) { last = now; setTyping(scope, true); }
      clearTimeout(stopTimer);
      stopTimer = setTimeout(function () { setTyping(scope, false); }, 2500);
    });
  }
  wireTyping($('group-input'), function () { return 'group'; });
  wireTyping($('stranger-input'), function () {
    return stranger.state === 'chatting' && stranger.room ? 'room:' + stranger.room : null;
  });

  /* ---------- Stranger chat ---------- */
  var stranger = { state: 'idle', room: null, partner: null, partnerNick: '', lastSeen: 0, ignoreUntil: {}, roomRef: null };
  var queueTimer = null, roomTimer = null;

  function setStrangerUI() {
    var st = stranger.state;
    $('stranger-state').textContent =
      st === 'waiting' ? 'Searching for a partner…' :
      st === 'connecting' ? 'Partner found — connecting…' :
      st === 'chatting' ? 'Chatting with ' + stranger.partnerNick :
      'Not connected';
    $('stranger-input').disabled = st !== 'chatting';
    $('stranger-send').disabled = st !== 'chatting';
    $('stranger-start').disabled = st !== 'idle';
    $('stranger-next').disabled = st === 'idle';
    $('stranger-end').disabled = st === 'idle';
    $('stranger-report').disabled = st !== 'chatting';
    if (st === 'chatting') $('stranger-input').focus();
  }
  function writeQueue(status, partner) {
    if (!db) return;
    var ref = db.ref('stranger/queue/' + myId);
    ref.onDisconnect().remove();
    ref.set({ name: nick, status: status, partner: partner || '', ts: Date.now() });
  }
  function removeQueue() { if (db) db.ref('stranger/queue/' + myId).remove(); }

  function startSearch() {
    if (!connected) { system(strangerLog, 'Not connected yet — please wait a moment, then press Start.'); return; }
    leaveRoom(false);
    stranger.state = 'waiting'; stranger.partner = null; stranger.room = null;
    setStrangerUI();
    system(strangerLog, 'Searching for a partner…');
    writeQueue('waiting');
    clearInterval(queueTimer);
    queueTimer = setInterval(function () {
      if (stranger.state === 'waiting') writeQueue('waiting');
    }, 20000);
  }

  function listenQueue() {
    db.ref('stranger/queue').on('value', function (snap) {
      var mine = snap.child(myId).val();
      // I was invited: my status holds a room id
      if (stranger.state === 'waiting' && mine && mine.status && mine.status !== 'waiting' && mine.partner) {
        if (blocked.indexOf(mine.partner) >= 0) { writeQueue('waiting'); return; }
        var partnerName = (snap.child(mine.partner).val() || {}).name || 'Stranger';
        joinRoom(mine.status, mine.partner, partnerName);
        return;
      }
      if (stranger.state !== 'waiting') return;
      // Smaller uid invites (avoids double pairing); claim partner via transaction.
      var candidate = null;
      snap.forEach(function (child) {
        if (candidate || child.key === myId) return;
        var v = child.val() || {};
        if (v.status !== 'waiting') return;
        if (blocked.indexOf(child.key) >= 0) return;
        if (stranger.ignoreUntil[child.key] && Date.now() < stranger.ignoreUntil[child.key]) return;
        if (Date.now() - (v.ts || 0) > 60000) return; // stale
        if (myId < child.key) candidate = { uid: child.key, name: v.name };
      });
      if (!candidate) return;
      stranger.state = 'connecting'; setStrangerUI();
      var room = 'r' + rand(16);
      db.ref('stranger/queue/' + candidate.uid).transaction(function (cur) {
        if (!cur || cur.status !== 'waiting') return; // abort: already taken
        return { name: cur.name || 'Stranger', status: room, partner: myId, ts: Date.now() };
      }, function (err, committed) {
        if (stranger.state !== 'connecting') return;
        if (err || !committed) {
          stranger.ignoreUntil[candidate.uid] = Date.now() + 15000;
          stranger.state = 'waiting'; setStrangerUI(); writeQueue('waiting');
          return;
        }
        writeQueue(room, candidate.uid);
        joinRoom(room, candidate.uid, candidate.name);
      });
    });
  }

  function joinRoom(room, partner, partnerNick) {
    if (stranger.state === 'chatting' && stranger.room === room) return;
    stranger.room = room; stranger.partner = partner;
    stranger.partnerNick = cleanNick(partnerNick);
    stranger.state = 'chatting'; stranger.lastSeen = Date.now();
    clearInterval(queueTimer);
    var seen = {};
    stranger.roomRef = db.ref('stranger/rooms/' + room + '/messages').limitToLast(100);
    stranger.roomRef.on('child_added', function (snap) {
      if (seen[snap.key]) return; seen[snap.key] = 1;
      var m = snap.val() || {};
      if (m.uid === myId || blocked.indexOf(m.uid) >= 0) return;
      stranger.lastSeen = Date.now();
      if (m.type === 'bye') { partnerLeft('Your partner left the chat.'); return; }
      if (m.type === 'hello') return;
      addMsg(strangerLog, m.name, m.text, m.ts, false);
    });
    db.ref('stranger/rooms/' + room + '/messages')
      .push({ name: nick, text: '', type: 'hello', ts: Date.now(), uid: myId });
    clearInterval(roomTimer);
    roomTimer = setInterval(function () {
      if (stranger.state === 'chatting' && Date.now() - stranger.lastSeen > 90000) {
        partnerLeft('Your partner seems to have disconnected.');
      }
    }, 20000);
    setStrangerUI();
    system(strangerLog, 'You are now chatting with ' + stranger.partnerNick + '. Say salam and be kind. Press Next for a new partner.');
  }

  function leaveRoom(notify) {
    if (stranger.room && db) {
      if (notify) {
        db.ref('stranger/rooms/' + stranger.room + '/messages')
          .push({ name: nick, text: '', type: 'bye', ts: Date.now(), uid: myId });
      }
      if (stranger.roomRef) stranger.roomRef.off();
      setTyping('room:' + stranger.room, false);
    }
    clearInterval(roomTimer); clearInterval(queueTimer);
    stranger.room = null; stranger.partner = null; stranger.roomRef = null;
    removeQueue();
    $('stranger-typing').textContent = '';
  }
  function partnerLeft(text) {
    if (stranger.state !== 'chatting') return;
    leaveRoom(false);
    stranger.state = 'idle'; setStrangerUI();
    system(strangerLog, text + ' Press Start to find a new partner.');
  }

  $('stranger-start').addEventListener('click', startSearch);
  $('stranger-next').addEventListener('click', function () {
    leaveRoom(true);
    system(strangerLog, 'Looking for a new partner…');
    startSearch();
  });
  $('stranger-end').addEventListener('click', function () {
    leaveRoom(true);
    stranger.state = 'idle'; setStrangerUI();
    system(strangerLog, 'Chat ended. Press Start whenever you want to chat again.');
  });
  $('stranger-report').addEventListener('click', function () {
    if (stranger.partner) block(stranger.partner);
    try {
      var reports = JSON.parse(localStorage.getItem('ass-chat-reports') || '[]');
      reports.push({ at: new Date().toISOString(), where: 'stranger', partner: stranger.partner });
      localStorage.setItem('ass-chat-reports', JSON.stringify(reports.slice(-20)));
    } catch (e) {}
    leaveRoom(true);
    stranger.state = 'idle'; setStrangerUI();
    system(strangerLog, 'Reported and blocked on this device. You have been disconnected. Stay safe and share nothing personal.');
  });
  $('stranger-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var input = $('stranger-input'), text = clean(input.value.trim());
    if (!text || stranger.state !== 'chatting' || !stranger.room) return;
    if (!rateOk(strangerLog)) return;
    var msg = { name: nick, text: text, ts: Date.now(), uid: myId };
    db.ref('stranger/rooms/' + stranger.room + '/messages').push(msg)
      .catch(function () { system(strangerLog, 'Message could not be sent. Please try again.'); });
    addMsg(strangerLog, nick, text, msg.ts, true);
    setTyping('room:' + stranger.room, false);
    input.value = '';
  });

  window.addEventListener('beforeunload', function () {
    // onDisconnect handles presence/queue/typing; best-effort bye
    if (stranger.room && db) {
      db.ref('stranger/rooms/' + stranger.room + '/messages')
        .push({ name: nick, text: '', type: 'bye', ts: Date.now(), uid: myId });
    }
  });
  window.addEventListener('offline', function () {
    setStatus('You are offline — chat will reconnect when internet returns.', false);
  });

  setStrangerUI();
  system(strangerLog, 'Press Start and we will match you randomly with one other visitor. Anonymous, text only.');
  setStatus('Connecting…', false);
  loadSdk(0);
})();
