/* Amin Sharif Shuvo — community group chat + 1-to-1 stranger chat.
   Dual free transport, no account, no paid backend:
   1) Nostr public relays (wss on port 443 — most reliable through firewalls),
      ephemeral kind 27401 events tagged aminsharifshuvo-chat-v1.
   2) Public MQTT brokers over secure WebSocket as fallback.
   Every message is published to BOTH transports with the same id and
   de-duplicated on receipt, so visitors connect whichever relay works.
   HONEST NOTE: public relays = messages are NOT private or encrypted. Text only. */
(function () {
  'use strict';

  var BASE = 'aminsharifshuvo-website/v1/';
  var BROKERS = [
    'wss://mqtt.eclipseprojects.io:443/mqtt',
    'wss://broker.connectmq.com:8084/mqtt',
    'wss://broker.emqx.io:8084/mqtt',
    'wss://broker.hivemq.com:8884/mqtt',
    'wss://test.mosquitto.org:8081/'
  ];
  var NOSTR_RELAYS = [
    'wss://nos.lol',
    'wss://relay.damus.io',
    'wss://relay.primal.net',
    'wss://relay.nostr.band'
  ];
  var NOSTR_CDN = [
    'https://unpkg.com/nostr-tools@2.7.2/lib/nostr.bundle.js',
    'https://cdn.jsdelivr.net/npm/nostr-tools@2.7.2/lib/nostr.bundle.js'
  ];
  var CDN = [
    'https://unpkg.com/mqtt@5.10.1/dist/mqtt.min.js',
    'https://cdn.jsdelivr.net/npm/mqtt@5.10.1/dist/mqtt.min.js'
  ];
  var MAX_LEN = 500;
  var MIN_GAP_MS = 900;          // rate limit: at most ~1 message per 0.9s
  var BURST_MAX = 6, BURST_MS = 10000;

  function $(id) { return document.getElementById(id); }
  function rand(n) {
    var s = '', c = 'abcdefghijklmnopqrstuvwxyz0123456789';
    for (var i = 0; i < n; i++) s += c[Math.floor(Math.random() * c.length)];
    return s;
  }
  var myId = 'u' + rand(12);

  /* ---------- Profanity filter (English + roman Bangla), mask with *** ---------- */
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

  /* ---------- Nickname (stored locally) ---------- */
  var nickInput = $('chat-nick');
  var nick = cleanNick(localStorage.getItem('ass-chat-nick') || '');
  nickInput.value = localStorage.getItem('ass-chat-nick') || '';
  nickInput.placeholder = nick;
  nickInput.addEventListener('change', function () {
    nick = cleanNick(nickInput.value);
    try { localStorage.setItem('ass-chat-nick', nickInput.value.trim()); } catch (e) {}
    announcePresence();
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

  /* ---------- Message rendering (textContent only — no HTML injection) ---------- */
  var groupLog = $('group-log'), strangerLog = $('stranger-log');
  function timeStr(ts) {
    var d = new Date(ts || Date.now());
    return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }
  function addMsg(log, who, text, ts, mine) {
    var row = document.createElement('div');
    row.className = 'chat-line' + (mine ? ' mine' : '');
    var head = document.createElement('div');
    head.className = 'chat-line-head';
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
    log.appendChild(row);
    log.scrollTop = log.scrollHeight;
  }

  /* ---------- Rate limit ---------- */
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

  /* ---------- Blocked users (local) ---------- */
  var blocked = [];
  try { blocked = JSON.parse(localStorage.getItem('ass-chat-blocked') || '[]'); } catch (e) {}
  function block(id) {
    if (blocked.indexOf(id) < 0) blocked.push(id);
    try { localStorage.setItem('ass-chat-blocked', JSON.stringify(blocked.slice(-100))); } catch (e) {}
  }

  /* ---------- MQTT connection with broker fallback ---------- */
  var client = null, mqttConnected = false, brokerIdx = 0, connectTimer = null;
  var nostrRelays = {}, nostrKey = null, nostrPub = null;
  function nostrCount() { return Object.keys(nostrRelays).filter(function (u) { return nostrRelays[u].open; }).length; }
  function isConnected() { return mqttConnected || nostrCount() > 0; }
  var generation = 0;        // ignores events from replaced clients
  var failures = 0;          // counted failures on current broker
  var lastFailureAt = 0;
  var everConnected = false; // for friendly first-join vs reconnect messages
  var connectedThisBroker = false;
  var switching = false;
  var statusEl = $('chat-status');
  function setStatus(text, on) {
    statusEl.innerHTML = '';
    var dot = document.createElement('span');
    dot.className = 'status-dot ' + (on ? 'on' : 'off');
    dot.setAttribute('aria-hidden', 'true');
    statusEl.appendChild(dot);
    statusEl.appendChild(document.createTextNode(' ' + text));
  }
  var seenIds = {};
  function pub(topic, obj) {
    obj._mid = myId + '-' + Date.now().toString(36) + rand(8);
    seenIds[obj._mid] = Date.now();
    if (client && mqttConnected) {
      try { client.publish(BASE + topic, JSON.stringify(obj), { qos: 0 }); } catch (e) {}
    }
    nostrPublish(topic, obj);
  }
  function isDup(msg) {
    if (!msg || !msg._mid) return false;
    if (seenIds[msg._mid]) return true;
    seenIds[msg._mid] = Date.now();
    var keys = Object.keys(seenIds);
    if (keys.length > 500) keys.slice(0, 250).forEach(function (k) { delete seenIds[k]; });
    return false;
  }

  /* ---------- Nostr transport (primary, port 443) ---------- */
  function refreshStatus() {
    var n = nostrCount();
    if (n > 0 || mqttConnected) {
      setStatus('Connected — be kind, share nothing personal.', true);
    }
  }
  function nostrPublish(topic, obj) {
    if (!window.NostrTools || !nostrKey || nostrCount() === 0) return;
    try {
      var ev = window.NostrTools.finalizeEvent({
        kind: 27401,
        created_at: Math.floor(Date.now() / 1000),
        tags: [['t', 'aminsharifshuvo-chat-v1'], ['channel', topic]],
        content: JSON.stringify({ topic: topic, msg: obj })
      }, nostrKey);
      var frame = JSON.stringify(['EVENT', ev]);
      Object.keys(nostrRelays).forEach(function (u) {
        var r = nostrRelays[u];
        if (r.open && r.ws.readyState === 1) { try { r.ws.send(frame); } catch (e) {} }
      });
    } catch (e) {}
  }
  function nostrConnect(url) {
    var r = nostrRelays[url] || (nostrRelays[url] = { open: false, ws: null, tries: 0 });
    var ws;
    try { ws = new WebSocket(url); } catch (e) { return; }
    r.ws = ws;
    ws.onopen = function () {
      r.open = true; r.tries = 0;
      var first = !everConnected;
      everConnected = true;
      try {
        ws.send(JSON.stringify(['REQ', 'ass-chat', {
          kinds: [27401], '#t': ['aminsharifshuvo-chat-v1'],
          since: Math.floor(Date.now() / 1000) - 120
        }]));
      } catch (e) {}
      refreshStatus();
      announcePresence();
      pub('group/ping', { from: myId });
      if (first) system(groupLog, 'Assalamu alaikum! You joined the community group chat as ' + nick + '.');
      if (typeof stranger !== 'undefined' && stranger.state === 'waiting') announceWaiting();
    };
    ws.onmessage = function (e) {
      var data;
      try { data = JSON.parse(e.data); } catch (err) { return; }
      if (!Array.isArray(data) || data[0] !== 'EVENT' || !data[2]) return;
      var payload;
      try { payload = JSON.parse(data[2].content); } catch (err) { return; }
      if (!payload || !payload.topic || !payload.msg) return;
      handleTopic(payload.topic, payload.msg);
    };
    ws.onclose = ws.onerror = function () {
      if (r.open) { r.open = false; }
      if (!isConnected()) setStatus('Connection lost — reconnecting…', false);
      r.tries++;
      setTimeout(function () { nostrConnect(url); }, Math.min(30000, 3000 * r.tries));
    };
  }
  function loadNostr(i) {
    if (window.NostrTools) return startNostr();
    if (i >= NOSTR_CDN.length) return; // MQTT fallback still runs
    var s = document.createElement('script');
    s.src = NOSTR_CDN[i];
    s.onload = function () { startNostr(); };
    s.onerror = function () { loadNostr(i + 1); };
    document.head.appendChild(s);
  }
  function startNostr() {
    try {
      nostrKey = window.NostrTools.generateSecretKey();
      nostrPub = window.NostrTools.getPublicKey(nostrKey);
    } catch (e) { return; }
    NOSTR_RELAYS.forEach(nostrConnect);
  }

  function loadMqtt(i) {
    if (window.mqtt) return connect();
    if (i >= CDN.length) {
      setStatus('Chat library could not load. Check your internet and refresh.', false);
      system(groupLog, 'Chat is unavailable right now (library failed to load). Please refresh the page.');
      return;
    }
    var s = document.createElement('script');
    s.src = CDN[i];
    s.onload = function () { connect(); };
    s.onerror = function () { loadMqtt(i + 1); };
    document.head.appendChild(s);
  }

  function subscribeAll(c) {
    var topics = [BASE + 'group/msg', BASE + 'group/presence', BASE + 'group/typing', BASE + 'group/ping',
      BASE + 'stranger/lobby', BASE + 'stranger/inbox/' + myId];
    if (typeof stranger !== 'undefined' && stranger.room) {
      topics.push(BASE + 'stranger/room/' + stranger.room + '/msg',
        BASE + 'stranger/room/' + stranger.room + '/typing',
        BASE + 'stranger/room/' + stranger.room + '/presence',
        BASE + 'stranger/room/' + stranger.room + '/bye');
    }
    try { c.subscribe(topics, { qos: 0 }); } catch (e) {}
  }

  function switchBroker(reason) {
    if (switching) return;
    switching = true;
    generation++; // stale client events are ignored from here on
    mqttConnected = false;
    clearTimeout(connectTimer);
    var old = client; client = null;
    if (old) { try { old.end(true); } catch (e) {} }
    brokerIdx = (brokerIdx + 1) % BROKERS.length;
    failures = 0; connectedThisBroker = false;
    if (!isConnected()) setStatus('Chat relay busy — switching relay (' + (brokerIdx + 1) + ' of ' + BROKERS.length + ')…', false);
    setTimeout(function () { switching = false; connect(); }, 900);
  }

  function noteFailure(gen, what) {
    if (gen !== generation || switching) return;
    mqttConnected = false;
    var now = Date.now();
    if (now - lastFailureAt > 1800) { failures++; lastFailureAt = now; }
    var limit = connectedThisBroker ? 4 : 2;
    if (failures >= limit) { switchBroker(what); return; }
    if (!isConnected()) setStatus('Connection lost — reconnecting… (try ' + failures + ' of ' + limit + ')', false);
  }

  function connect() {
    if (!window.mqtt || switching) return;
    var gen = ++generation;
    var url = BROKERS[brokerIdx];
    failures = 0; connectedThisBroker = false;
    if (!isConnected()) setStatus('Connecting to chat relay…', false);
    var c = window.mqtt.connect(url, {
      // Unique clientId per attempt: a reused ID on a public broker gets
      // kicked whenever another tab/session connects with the same ID.
      clientId: 'ass-web-' + myId + '-' + Date.now().toString(36) + rand(6),
      clean: true,              // clean session, no stale state
      keepalive: 25,            // ping every 25s so idle sockets stay alive
      reconnectPeriod: 3000,    // auto-reconnect every 3s on this broker
      connectTimeout: 10000,
      protocolVersion: 4,       // MQTT 3.1.1 — widest public-broker support
      resubscribe: true,
      queueQoSZero: false
    });
    client = c;

    clearTimeout(connectTimer);
    connectTimer = setTimeout(function () {
      if (gen === generation && !mqttConnected) switchBroker('timeout');
    }, 12000);

    c.on('connect', function () {
      if (gen !== generation) return;
      var first = !everConnected;
      mqttConnected = true; everConnected = true; connectedThisBroker = true;
      failures = 0;
      clearTimeout(connectTimer);
      refreshStatus();
      subscribeAll(c);
      announcePresence();
      pub('group/ping', { from: myId });
      if (first) {
        system(groupLog, 'Assalamu alaikum! You joined the community group chat as ' + nick + '.');
      } else {
        system(groupLog, 'Reconnected to the chat relay.');
      }
      if (typeof stranger !== 'undefined' && stranger.state === 'waiting') announceWaiting();
    });
    c.on('reconnect', function () {
      if (gen !== generation) return;
      setStatus('Reconnecting to chat relay…', false);
    });
    c.on('offline', function () { noteFailure(gen, 'offline'); });
    c.on('close', function () { if (!mqttConnected) noteFailure(gen, 'close'); else { mqttConnected = false; setStatus('Connection lost — reconnecting…', false); } });
    c.on('error', function () { noteFailure(gen, 'error'); });
    c.on('message', function (topic, payload) {
      if (gen === generation) onMessage(topic, payload);
    });
  }

  window.addEventListener('online', function () {
    if (!isConnected() && !switching) {
      setStatus('Back online — reconnecting…', false);
      if (client && client.reconnect) { try { client.reconnect(); } catch (e) {} }
      else connect();
    }
  });
  window.addEventListener('offline', function () {
    mqttConnected = false;
    setStatus('You are offline — chat will reconnect when internet returns.', false);
  });

  function onMessage(topic, payload) {
    var msg;
    try { msg = JSON.parse(payload.toString()); } catch (e) { return; }
    handleTopic(topic.slice(BASE.length), msg);
  }
  function handleTopic(t, msg) {
    if (!msg || typeof msg !== 'object') return;
    if (isDup(msg)) return;

    if (t === 'group/msg') {
      if (blocked.indexOf(msg.from) >= 0) return;
      addMsg(groupLog, msg.nick, msg.text, msg.ts, msg.from === myId);
    } else if (t === 'group/presence') {
      if (msg.from && msg.from !== myId) { presence[msg.from] = Date.now(); updateOnline(); }
    } else if (t === 'group/ping') {
      if (msg.from !== myId) announcePresence();
    } else if (t === 'group/typing') {
      if (msg.from !== myId) showTyping($('group-typing'), msg);
    } else if (t === 'stranger/lobby') {
      onLobby(msg);
    } else if (t === 'stranger/inbox/' + myId) {
      onInbox(msg);
    } else if (stranger.room && t === 'stranger/room/' + stranger.room + '/msg') {
      if (msg.from === myId || blocked.indexOf(msg.from) >= 0) return;
      stranger.lastSeen = Date.now();
      addMsg(strangerLog, msg.nick, msg.text, msg.ts, false);
    } else if (stranger.room && t === 'stranger/room/' + stranger.room + '/typing') {
      if (msg.from !== myId) { stranger.lastSeen = Date.now(); showTyping($('stranger-typing'), msg); }
    } else if (stranger.room && t === 'stranger/room/' + stranger.room + '/presence') {
      if (msg.from !== myId) stranger.lastSeen = Date.now();
    } else if (stranger.room && t === 'stranger/room/' + stranger.room + '/bye') {
      if (msg.from !== myId) partnerLeft('Your partner left the chat.');
    }
  }

  /* ---------- Typing indicator ---------- */
  var typingTimers = {};
  function showTyping(el, msg) {
    el.textContent = msg.typing ? (cleanNick(msg.nick) + ' is typing…') : '';
    clearTimeout(typingTimers[el.id]);
    if (msg.typing) typingTimers[el.id] = setTimeout(function () { el.textContent = ''; }, 3500);
  }
  function wireTyping(input, topicFn) {
    var last = 0, stopTimer = null;
    input.addEventListener('input', function () {
      var topic = topicFn(); if (!topic) return;
      var now = Date.now();
      if (now - last > 2000) { last = now; pub(topic, { from: myId, nick: nick, typing: true }); }
      clearTimeout(stopTimer);
      stopTimer = setTimeout(function () { pub(topic, { from: myId, nick: nick, typing: false }); }, 2500);
    });
  }

  /* ---------- Group chat ---------- */
  var presence = {};
  function announcePresence() { pub('group/presence', { from: myId, nick: nick, ts: Date.now() }); }
  function updateOnline() {
    var now = Date.now(), n = 1;
    Object.keys(presence).forEach(function (id) {
      if (now - presence[id] < 45000) n++; else delete presence[id];
    });
    $('group-online').textContent = 'Online: about ' + n;
  }
  setInterval(function () { announcePresence(); updateOnline(); }, 15000);

  $('group-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var input = $('group-input'), text = clean(input.value.trim());
    if (!text) return;
    if (!isConnected()) { system(groupLog, 'Not connected yet — please wait a moment.'); return; }
    if (!rateOk(groupLog)) return;
    pub('group/msg', { from: myId, nick: nick, text: text, ts: Date.now() });
    pub('group/typing', { from: myId, nick: nick, typing: false });
    input.value = '';
  });
  wireTyping($('group-input'), function () { return 'group/typing'; });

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

  /* ---------- Stranger chat 1-to-1 ---------- */
  var stranger = { state: 'idle', room: null, partner: null, partnerNick: '', lastSeen: 0, ignoreUntil: {} };
  var lobbyTimer = null, inviteTimer = null, roomTimer = null;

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
  function announceWaiting() {
    pub('stranger/lobby', { from: myId, nick: nick, state: 'waiting', ts: Date.now() });
  }
  function startSearch() {
    if (!isConnected()) { system(strangerLog, 'Not connected yet — please wait a moment, then press Start.'); return; }
    leaveRoom(false);
    stranger.state = 'waiting'; stranger.partner = null; stranger.room = null;
    setStrangerUI();
    system(strangerLog, 'Searching for a partner…');
    announceWaiting();
    clearInterval(lobbyTimer);
    lobbyTimer = setInterval(function () { if (stranger.state === 'waiting') announceWaiting(); }, 4000);
  }
  function leaveRoom(notify) {
    if (stranger.room) {
      if (notify) pub('stranger/room/' + stranger.room + '/bye', { from: myId });
      if (client) client.unsubscribe([
        BASE + 'stranger/room/' + stranger.room + '/msg',
        BASE + 'stranger/room/' + stranger.room + '/typing',
        BASE + 'stranger/room/' + stranger.room + '/presence',
        BASE + 'stranger/room/' + stranger.room + '/bye']);
    }
    clearInterval(roomTimer); clearTimeout(inviteTimer);
    stranger.room = null; stranger.partner = null;
    $('stranger-typing').textContent = '';
  }
  function joinRoom(room, partner, partnerNick) {
    stranger.room = room; stranger.partner = partner;
    stranger.partnerNick = cleanNick(partnerNick);
    stranger.state = 'chatting'; stranger.lastSeen = Date.now();
    clearInterval(lobbyTimer); clearTimeout(inviteTimer);
    if (client && mqttConnected) client.subscribe([
      BASE + 'stranger/room/' + room + '/msg',
      BASE + 'stranger/room/' + room + '/typing',
      BASE + 'stranger/room/' + room + '/presence',
      BASE + 'stranger/room/' + room + '/bye']);
    pub('stranger/room/' + room + '/presence', { from: myId, nick: nick });
    clearInterval(roomTimer);
    roomTimer = setInterval(function () {
      if (stranger.state !== 'chatting') return;
      pub('stranger/room/' + stranger.room + '/presence', { from: myId, nick: nick });
      if (Date.now() - stranger.lastSeen > 45000) partnerLeft('Your partner seems to have disconnected.');
    }, 15000);
    setStrangerUI();
    system(strangerLog, 'You are now chatting with ' + stranger.partnerNick + '. Say salam and be kind. Press Next for a new partner.');
  }
  function partnerLeft(text) {
    if (stranger.state !== 'chatting') return;
    leaveRoom(false);
    stranger.state = 'idle';
    setStrangerUI();
    system(strangerLog, text + ' Press Start to find a new partner.');
  }

  /* Matchmaking: the smaller client ID invites, the larger accepts — avoids double pairing. */
  function onLobby(msg) {
    if (stranger.state !== 'waiting' || !msg.from || msg.from === myId) return;
    if (msg.state !== 'waiting' || blocked.indexOf(msg.from) >= 0) return;
    if (stranger.ignoreUntil[msg.from] && Date.now() < stranger.ignoreUntil[msg.from]) return;
    if (myId > msg.from) return; // partner will invite us
    var room = rand(16);
    stranger.state = 'connecting';
    stranger.pendingRoom = room; stranger.pendingPartner = msg.from;
    setStrangerUI();
    pub('stranger/inbox/' + msg.from, { type: 'invite', from: myId, nick: nick, room: room });
    clearTimeout(inviteTimer);
    inviteTimer = setTimeout(function () {
      if (stranger.state === 'connecting') {
        stranger.ignoreUntil[stranger.pendingPartner] = Date.now() + 30000;
        stranger.state = 'waiting'; setStrangerUI(); announceWaiting();
      }
    }, 10000);
  }
  function onInbox(msg) {
    if (msg.type === 'invite') {
      if (stranger.state !== 'waiting' || blocked.indexOf(msg.from) >= 0) {
        pub('stranger/inbox/' + msg.from, { type: 'decline', from: myId });
        return;
      }
      pub('stranger/inbox/' + msg.from, { type: 'accept', from: myId, nick: nick, room: msg.room });
      joinRoom(msg.room, msg.from, msg.nick);
    } else if (msg.type === 'accept') {
      if (stranger.state === 'connecting' && msg.room === stranger.pendingRoom) {
        joinRoom(msg.room, msg.from, msg.nick);
      }
    } else if (msg.type === 'decline') {
      if (stranger.state === 'connecting' && msg.from === stranger.pendingPartner) {
        clearTimeout(inviteTimer);
        stranger.ignoreUntil[msg.from] = Date.now() + 30000;
        stranger.state = 'waiting'; setStrangerUI(); announceWaiting();
      }
    }
  }

  $('stranger-start').addEventListener('click', startSearch);
  $('stranger-next').addEventListener('click', function () {
    leaveRoom(true);
    system(strangerLog, 'Looking for a new partner…');
    startSearch();
  });
  $('stranger-end').addEventListener('click', function () {
    leaveRoom(true);
    clearInterval(lobbyTimer);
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
    clearInterval(lobbyTimer);
    stranger.state = 'idle'; setStrangerUI();
    system(strangerLog, 'Reported and blocked on this device. You have been disconnected. Stay safe and share nothing personal.');
  });
  $('stranger-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var input = $('stranger-input'), text = clean(input.value.trim());
    if (!text || stranger.state !== 'chatting') return;
    if (!rateOk(strangerLog)) return;
    var msg = { from: myId, nick: nick, text: text, ts: Date.now() };
    pub('stranger/room/' + stranger.room + '/msg', msg);
    addMsg(strangerLog, nick, text, msg.ts, true);
    pub('stranger/room/' + stranger.room + '/typing', { from: myId, nick: nick, typing: false });
    input.value = '';
  });
  wireTyping($('stranger-input'), function () {
    return stranger.state === 'chatting' ? 'stranger/room/' + stranger.room + '/typing' : null;
  });

  window.addEventListener('beforeunload', function () {
    if (stranger.room) pub('stranger/room/' + stranger.room + '/bye', { from: myId });
  });

  setStrangerUI();
  system(strangerLog, 'Press Start and we will match you randomly with one other visitor. Anonymous, text only.');
  loadNostr(0);
  loadMqtt(0);
})();
