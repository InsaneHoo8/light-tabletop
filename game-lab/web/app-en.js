

(function () {
  'use strict';

  var E = window.Engine;
  var D = window.GameData;

  var state = null;      
  var human = 0;         
  var step = null;       
  var lastMessage = '';
  var botTimer = null;
  var autoBots = true;
  var saidOver = false;
  var soundOn = false;
  var pendingLangResume = false;
  var onlineMode = false;
  var onlineLobbyOpen = false;
  var onlineGameStarted = false;
  var onlineActive = null;
  var spectator = false;
  var online = {
    code: null,
    token: null,
    you: null,
    hostIdx: null,
    role: null,
    es: null,
    payload: null,
    lastSeq: -1
  };
  var history = [];        
  var chainSnapshot = null;  
  var chainHistoryLen = 0;
  var picks = [];          
  var seedUsed = null;
  var charsUsed = null;
  var visualMode = false;   
  var visualTargetMode = null;  
  var visualHandOpen = null;    
  var visualPassiveSeat = null; 
  var settingsOpen = false;     
  var settingsDraft = null;     
  var hotkeysOpen = false;      
  var startLegendOpen = false;  
  var lastVisualHoverText = '';
  var lastVisualHoverAt = 0;
  var visualHoverTimer = null;
  try {
    visualMode = new URLSearchParams(location.search).get('view') === 'visual';
  } catch (e) { visualMode = /[?&]view=visual(?:&|$)/.test(location.search); }
  try {
    var langSwitchState = JSON.parse(sessionStorage.getItem('light-tabletop-lang-switch') || 'null');
    if (langSwitchState) {
      if (langSwitchState.visual) visualMode = true;
      pendingLangResume = !!langSwitchState.resume;
      sessionStorage.removeItem('light-tabletop-lang-switch');
    }
  } catch (e) {}
  var SAVE_KEY = 'light-tabletop-save';
  var audioCtx = null;

  function beep(freq, ms, volume) {
    if (!soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.frequency.value = freq;
      osc.type = 'sine';
      gain.gain.value = volume || 0.06;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      var now = audioCtx.currentTime;
      osc.start(now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + ms / 1000);
      osc.stop(now + ms / 1000);
    } catch (e) {  }
  }

  
  function cue(text) {
    if (!soundOn || !text) return;
    if (/takes \d/.test(text)) beep(180, 90);
    else if (/shield/i.test(text)) beep(520, 70);
    else if (/restores|heals/i.test(text)) beep(700, 90);
    else if (/eliminated|defeated|over/i.test(text)) beep(110, 260, 0.09);
    else if (/draws|uses|plays/i.test(text)) beep(380, 50, 0.04);
  }

  var el = {
    announce: document.getElementById('announce'),
    start: document.getElementById('start'),
    charList: document.getElementById('char-list'),
    charToggle: document.getElementById('char-toggle'),
    charInfo: document.getElementById('char-info'),
    startButton: document.getElementById('start-button'),
    onlineButton: document.getElementById('online-button'),
    onlinePanel: document.getElementById('online-panel'),
    onlineLobby: document.getElementById('online-lobby'),
    onlineCount: document.getElementById('online-count'),
    onlineSpectatorCount: document.getElementById('online-spectator-count'),
    onlineRole: document.getElementById('online-role'),
    onlineRoleSave: document.getElementById('online-role-save'),
    onlineNick: document.getElementById('online-nick'),
    onlineNickSave: document.getElementById('online-nick-save'),
    onlinePlayerList: document.getElementById('online-player-list'),
    onlineStart: document.getElementById('online-start'),
    onlineStatus: document.getElementById('online-status'),
    onlineLeave: document.getElementById('online-leave'),
    onlineDraftPanel: document.getElementById('online-draft-panel'),
    onlineDraftStatus: document.getElementById('online-draft-status'),
    onlineDraftOrder: document.getElementById('online-draft-order'),
    onlineDraftChoices: document.getElementById('online-draft-choices'),
    onlineDraftLeave: document.getElementById('online-draft-leave'),
    game: document.getElementById('game'),
    turnInfo: document.getElementById('turn-info'),
    orderInfo: document.getElementById('order-info'),
    neighborsInfo: document.getElementById('neighbors-info'),
    turnHeading: document.getElementById('turn-h'),
    actions: document.getElementById('actions'),
    options: document.getElementById('options'),
    prompt: document.getElementById('prompt'),
    table: document.getElementById('table-body'),
    buffs: document.getElementById('buffs-body'),
    poolsBody: document.getElementById('pools-body'),
    poolsMine: document.getElementById('pools-mine'),
    log: document.getElementById('log'),
    status: document.getElementById('status-line'),
    versionSighted: document.getElementById('version-sighted'),
    versionBlind: document.getElementById('version-blind'),
    visualBoard: document.getElementById('visual-board'),
    visualCenter: document.getElementById('visual-center'),
    visualSeats: document.getElementById('visual-seats'),
    visualHand: document.getElementById('visual-hand'),
    visualStart: document.getElementById('visual-start'),
    visualBoardAnnounce: document.getElementById('visual-board-announce'),
    visualSettings: document.getElementById('visual-settings'),
    visualHotkeys: document.getElementById('visual-hotkeys'),
    hotkeysToggle: document.getElementById('hotkeys-toggle'),
    hotkeysClose: document.getElementById('hotkeys-close'),
    startLegendToggle: document.getElementById('start-legend-toggle'),
    startLegendPanel: document.getElementById('start-legend-panel'),
    startLegendClose: document.getElementById('start-legend-close'),
    settingsToggle: document.getElementById('settings-toggle'),
    settingsConfirm: document.getElementById('settings-confirm'),
    settingsCancel: document.getElementById('settings-cancel'),
    visualAutoBots: document.getElementById('visual-auto-bots'),
    visualSoundOn: document.getElementById('visual-sound-on'),
    legendToggle: document.getElementById('legend-toggle'),
    legendPanel: document.getElementById('legend-panel')
  };

  
  function energyWord(text) { return text; }
  function damageWord(text) { return text; }
  function healthWord(text) { return text; }
  function mentalWord(text) { return text; }
  function energyAcc(text) { return text; }
  function mentalAcc(text) { return text; }
  function digits(text) { return text; }

  

  var lastSaidAt = 0;
  var lastTurnSaid = -1;

  function say(text) {
    var now = Date.now();
    if (text === lastMessage && now - lastSaidAt < 400) return;
    lastSaidAt = now;
    lastMessage = text;
    cue(text);
    el.announce.textContent = '';
    
    setTimeout(function () { el.announce.textContent = text; }, 40);
    el.status.textContent = text;
  }

  function repeat() {
    if (lastMessage) say(lastMessage);
  }

  function saveGame() {
    if (onlineMode) return;
    if (!state || E.isOver(state)) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        seed: seedUsed,
        chars: charsUsed,
        seat: human,
        picks: picks,
        history: history,
        stamp: Date.now()
      }));
    } catch (e) {  }
  }

  function loadSave() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || !data.seed || !data.chars) return null;
      if (!data.history) data.history = [];
      if (!data.picks) data.picks = [];
      return data;
    } catch (e) { return null; }
  }

  function clearSave() {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
  }

  
  function resumeGame() {
    var data = loadSave();
    if (!data) { say('There is no saved game.'); return; }

    var savedCount = data.chars && data.chars.length ? data.chars.length : 4;
    state = E.newGame({ count: savedCount, seed: data.seed, chars: data.chars, fairBots: true, humanIdx: data.seat === undefined ? 0 : data.seat });
    human = data.seat === undefined ? 0 : data.seat;

    seedUsed = data.seed;
    charsUsed = data.chars;
    history = [];
    picks = [];
    visualTargetMode = null;
    visualHandOpen = null;
    visualPassiveSeat = null;

    
    var pickGuard = 0;
    while (state.phase === 'pick' && pickGuard++ < 300) {
      E.runBotsPick(state, human);
      var nextId = data.picks[picks.length];
      if (!nextId) break;
      var pr = E.pickAbility(state, nextId, human);
      if (!pr.ok) break;
      picks.push(nextId);
    }

    drafting = false;
    applyStartSeat();
    for (var i = 0; i < data.history.length; i++) {
      var mv = data.history[i];
      var res = E.apply(state, mv.a, mv.p);
      if (!res || !res.ok) { say('The save didn\'t match, starting over.'); return; }
      history.push(mv);
    }

    saidOver = false;
    el.start.hidden = true;
    el.game.hidden = false;
    document.body.classList.add('in-game');
    el.log.innerHTML = '';
    say('Game restored. Round ' + state.round + '.');
    render();
    if (state.phase === 'pick') {
      lastDraftNote = '';
      renderDraft();
    } else {
      maybeStep();
    }
  }

  

  function selectedPlayerCount() {
    var checked = document.querySelector('input[name="player-count"]:checked');
    var count = checked ? Number(checked.value) : 4;
    if (!count || count < 3 || count > 6) count = 4;
    return count;
  }

  var chosenIndex = 0;      
  var candidateIndex = 0;   
  var listOpen = false;
  var RANDOM_INDEX = D.CHARACTERS.length;
  var RANDOM_DESC = 'Random character. The hero will be chosen randomly when the battle starts.';
  var RANDOM_BUTTON = 'Random character — the hero will be chosen when the battle starts.';

  function shortLine(c) {
    return c.full + '. ' + c.hp + ' health, damage ' + c.dmg + ', energy ' + c.mana +
      '. Passive: ' + c.passive;
  }

  function fullLine(c) {
    return c.full + '. World: ' + D.WORLDS[c.world] +
      '. Health ' + c.hp + ', normal attack damage ' + c.dmg + ', mental ' + c.mental +
      ', energy ' + c.mana + ', hand ' + c.handLimit + ', shield capacity ' + (c.shieldCap || 5) +
      '. Passive: ' + c.passive;
  }

  function updateToggleText() {
    if (chosenIndex === RANDOM_INDEX) {
      el.charToggle.textContent = 'Character: random. Press Enter to change.';
    } else {
      var c = D.CHARACTERS[chosenIndex];
      el.charToggle.textContent = 'Character: ' + c.full + '. Press Enter to change.';
    }
    el.charToggle.setAttribute('aria-expanded', listOpen ? 'true' : 'false');
  }

  
  function openList() {
    listOpen = true;
    candidateIndex = chosenIndex;
    el.charList.hidden = false;
    el.charToggle.setAttribute('aria-expanded', 'true');
    var buttons = el.charList.querySelectorAll('button.char');
    if (buttons[candidateIndex]) buttons[candidateIndex].focus();
    markCandidate();
    say('Character list open. Arrows scroll, Enter confirms the choice, Escape cancels.');
  }

  
  function closeList(confirm) {
    if (confirm) chosenIndex = candidateIndex;
    listOpen = false;
    el.charList.hidden = true;
    el.charToggle.setAttribute('aria-expanded', 'false');
    updateToggleText();
    if (chosenIndex === RANDOM_INDEX) {
      el.charInfo.textContent = RANDOM_DESC;
    } else {
      el.charInfo.textContent = fullLine(D.CHARACTERS[chosenIndex]);
    }
    el.charToggle.focus();
    if (confirm) {
      if (chosenIndex === RANDOM_INDEX) {
        say('Random character selected. The hero will be determined when the battle starts.');
      } else {
        say('Selected ' + D.CHARACTERS[chosenIndex].full + '. ' + D.CHARACTERS[chosenIndex].passive);
      }
    } else {
      if (chosenIndex === RANDOM_INDEX) {
        say('Selection cancelled. Keeping the random character.');
      } else {
        say('Selection cancelled. Keeping ' + D.CHARACTERS[chosenIndex].full + '.');
      }
    }
  }

  function markCandidate() {
    var buttons = el.charList.querySelectorAll('button.char');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-checked', i === candidateIndex ? 'true' : 'false');
    }
  }

  
  function setCandidate(index, quiet) {
    candidateIndex = index;
    markCandidate();
    if (index === RANDOM_INDEX) {
      el.charInfo.textContent = RANDOM_DESC;
      if (!quiet) say(RANDOM_DESC);
      return;
    }
    var c = D.CHARACTERS[index];
    el.charInfo.textContent = fullLine(c);
    if (!quiet) say(fullLine(c));
  }

  

  var onlineDraftPending = false;

  function onlineSetStatus(text) {
    if (el.onlineStatus) el.onlineStatus.textContent = text || '';
  }

  function onlineDraftSetStatus(text) {
    if (el.onlineDraftStatus) el.onlineDraftStatus.textContent = text || '';
  }

  function onlinePlayerLabel(p) {
    if (!p) return '';
    return p.nick ? p.nick + ' (' + p.name + ')' : p.name;
  }

  function onlineApi(url, body) {
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {})
    }).then(function (response) {
      return response.text().then(function (text) {
        try { return JSON.parse(text); }
        catch (e) { return { ok: false, error: 'Server not found or returned an error.' }; }
      });
    });
  }

  function onlineWebsiteOnly() {
    try { return /(^|\.)github\.io$/i.test(location.hostname); } catch (e) { return false; }
  }

  function openOnlinePanel() {
    if (state) return;
    onlineLobbyOpen = true;
    settingsOpen = false;
    settingsDraft = null;
    hotkeysOpen = false;
    startLegendOpen = false;
    el.start.hidden = true;
    el.onlinePanel.hidden = false;
    el.onlineLobby.hidden = true;
    el.onlineDraftPanel.hidden = true;
    el.game.hidden = true;
    el.onlineStart.hidden = true;
    if (el.onlineNick) el.onlineNick.value = '';
    spectator = false;
    online.role = null;
    onlineSetStatus('Connecting...');
    if (el.onlinePanel) el.onlinePanel.focus();
    if (onlineWebsiteOnly()) {
      onlineSetStatus('This is GitHub Pages: no server runs here. Open the online game via the Codespaces link or a local server.');
      return;
    }
    onlineEnterLobby();
  }

  function onlineEnterLobby(role) {
    onlineApi('/api/enter', role ? { role: role } : {}).then(function (data) {
      if (!data || !data.ok) {
        if (!role && data && data.code === 'PLAYERS_FULL') {
          onlineEnterLobby('spectator');
          return;
        }
        onlineSetStatus((data && data.error) || 'Could not join the room.');
        return;
      }
      onlineSetSession(data);
      if (role === 'spectator') onlineSetStatus('There are already six players — you joined as a spectator.');
    }).catch(function () {
      onlineSetStatus('Server unavailable. Run start-online.bat.');
    });
  }

  function closeOnlineEvents() {
    if (online.es) {
      online.es.close();
      online.es = null;
    }
  }

  function onlineLeaveRoom() {
    if (!online.code || !online.token) return;
    onlineApi('/api/leave', { code: online.code, token: online.token }).catch(function () {});
  }

  function closeOnlinePanel() {
    onlineLeaveRoom();
    closeOnlineEvents();
    try { sessionStorage.removeItem('light-tabletop-online'); } catch (e) {}
    onlineLobbyOpen = false;
    onlineMode = false;
    onlineGameStarted = false;
    onlineDraftPending = false;
    spectator = false;
    online.role = null;
    online.code = null;
    online.token = null;
    online.you = null;
    online.hostIdx = null;
    online.payload = null;
    online.lastSeq = -1;
    onlineActive = null;
    el.onlinePanel.hidden = true;
    el.onlineLobby.hidden = true;
    el.onlineDraftPanel.hidden = true;
    el.game.hidden = true;
    el.start.hidden = false;
    document.body.classList.remove('in-game');
    if (el.onlineButton) el.onlineButton.focus();
  }

  function renderOnlineLobby(p) {
    if (!el.onlinePlayerList) return;
    el.onlinePlayerList.innerHTML = '';
    var playerCount = 0;
    var spectatorCount = 0;
    p.players.forEach(function (pl) {
      var marks = [];
      if (pl.role === 'spectator') {
        spectatorCount++;
        marks.push('spectator');
      } else {
        playerCount++;
        marks.push('player');
      }
      if (pl.idx === p.you) marks.push('you');
      if (pl.idx === p.hostIdx) marks.push('host');
      if (!pl.connected) marks.push('offline');
      var li = document.createElement('li');
      li.textContent = (pl.nick || ('User ' + (pl.idx + 1))) + ' — ' + marks.join(', ');
      el.onlinePlayerList.appendChild(li);
    });
    if (el.onlineCount) el.onlineCount.textContent = String(playerCount);
    if (el.onlineSpectatorCount) el.onlineSpectatorCount.textContent = String(spectatorCount);
    var my = p.players[p.you];
    if (my) {
      if (el.onlineNick && document.activeElement !== el.onlineNick) {
        el.onlineNick.value = my.nick || '';
      }
      if (el.onlineRole && document.activeElement !== el.onlineRole) {
        el.onlineRole.value = my.role === 'spectator' ? 'spectator' : 'player';
      }
    }
    if (el.onlineStart) {
      el.onlineStart.hidden = p.you !== p.hostIdx;
      el.onlineStart.disabled = playerCount < 1;
    }
    onlineSetStatus('Players: ' + playerCount + ', spectators: ' + spectatorCount + '.');
  }

  function handleOnlinePayload(p) {
    if (!p || p.code !== online.code) return;
    online.payload = p;
    online.you = p.you;
    online.hostIdx = p.hostIdx;
    online.role = p.role || 'player';
    spectator = online.role === 'spectator';
    onlineActive = p.active;
    if (p.phase === 'herodraft' && p.draft) {
      showOnlineHeroDraft(p);
      return;
    }
    if (p.phase === 'game' && p.state) {
      if (!onlineGameStarted) enterOnlineGame(p);
      else applyOnlineState(p);
      return;
    }
    onlineMode = false;
    onlineGameStarted = false;
    onlineLobbyOpen = true;
    state = null;
    el.onlinePanel.hidden = false;
    el.onlineLobby.hidden = false;
    el.onlineDraftPanel.hidden = true;
    el.game.hidden = true;
    el.start.hidden = true;
    document.body.classList.remove('in-game');
    renderOnlineLobby(p);
  }

  function connectOnlineEvents() {
    closeOnlineEvents();
    if (!online.code || !online.token) return;
    online.es = new EventSource('/api/events?code=' + encodeURIComponent(online.code) +
      '&token=' + encodeURIComponent(online.token));
    online.es.onmessage = function (e) {
      try { handleOnlinePayload(JSON.parse(e.data)); } catch (err) {}
    };
    online.es.onerror = function () {
      if (online.code) onlineSetStatus('Connection to the server lost. Reconnecting...');
    };
  }

  function onlineSetSession(data) {
    if (!data || !data.ok) {
      onlineSetStatus((data && data.error) || 'Could not join the room.');
      return;
    }
    online.code = data.code;
    online.token = data.token;
    online.you = data.room.you;
    online.hostIdx = data.room.hostIdx;
    online.lastSeq = -1;
    try { sessionStorage.setItem('light-tabletop-online', JSON.stringify({ code: data.code, token: data.token })); } catch (e) {}
    onlineSetStatus('');
    connectOnlineEvents();
    handleOnlinePayload(data.room);
  }

  function restoreOnlineSession() {
    var raw;
    try { raw = sessionStorage.getItem('light-tabletop-online'); } catch (e) { return false; }
    if (!raw) return false;
    var saved;
    try { saved = JSON.parse(raw); } catch (e) { return false; }
    if (!saved || !saved.code || !saved.token) return false;
    online.code = saved.code;
    online.token = saved.token;
    online.lastSeq = -1;
    onlineLobbyOpen = true;
    el.start.hidden = true;
    el.onlinePanel.hidden = false;
    el.onlineLobby.hidden = true;
    el.onlineDraftPanel.hidden = true;
    onlineSetStatus('Reconnecting...');
    connectOnlineEvents();
    return true;
  }

  function onlineNickSave() {
    if (!online.code || !online.token) return;
    var nick = el.onlineNick ? el.onlineNick.value.trim() : '';
    if (!nick) { onlineSetStatus('Nickname cannot be empty.'); return; }
    onlineApi('/api/nick', { code: online.code, token: online.token, nick: nick }).then(function (data) {
      if (!data || !data.ok) onlineSetStatus((data && data.error) || 'Could not change nickname.');
    }).catch(function () {
      onlineSetStatus('Connection to the server lost.');
    });
  }

  function onlineRoleSave() {
    if (!online.code || !online.token || !el.onlineRole) return;
    var role = el.onlineRole.value === 'spectator' ? 'spectator' : 'player';
    onlineApi('/api/role', { code: online.code, token: online.token, role: role }).then(function (data) {
      if (!data || !data.ok) onlineSetStatus((data && data.error) || 'Could not change role.');
    }).catch(function () {
      onlineSetStatus('Connection to the server lost.');
    });
  }

  function onlineStartGame() {
    if (!online.code || !online.token) return;
    onlineApi('/api/start', { code: online.code, token: online.token }).then(function (data) {
      if (!data || !data.ok) onlineSetStatus((data && data.error) || 'Could not start the game.');
    }).catch(function () {
      onlineSetStatus('Connection to the server lost.');
    });
  }

  function showOnlineHeroDraft(p) {
    var firstShow = el.onlineDraftPanel.hidden;
    onlineMode = true;
    onlineGameStarted = false;
    onlineLobbyOpen = false;
    onlineActive = p.active;
    online.you = p.you;
    state = null;
    human = spectator ? -1 : p.you;
    step = null;
    picks = [];
    chainSnapshot = null;
    drafting = false;
    visualTargetMode = null;
    visualHandOpen = null;
    visualPassiveSeat = null;
    el.onlinePanel.hidden = true;
    el.onlineLobby.hidden = true;
    el.onlineDraftPanel.hidden = false;
    el.game.hidden = true;
    el.start.hidden = true;
    document.body.classList.add('in-game');
    renderOnlineHeroDraft(p);
    if (firstShow) {
      var firstChoice = el.onlineDraftChoices && el.onlineDraftChoices.querySelector('button:not(:disabled)');
      if (firstChoice) firstChoice.focus();
      else if (el.onlineDraftPanel) el.onlineDraftPanel.focus();
    }
  }

  function renderOnlineHeroDraft(p) {
    if (!p.draft) return;
    var draft = p.draft;
    var current = draft.current;
    var currentPlayer = p.players[current];
    if (el.onlineDraftOrder) {
      el.onlineDraftOrder.innerHTML = '';
      draft.order.forEach(function (roomIdx) {
        var pl = p.players[roomIdx];
        var charId = draft.picks[roomIdx];
        var def = charId ? characterDefById(charId) : null;
        var info;
        if (def) info = 'hero: ' + def.name;
        else if (roomIdx === current) info = 'choosing a hero';
        else info = 'waiting for turn';
        var marks = [];
        if (roomIdx === p.you) marks.push('you');
        if (roomIdx === p.hostIdx) marks.push('host');
        var li = document.createElement('li');
        li.textContent = (pl.nick || ('User ' + (roomIdx + 1))) +
          (marks.length ? ' (' + marks.join(', ') + ')' : '') + ' — ' + info;
        el.onlineDraftOrder.appendChild(li);
      });
    }
    if (current === p.you) {
      onlineDraftSetStatus('You are choosing a hero.');
    } else {
      onlineDraftSetStatus('Now choosing a hero: ' +
        ((currentPlayer && currentPlayer.nick) || 'player') + '.');
    }
    if (!el.onlineDraftChoices) return;
    if (visualMode) {
      el.onlineDraftChoices.classList.add('online-draft-visual');
      renderOnlineVisualHeroDraft(p);
      return;
    }
    el.onlineDraftChoices.classList.remove('online-draft-visual');
    el.onlineDraftChoices.innerHTML = '';
    if (current === p.you) {
      D.CHARACTERS.forEach(function (c) {
        if (draft.picks.indexOf(c.id) >= 0) return;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'draft-hero';
        btn.textContent = c.full || c.name;
        btn.addEventListener('click', function () { onlinePickHero(c.id); });
        el.onlineDraftChoices.appendChild(btn);
      });
      var randomBtn = document.createElement('button');
      randomBtn.type = 'button';
      randomBtn.className = 'draft-hero';
      randomBtn.textContent = 'Random character';
      randomBtn.title = 'The hero will be chosen randomly from the available heroes.';
      randomBtn.addEventListener('click', function () { onlinePickHero(null, true); });
      el.onlineDraftChoices.appendChild(randomBtn);
    }
  }

  function renderOnlineVisualHeroDraft(p) {
    if (!el.onlineDraftChoices) return;
    var draft = p.draft;
    var current = draft.current;
    var worldOrder = [];
    D.CHARACTERS.forEach(function (c) {
      if (worldOrder.indexOf(c.world) < 0) worldOrder.push(c.world);
    });
    var html = '';
    worldOrder.forEach(function (world) {
      var list = [];
      D.CHARACTERS.forEach(function (c, i) {
        if (c.world === world) list.push({ c: c, i: i });
      });
      html += '<section class="world-group"><h3 class="world-title">' + escapeHtml(D.WORLDS[world]) + '</h3><div class="world-cards">';
      list.forEach(function (item) {
        var c = item.c;
        var ownerIdx = -1;
        for (var i = 0; i < draft.picks.length; i++) {
          if (draft.picks[i] === c.id) { ownerIdx = i; break; }
        }
        var taken = ownerIdx >= 0;
        var owner = taken ? p.players[ownerIdx] : null;
        var badge = taken ? '✓ SELECTED: ' + (owner && owner.nick ? owner.nick : '') : '';
        var disabled = taken || current !== p.you;
        html += visualCharacterCardHtml(c, item.i, taken, badge, disabled);
      });
      html += '</div></section>';
    });
    html += '<section class="world-group random-group"><div class="world-cards">' +
      visualRandomCardHtml(false, '', current !== p.you, 'The hero will be chosen randomly from the available heroes.') +
      '</div></section>';
    el.onlineDraftChoices.innerHTML = html;
    Array.prototype.forEach.call(el.onlineDraftChoices.querySelectorAll('.visual-char-card'), function (btn) {
      if (btn.disabled) return;
      btn.addEventListener('click', function () {
        if (btn.classList.contains('random')) onlinePickHero(null, true);
        else onlinePickHero(D.CHARACTERS[Number(btn.getAttribute('data-char-index'))].id);
      });
    });
  }

  function onlinePickHero(charId, isRandom) {
    if (onlineDraftPending || !online.code || !online.token) return;
    onlineDraftPending = true;
    var payload = { code: online.code, token: online.token };
    if (isRandom) payload.random = true;
    else payload.charId = charId;
    onlineApi('/api/heropick', payload).then(function (data) {
      onlineDraftPending = false;
      if (!data || !data.ok) {
        if (data && data.sync) handleOnlinePayload(data.sync);
        onlineDraftSetStatus((data && data.error) || 'Hero not chosen.');
      }
    }).catch(function () {
      onlineDraftPending = false;
      onlineDraftSetStatus('Connection to the server lost.');
    });
  }

  function enterOnlineGame(p) {
    onlineMode = true;
    onlineGameStarted = true;
    lastDraftNote = '';
    clearTimeout(botTimer);
    online.lastSeq = p.seq;
    onlineActive = p.active;
    state = p.state;
    online.role = p.role || 'player';
    spectator = online.role === 'spectator';
    human = spectator ? -1 : p.you;
    online.you = p.you;
    onlineLobbyOpen = false;
    step = null;
    picks = [];
    chainSnapshot = null;
    drafting = state.phase === 'pick';
    visualTargetMode = null;
    visualHandOpen = null;
    visualPassiveSeat = null;
    el.onlinePanel.hidden = true;
    el.onlineDraftPanel.hidden = true;
    el.start.hidden = true;
    el.game.hidden = false;
    document.body.classList.add('in-game');
    el.log.innerHTML = '';
    saidOver = false;
    showMyCharacter();
    if (spectator) {
      say('Online game. You are a spectator.');
    } else {
      say('Online game. You play as ' + onlinePlayerLabel(state.players[human]) + '.');
    }
    render();
    if (state.phase === 'pick') renderDraft();
    else maybeStep();
  }

  function applyOnlineState(p) {
    var text = p.lastText || '';
    var seqChanged = p.seq !== online.lastSeq;
    online.lastSeq = p.seq;
    onlineActive = p.active;
    state = p.state;
    online.role = p.role || 'player';
    spectator = online.role === 'spectator';
    human = spectator ? -1 : p.you;
    online.you = p.you;
    onlineGameStarted = true;
    drafting = state.phase === 'pick';
    if (seqChanged && text && p.lastBy !== human) {
      say(text);
      addLog(text);
    }
    step = null;
    chainSnapshot = null;
    chainHistoryLen = 0;
    visualTargetMode = null;
    render();
    if (state.phase === 'pick') renderDraft();
    else maybeStep();
  }

  function onlineSendAction(action, picksValue) {
    if (!onlineMode || !online.code || !online.token) return;
    onlineApi('/api/action', {
      code: online.code,
      token: online.token,
      action: action,
      picks: picksValue || {}
    }).then(function (data) {
      if (!data || !data.ok) {
        if (data && data.sync) handleOnlinePayload(data.sync);
        say('Online: ' + ((data && data.error) || 'action rejected.'));
      }
    }).catch(function () {
      say('Connection to the server lost.');
    });
  }

  function onlineSendPick(abilityId) {
    if (!onlineMode || !online.code || !online.token) return;
    onlineApi('/api/pick', {
      code: online.code,
      token: online.token,
      ability: abilityId
    }).then(function (data) {
      if (!data || !data.ok) {
        if (data && data.sync) handleOnlinePayload(data.sync);
        say('Online: ' + ((data && data.error) || 'choice rejected.'));
      }
    }).catch(function () {
      say('Connection to the server lost.');
    });
  }

  function onlineLeaveToMenu() {
    onlineLeaveRoom();
    clearTimeout(botTimer);
    closeOnlineEvents();
    try { sessionStorage.removeItem('light-tabletop-online'); } catch (e) {}
    onlineMode = false;
    onlineLobbyOpen = false;
    onlineGameStarted = false;
    onlineDraftPending = false;
    spectator = false;
    online.role = null;
    onlineActive = null;
    online.code = null;
    online.token = null;
    online.you = null;
    online.hostIdx = null;
    online.payload = null;
    online.lastSeq = -1;
    state = null;
    el.onlinePanel.hidden = true;
    el.onlineLobby.hidden = true;
    el.onlineDraftPanel.hidden = true;
    el.game.hidden = true;
    el.start.hidden = false;
    document.body.classList.remove('in-game');
    el.status.textContent = '';
    el.log.innerHTML = '';
    el.actions.innerHTML = '';
    el.options.innerHTML = '';
    el.prompt.textContent = '';
    el.turnInfo.textContent = '';
    say('Main menu.');
    if (el.onlineButton) el.onlineButton.focus();
  }

  function fillCharacters() {
    D.CHARACTERS.forEach(function (c, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'char';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', i === 0 ? 'true' : 'false');
      btn.textContent = shortLine(c);
      btn.dataset.index = String(i);

      
      btn.addEventListener('click', function () {
        setCandidate(i, true);
        closeList(true);
      });

      
      btn.addEventListener('mouseover', function () {
        if (!listOpen || candidateIndex === i) return;
        if (document.activeElement !== btn) btn.focus();
        setCandidate(i);
      });

      el.charList.appendChild(btn);
    });

    var rndBtn = document.createElement('button');
    rndBtn.type = 'button';
    rndBtn.className = 'char';
    rndBtn.setAttribute('role', 'radio');
    rndBtn.setAttribute('aria-checked', 'false');
    rndBtn.textContent = RANDOM_BUTTON;
    rndBtn.dataset.index = String(RANDOM_INDEX);
    rndBtn.addEventListener('click', function () {
      setCandidate(RANDOM_INDEX, true);
      closeList(true);
    });
    rndBtn.addEventListener('mouseover', function () {
      if (!listOpen || candidateIndex === RANDOM_INDEX) return;
      if (document.activeElement !== rndBtn) rndBtn.focus();
      setCandidate(RANDOM_INDEX);
    });
    el.charList.appendChild(rndBtn);

    el.charList.hidden = true;
    updateToggleText();
    el.charInfo.textContent = fullLine(D.CHARACTERS[0]);
  }

  function visualCharacterRole(c) {
    var role = c.full || '';
    if (c.name && role.slice(-c.name.length) === c.name) {
      role = role.slice(0, -c.name.length).trim();
    }
    return role;
  }

  function visualCharacterCardHtml(c, index, selected, badgeText, disabled) {
    var selectedBadge = badgeText || '✓ SELECTED';
    var statHealthLabel = 'Health ';
    var statDamageLabel = 'Damage ';
    var statMentalLabel = 'Mental ';
    var statEnergyLabel = 'Energy ';
    var statHandLabel = 'Hand limit ';
    var statShieldLabel = 'Shield capacity ';
    var passiveLabel = 'Passive ability: ';
    return '<button type="button" class="visual-char-card world-' + c.world + (selected ? ' selected' : '') + '" data-char-index="' + index + '" aria-pressed="' + (selected ? 'true' : 'false') + '"' + (disabled ? ' disabled' : '') + '>' +
      (selected ? '<span class="visual-char-check">' + escapeHtml(selectedBadge) + '</span>' : '') +
      '<span class="visual-char-head"><span class="visual-char-avatar">' + escapeHtml(c.name.charAt(0)) + '</span>' +
      '<span class="visual-char-titles"><span class="visual-char-name">' + escapeHtml(c.name) + '</span>' +
      '<span class="visual-char-role">' + escapeHtml(visualCharacterRole(c)) + '</span></span></span>' +
      '<span class="visual-char-stats">' +
      '<span><span aria-hidden="true">❤</span><span class="visually-hidden">' + statHealthLabel + '</span>' + c.hp + '</span>' +
      '<span><span aria-hidden="true">💥</span><span class="visually-hidden">' + statDamageLabel + '</span>' + c.dmg + '</span>' +
      '<span><span aria-hidden="true">🧠</span><span class="visually-hidden">' + statMentalLabel + '</span>' + c.mental + '</span>' +
      '<span><span aria-hidden="true">⚡</span><span class="visually-hidden">' + statEnergyLabel + '</span>' + c.mana + '</span>' +
      '<span><span aria-hidden="true">🃏</span><span class="visually-hidden">' + statHandLabel + '</span>' + c.handLimit + '</span>' +
      '<span><span aria-hidden="true">🛡️</span><span class="visually-hidden">' + statShieldLabel + '</span>' + (c.shieldCap || 5) + '</span>' +
      '</span>' +
      '<span class="visual-char-passive">' + passiveLabel + escapeHtml(c.passive) + '</span>' +
      '</button>';
  }

  function visualRandomCardHtml(selected, badgeText, disabled, description) {
    var selectedBadge = badgeText || '✓ SELECTED';
    var randomTitle = 'Random character';
    var randomDesc = description || 'The hero will be chosen when the battle starts.';
    return '<button type="button" class="visual-char-card random' + (selected ? ' selected' : '') + '" data-char-index="' + RANDOM_INDEX + '" data-random="true" aria-pressed="' + (selected ? 'true' : 'false') + '"' + (disabled ? ' disabled' : '') + '>' +
      (selected ? '<span class="visual-char-check">' + escapeHtml(selectedBadge) + '</span>' : '') +
      '<span class="visual-char-head"><span class="visual-char-avatar" aria-hidden="true">🎲</span>' +
      '<span class="visual-char-titles"><span class="visual-char-name">' + randomTitle + '</span>' +
      '<span class="visual-char-role">' + escapeHtml(randomDesc) + '</span></span></span>' +
      '</button>';
  }

  function renderVisualCharacters() {
    if (!el.visualStart || !visualMode) return;
    el.visualStart.innerHTML = '';
    var worldOrder = [];
    D.CHARACTERS.forEach(function (c) {
      if (worldOrder.indexOf(c.world) < 0) worldOrder.push(c.world);
    });
    var html = '';
    var selectedBadge = '✓ SELECTED';
    worldOrder.forEach(function (world) {
      var list = [];
      D.CHARACTERS.forEach(function (c, i) {
        if (c.world === world) list.push({ c: c, i: i });
      });
      html += '<section class="world-group"><h3 class="world-title">' + escapeHtml(D.WORLDS[world]) + '</h3><div class="world-cards">';
      list.forEach(function (item) {
        var c = item.c;
        var selected = chosenIndex === item.i;
        html += visualCharacterCardHtml(c, item.i, selected, selectedBadge, false);
      });
      html += '</div></section>';
    });

    var randomSelected = chosenIndex === RANDOM_INDEX;
    html += '<section class="world-group random-group"><div class="world-cards">' +
      visualRandomCardHtml(randomSelected, selectedBadge, false) +
      '</div></section>';

    el.visualStart.innerHTML = html;
    Array.prototype.forEach.call(el.visualStart.querySelectorAll('.visual-char-card'), function (btn) {
      btn.addEventListener('click', function () {
        chooseVisualCharacter(Number(btn.getAttribute('data-char-index')));
      });
    });
  }

  function chooseVisualCharacter(index) {
    if (index !== RANDOM_INDEX && !D.CHARACTERS[index]) return;
    chosenIndex = index;
    candidateIndex = index;
    markCandidate();
    updateToggleText();
    if (chosenIndex === RANDOM_INDEX) {
      el.charInfo.textContent = RANDOM_DESC;
    } else {
      el.charInfo.textContent = fullLine(D.CHARACTERS[chosenIndex]);
    }
    renderVisualCharacters();
    if (chosenIndex === RANDOM_INDEX) {
      say('Random character selected. The hero will be determined when the battle starts.');
    } else {
      say('Selected ' + D.CHARACTERS[chosenIndex].full + '. ' + D.CHARACTERS[chosenIndex].passive);
    }
  }

  function applySettingsControls() {
    if (!el.visualSettings) return;
    var s = settingsDraft || { autoBots: autoBots, soundOn: soundOn, playerCount: selectedPlayerCount() };
    if (el.visualAutoBots) el.visualAutoBots.checked = !!s.autoBots;
    if (el.visualSoundOn) el.visualSoundOn.checked = !!s.soundOn;
    var radios = el.visualSettings.querySelectorAll('input[name="visual-player-count"]');
    for (var i = 0; i < radios.length; i++) {
      radios[i].checked = Number(radios[i].value) === s.playerCount;
    }
  }

  function updateSettingsDraft() {
    if (!settingsDraft || !el.visualSettings) return;
    if (el.visualAutoBots) settingsDraft.autoBots = el.visualAutoBots.checked;
    if (el.visualSoundOn) settingsDraft.soundOn = el.visualSoundOn.checked;
    var radios = el.visualSettings.querySelectorAll('input[name="visual-player-count"]');
    for (var i = 0; i < radios.length; i++) {
      if (radios[i].checked) settingsDraft.playerCount = Number(radios[i].value);
    }
  }

  function syncVisualStartUI() {
    var panelOpen = settingsOpen || hotkeysOpen || startLegendOpen;
    if (document.body) document.body.classList.toggle('start-panel-open', !!panelOpen);
    if (el.visualStart) el.visualStart.hidden = !visualMode || panelOpen;
    if (el.visualSettings) el.visualSettings.hidden = !visualMode || !settingsOpen;
    if (el.visualHotkeys) el.visualHotkeys.hidden = !visualMode || !hotkeysOpen;
    if (el.startLegendPanel) el.startLegendPanel.hidden = !visualMode || !startLegendOpen;
    if (el.settingsToggle) el.settingsToggle.hidden = !visualMode || panelOpen;
    if (el.hotkeysToggle) el.hotkeysToggle.hidden = !visualMode || panelOpen;
    if (el.startLegendToggle) el.startLegendToggle.hidden = !visualMode || panelOpen;
    if (el.startButton) el.startButton.disabled = panelOpen;
    var resumeButton = document.getElementById('resume-button');
    if (resumeButton) resumeButton.disabled = panelOpen;
    if (settingsOpen) applySettingsControls();
  }

  function openSettings() {
    if (!visualMode || !el.visualSettings) return;
    hotkeysOpen = false;
    startLegendOpen = false;
    settingsDraft = { autoBots: autoBots, soundOn: soundOn, playerCount: selectedPlayerCount() };
    settingsOpen = true;
    syncVisualStartUI();
    var firstInput = el.visualSettings.querySelector('input');
    if (firstInput) firstInput.focus();
  }

  function closeSettings(apply) {
    if (!settingsOpen) return;
    if (apply && settingsDraft) {
      autoBots = !!settingsDraft.autoBots;
      var previousSound = soundOn;
      soundOn = !!settingsDraft.soundOn;
      try {
        localStorage.setItem('autoBots', autoBots ? '1' : '0');
        localStorage.setItem('soundOn', soundOn ? '1' : '0');
      } catch (e) {}
      var autoBox = document.getElementById('auto-bots');
      var soundBox = document.getElementById('sound-on');
      if (autoBox) autoBox.checked = autoBots;
      if (soundBox) soundBox.checked = soundOn;
      var radios = document.querySelectorAll('input[name="player-count"]');
      for (var i = 0; i < radios.length; i++) {
        radios[i].checked = Number(radios[i].value) === settingsDraft.playerCount;
      }
      if (soundOn && !previousSound) { try { beep(600, 80); } catch (e) {} }
    }
    settingsOpen = false;
    settingsDraft = null;
    syncVisualStartUI();
    if (el.settingsToggle && visualMode) el.settingsToggle.focus();
  }

  function openHotkeys() {
    if (!visualMode || !el.visualHotkeys) return;
    if (settingsOpen) {
      settingsOpen = false;
      settingsDraft = null;
    }
    startLegendOpen = false;
    hotkeysOpen = true;
    syncVisualStartUI();
    if (el.hotkeysClose) el.hotkeysClose.focus();
  }

  function closeHotkeys() {
    if (!hotkeysOpen) return;
    hotkeysOpen = false;
    syncVisualStartUI();
    if (el.hotkeysToggle && visualMode) el.hotkeysToggle.focus();
  }

  function openStartLegend() {
    if (!visualMode || !el.startLegendPanel) return;
    if (settingsOpen) {
      settingsOpen = false;
      settingsDraft = null;
    }
    hotkeysOpen = false;
    startLegendOpen = true;
    syncVisualStartUI();
    if (el.startLegendClose) el.startLegendClose.focus();
  }

  function closeStartLegend() {
    if (!startLegendOpen) return;
    startLegendOpen = false;
    syncVisualStartUI();
    if (el.startLegendToggle && visualMode) el.startLegendToggle.focus();
  }

  function selectedIndex() {
    return chosenIndex;
  }

  function startGame() {
    var idx = selectedIndex();
    var count = selectedPlayerCount();
    var seed = Math.floor(Math.random() * 1000000);
    var myChar;
    if (idx === RANDOM_INDEX) {
      myChar = D.CHARACTERS[Math.floor(Math.random() * D.CHARACTERS.length)];
    } else {
      myChar = D.CHARACTERS[idx];
    }

    
    var others = D.CHARACTERS.filter(function (c) { return c.id !== myChar.id; });

    var botsLine = shuffleIds(others, seed).slice(0, count - 1);
    var seat = Math.floor(Math.random() * count);
    var lineup = botsLine.slice();
    lineup.splice(seat, 0, myChar.id);

    state = E.newGame({ count: count, seed: seed, chars: lineup, fairBots: true, humanIdx: seat });
    human = seat;
    seedUsed = seed;
    charsUsed = lineup;
    history = [];
    picks = [];
    clearSave();

    el.start.hidden = true;
    el.game.hidden = false;
    el.log.innerHTML = '';
    step = null;
    saidOver = false;
    say('Drafting a hand. You play as ' + myChar.full + '. Players at the table: ' + count + '. Key S — table state, H — help.');
    beginDraft();
  }

  
  var drafting = false;
  var lastDraftNote = '';
  function sayDraft(text) {
    if (lastDraftNote === text) return;
    lastDraftNote = text;
    say(text);
  }

  function characterDefById(id) {
    for (var ci = 0; ci < D.CHARACTERS.length; ci++) {
      if (D.CHARACTERS[ci].id === id) return D.CHARACTERS[ci];
    }
    return null;
  }

  function currentCharacterDef() {
    if (state && state.players && state.players[human]) {
      var cid = state.players[human].charId;
      var found = characterDefById(cid);
      if (found) return found;
    }
    if (chosenIndex === RANDOM_INDEX) return null;
    return D.CHARACTERS[chosenIndex] || null;
  }

  function showMyCharacter() {
    var line = document.getElementById('my-character');
    if (!line) return;
    if (spectator) {
      line.textContent = 'You are a spectator. You are watching the game.';
      return;
    }
    var c = currentCharacterDef();
    if (!c) return;
    var p = state && state.players ? state.players[human] : null;
    var who = p && p.nick ? p.nick + ' (' + c.full + ')' : c.full;
    line.textContent = 'You play as ' + who + '. Health ' + c.hp + ', normal attack damage ' +
      c.dmg + ', energy ' + c.mana + ', hand ' + c.handLimit + ', shield capacity ' + (c.shieldCap || 5) +
      '. Passive: ' + c.passive;
  }

  
  function startSeat() {
    var cnt = state && state.players ? state.players.length : 4;
    return Math.abs(seedUsed || 0) % cnt;
  }

  function applyStartSeat() {
    if (state && state.phase === 'main') {
      state.turn = startSeat();
      state.startSeat = startSeat();
    }
  }

  function beginDraft() {
    drafting = true;
    lastDraftNote = '';
    visualTargetMode = null;
    visualHandOpen = null;
    visualPassiveSeat = null;
    closeLegend();
    showMyCharacter();
    el.start.hidden = true;
    el.game.hidden = false;
    document.body.classList.add('in-game');
    el.log.innerHTML = '';
    saidOver = false;
    render();
    renderDraft();
  }

  function draftRemaining(p) {
    return Math.max(0, p.handLimit - p.abilities.length);
  }

  function draftReadyCount() {
    var ready = 0;
    state.players.forEach(function (pl) {
      if (draftRemaining(pl) <= 0) ready++;
    });
    return ready;
  }

  function renderDraft() {
    if (!state || state.phase !== 'pick') {
      drafting = false;
      lastDraftNote = '';
      applyStartSeat();
      say('Hands are built. The fight begins. First to act: ' + state.players[state.turn].name + '.');
      render();
      maybeStep();
      return;
    }

    el.turnHeading.textContent = 'Hand draft';
    if (!visualMode) {
      el.actions.hidden = false;
      el.options.hidden = false;
    }

    
    if (!onlineMode) E.runBotsPick(state, human);

    var me = human >= 0 ? state.players[human] : null;
    var left = me ? draftRemaining(me) : 0;

    if (!me || left <= 0) {
      var waitingText = (spectator || !me)
        ? 'Players are choosing abilities.'
        : 'You have chosen your hand. Waiting for the other players.';
      el.turnInfo.textContent = onlineMode
        ? 'Hands ready: ' + draftReadyCount() + ' of ' + state.players.length + '.'
        : waitingText;
      el.actions.innerHTML = '';
      el.options.innerHTML = '';
      el.prompt.textContent = waitingText;
      if (visualMode) {
        el.actions.hidden = true;
        el.options.hidden = true;
        renderVisualBoard();
        renderVisualHand();
      }
      sayDraft(waitingText);
      return;
    }

    var options = E.pickOptions(state, human);

    el.actions.innerHTML = '';
    el.options.innerHTML = '';
    el.prompt.textContent = 'Your hand: ' + me.abilities.length + ' of ' + me.handLimit +
      '. Choose a card from the pool: a number or the arrows with Enter.' +
      (picks.length && !onlineMode ? ' Escape — undo the last pick.' : '');

    options.forEach(function (ab, i) {
      var b = document.createElement('button');
      b.type = 'button';
      var cost = ab.modes ? Math.min.apply(null, ab.modes.map(function (m) { return m.cost; })) : ab.cost;
      b.textContent = (i + 1) + '. ' + ab.name + '. Costs ' + cost + ' ' + energyAcc(cost) + (ab.desc ? '. ' + digits(ab.desc) : '');
      b.dataset.draft = String(i);
      b.addEventListener('click', function () { pickCard(i); });
      el.actions.appendChild(b);
    });

    if (picks.length && !onlineMode) {
      var lastUndo = E.abilityById(picks[picks.length - 1]);
      var undoBtn = document.createElement('button');
      undoBtn.type = 'button';
      undoBtn.className = 'undo-pick';
      undoBtn.textContent = 'Undo last pick' + (lastUndo ? ': ' + lastUndo.name : '');
      undoBtn.addEventListener('click', undoLastPick);
      el.actions.appendChild(undoBtn);
    }

    var first = el.actions.querySelector('button');
    if (first) first.focus({ preventScroll: true });

    if (visualMode) {
      el.actions.hidden = true;
      el.options.hidden = true;
      renderVisualBoard();
      renderVisualHand();
    }

    el.turnHeading.textContent = 'Hand draft';
    el.turnInfo.textContent = onlineMode
      ? 'Hands ready: ' + draftReadyCount() + ' of ' + state.players.length + '.'
      : 'Abilities left to pick: ' + left + '.';
    sayDraft('Drafting a hand. Left to take: ' + left +
      '. In the pool: ' + options.length + ' cards. A number selects, arrows scroll, Enter confirms.');
  }

  function undoLastPick() {
    if (onlineMode) return;
    if (!state || state.phase !== 'pick' || !picks.length) {
      say('Nothing to undo yet.');
      return;
    }

    var removedId = picks.pop();
    var removed = E.abilityById(removedId);

    
    var fresh = E.newGame({ count: charsUsed && charsUsed.length ? charsUsed.length : 4, seed: seedUsed, chars: charsUsed, fairBots: true, humanIdx: human });
    E.runBotsPick(fresh, human);
    var xi = 0;
    var guard = 0;
    while (fresh.phase === 'pick' && guard++ < 300) {
      if (xi >= picks.length) break;
      var pr = E.pickAbility(fresh, picks[xi++], human);
      if (!pr.ok) break;
    }

    state = fresh;
    saveGame();
    render();
    renderDraft();
    var meNow = state.players[human];
    say('Selection undone: "' + (removed ? removed.name : 'ability') + '" returned to the pool. Hand draft. Abilities left to pick: ' +
      (meNow.handLimit - meNow.abilities.length) + '.');
  }

  function pickCard(index) {
    if (!state || state.phase !== 'pick' || human < 0) return;
    var options = E.pickOptions(state, human);
    var ab = options[index];
    if (!ab) { say('No such card.'); return; }
    var res = E.pickAbility(state, ab.id, human);
    if (!res.ok) { say('Not allowed: ' + res.text); renderDraft(); return; }
    picks.push(ab.id);
    if (onlineMode) onlineSendPick(ab.id);
    else saveGame();

    say('Taken: ' + ab.name + '. In hand ' + state.players[human].abilities.length + ' of ' + state.players[human].handLimit + '.');
    render();
    renderDraft();
  }

  function shuffleIds(list, seed) {
    var arr = list.map(function (c) { return c.id; });

    
    var state = ((seed >>> 0) || 1);
    function nextRandom() {
      state = (state + 0x6D2B79F5) | 0;
      var t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }

    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(nextRandom() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function showResult() {
    if (spectator) {
      var sLines = [];
      sLines.push(state.winner === null ? 'Everyone is out, it\'s a draw.' : 'Winner: ' + state.players[state.winner].name + '.');
      sLines.push('Rounds: ' + state.round + '.');
      var sSurvived = state.players.filter(function (q) { return q.alive; });
      if (sSurvived.length) sLines.push('Still at the table: ' + sSurvived.map(function (q) { return q.name + ' ' + q.hp; }).join(', ') + '.');
      say(sLines.join(' '));
      return;
    }
    var p = state.players[human];
    var lines = [];
    lines.push(state.winner === human ? 'You won.' : (state.winner === null ? 'Everyone is out, it\'s a draw.' : 'Winner: ' + state.players[state.winner].name + '.'));
    lines.push('Rounds: ' + state.round + '.');
    lines.push('Your result: ' + (p.alive ? 'you survived with ' + p.hp + ' health' : 'you are out') + '.');
    var survived = state.players.filter(function (q) { return q.alive; });
    if (survived.length) lines.push('Still at the table: ' + survived.map(function (q) { return q.name + ' ' + q.hp; }).join(', ') + '.');
    say(lines.join(' ') + ' Key N — new fight.');
  }

  

  var DEAD_LABEL = 'Out';

  function orderText() {
    var startSeat = state.startSeat === undefined ? 0 : state.startSeat;
    var list = state.players.slice().sort(function (a, b) {
      var da = (a.idx - startSeat + state.players.length) % state.players.length;
      var db = (b.idx - startSeat + state.players.length) % state.players.length;
      return da - db;
    }).map(function (q) { return onlinePlayerLabel(q); });
    return 'Turn order: ' + list.map(function (name, i) { return (i + 1) + ') ' + name; }).join(', ') + '. ';
  }

  function orderInfoText() {
    return orderText();
  }

  function neighborsInfoText() {
    if (human < 0) return '';
    var nb = E.neighbors(state, human);
    if (nb.length === 2) {
      return 'Neighbors: left ' + onlinePlayerLabel(state.players[nb[0]]) + ', right ' + onlinePlayerLabel(state.players[nb[1]]) + '.';
    }
    if (nb.length === 1) {
      return 'Neighbour: ' + onlinePlayerLabel(state.players[nb[0]]) + '.';
    }
    return '';
  }

  function render() {
    if (!state) return;
    var p = state.players[human];

    if (el.turnHeading) el.turnHeading.textContent = state.phase === 'pick' ? 'Hand draft' : 'Turn state';

    if (el.orderInfo) {
      if (state.phase === 'main') {
        el.orderInfo.hidden = false;
        el.orderInfo.textContent = orderInfoText();
      } else {
        el.orderInfo.hidden = true;
        el.orderInfo.textContent = '';
      }
    }

    if (el.neighborsInfo) {
      if (state.phase === 'main') {
        el.neighborsInfo.hidden = false;
        el.neighborsInfo.textContent = neighborsInfoText();
      } else {
        el.neighborsInfo.hidden = true;
        el.neighborsInfo.textContent = '';
      }
    }

    el.table.innerHTML = '';

    
    var startSeat = state.startSeat === undefined ? 0 : state.startSeat;
    var ordered = state.players.slice().sort(function (a, b) {
      var da = (a.idx - startSeat + state.players.length) % state.players.length;
      var db = (b.idx - startSeat + state.players.length) % state.players.length;
      return da - db;
    });

    ordered.forEach(function (q) {
      var tr = document.createElement('tr');
      if (!q.alive) {
        tr.innerHTML =
          '<td>' + q.name + (q.idx === human ? ' (you)' : '') + '</td>' +
          '<td>' + D.WORLDS[q.world] + '</td>' +
          '<td>—</td><td>' + DEAD_LABEL + '</td><td>—</td><td>—</td><td>—</td><td>—</td><td>—</td>';
      } else {
        tr.innerHTML =
          '<td>' + q.name + (q.idx === human ? ' (you)' : '') + '</td>' +
          '<td>' + D.WORLDS[q.world] + '</td>' +
          '<td>' + q.dmg + '</td>' +
          '<td>' + q.hp + ' of ' + q.maxHp + '</td>' +
          '<td>' + q.mental + ' of ' + q.maxMental + '</td>' +
          '<td>' + q.mana + ' of ' + q.maxMana + '</td>' +
          '<td>' + q.abilities.filter(function (x) { return !x.stolen; }).length + ' of ' + q.handLimit +
            (q.abilities.some(function (x) { return x.stolen; }) ? ' + ' + q.abilities.filter(function (x) { return x.stolen; }).length + ' stolen' : '') + '</td>' +
          '<td>' + (q.shield > 0 ? q.shield : 0) + '</td>' +
          '<td>' + q.hand.length + '</td>';
      }
      if (q.idx === human) tr.className = 'you';
      makeRowReadable(tr, ['Fighter', 'World', 'Damage', 'Health', 'Mental', 'Energy', 'Abilities in hand', 'Shield', 'Artifacts']);
      if (q.idx === state.turn) tr.classList.add('current');
      el.table.appendChild(tr);

      var statesRow = document.createElement('tr');
      statesRow.className = 'state-row';
      var statesText = buffLines(q).join('; ');
      statesRow.innerHTML = '<td colspan="9">States: ' + statesText + '</td>';
      makeRowReadable(statesRow, null, q.name + (q.idx === human ? ' (you)' : '') + '. States: ' + statesText + '.');
      el.table.appendChild(statesRow);
    });

    renderPools();
    renderVisualBoard();
    if (visualMode) renderVisualHand();
  }

  

  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }

  function applyVisualMode() {
    if (document.body) document.body.classList.toggle('visual-mode', visualMode);
    if (el.versionSighted) el.versionSighted.setAttribute('aria-pressed', visualMode ? 'true' : 'false');
    if (el.versionBlind) el.versionBlind.setAttribute('aria-pressed', visualMode ? 'false' : 'true');
    if (el.visualBoard) el.visualBoard.hidden = !visualMode;
    if (el.visualHand) el.visualHand.hidden = !visualMode;
    if (visualMode) renderVisualCharacters();
    syncVisualStartUI();
    renderVisualPassive();
    if (!visualMode) closeLegend();
  }

  function closeLegend() {
    if (el.legendPanel) el.legendPanel.hidden = true;
    if (el.legendToggle) el.legendToggle.setAttribute('aria-expanded', 'false');
  }

  function toggleLegend() {
    if (!el.legendPanel) return;
    var open = el.legendPanel.hidden;
    el.legendPanel.hidden = !open;
    if (el.legendToggle) el.legendToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function setVisualMode(on) {
    visualMode = !!on;
    visualTargetMode = null;
    visualHandOpen = null;
    visualPassiveSeat = null;
    if (!visualMode) {
      settingsOpen = false;
      settingsDraft = null;
      hotkeysOpen = false;
      startLegendOpen = false;
    }
    applyVisualMode();
    try {
      var url = new URL(location.href);
      if (visualMode) url.searchParams.set('view', 'visual');
      else url.searchParams.delete('view');
      history.replaceState(null, '', url.pathname + (url.search ? url.search : '') + url.hash);
    } catch (e) {  }
    if (state) {
      render();
      if (state.phase === 'pick') renderDraft();
      else renderActions();
    }
  }

  function visualCardCost(ability) {
    return ability.modes ? Math.min.apply(null, ability.modes.map(function (m) { return m.cost; })) : ability.cost;
  }

  function visualArtifactCost(p, art) {
    var price = art.world === p.world ? 0 : art.cost;
    if (state.freeArtifacts) price = 0;
    if (p.antiArtifacts) price = Math.max(0, price - 2);
    if (p.charId === 'omnis' && price > 0) price = Math.max(0, price - 1);
    if (p.charId === 'hrom' && p.shield > 0 && price > 0) price = Math.max(0, price - 1);
    return price;
  }

  function canUseVisualCards() {
    if (!state || state.phase !== 'main' || !currentTurnMine() || step || visualTargetMode || hasPendingChoice()) return false;
    var p = state.players[human];
    if (p && p.antiChoicePending) return false;
    if (p && p.tauntDamage > 0 && p.forceAttack !== null && p.forceAttack !== undefined && p.forceAttack >= 0) return false;
    return true;
  }

  function selectVisualTarget(idx) {
    if (!visualTargetMode || visualTargetMode.targets.indexOf(idx) < 0) return;
    var mode = visualTargetMode;
    visualTargetMode = null;
    renderVisualBoard();
    if (typeof mode.onPick === 'function') mode.onPick(idx);
  }

  function cancelVisualTargeting() {
    if (!visualTargetMode) return;
    var mode = visualTargetMode;
    visualTargetMode = null;
    renderVisualBoard();
    if (mode && typeof mode.onCancel === 'function') {
      mode.onCancel();
      return;
    }
    renderActions();
  }

  function startVisualTargeting(kind, options, prompt, onCancel) {
    var byIdx = {};
    options.forEach(function (o) { byIdx[o.idx] = o; });
    visualTargetMode = {
      kind: kind,
      targets: options.map(function (o) { return o.idx; }),
      options: options,
      prompt: prompt,
      onCancel: onCancel,
      onPick: function (idx) {
        var o = byIdx[idx];
        if (o && typeof o.run === 'function') o.run();
      }
    };
    renderVisualBoard();
    renderActions();
  }

  function toggleVisualHand(kind) {
    if (!visualMode || !state || state.phase !== 'main') return;
    visualHandOpen = visualHandOpen === kind ? null : kind;
    renderVisualHand();
    if (visualHandOpen && el.visualHand) {
      try { el.visualHand.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {}
    }
  }

  function passiveAttackDamageBonus(q) {
    var bonus = 0;
    if (q.charId === 'borya') {
      var missingEnergy = Math.max(0, q.maxMana - q.mana);
      if (missingEnergy >= 4) bonus += 2;
      else if (missingEnergy >= 2) bonus += 1;
    }
    if (q.charId === 'grigori' && q.hand.length >= 3) bonus += 1;
    if (q.charId === 'grog' && q.hp <= 9) bonus += 1;
    return bonus;
  }

  function passiveHealingBonus(q) {
    var bonus = 0;
    if (q.charId === 'grog' && q.hp <= 12) bonus += 1;
    if (q.charId === 'grigori' && q.hand.length >= 4) bonus += 1;
    return bonus;
  }

  function passiveIncomingDamageDelta(q) {
    if (q.charId === 'borya') {
      var missingEnergy = Math.max(0, q.maxMana - q.mana);
      if (missingEnergy >= 4) return 1;
    }
    return 0;
  }

  function visualEffectiveDamage(q) {
    return q.dmg + passiveAttackDamageBonus(q);
  }

  function signedNumber(n) {
    return n > 0 ? '+' + n : String(n);
  }

  function shieldSourceText(q) {
    if (!q.shield || !q.shieldCards || !q.shieldCards.length) return '';
    var names = [];
    q.shieldCards.forEach(function (c) {
      if (c && c.value > 0 && c.source) names.push(c.source);
    });
    if (!names.length) return '';
    return 'Shield: ' + names.join(' + ') + ' = ' + q.shield + ' of ' + q.shieldCap;
  }

  function visualSeatLabel(q) {
    var abilityCount = q.abilities.filter(function (x) { return !x.stolen; }).length;
    var statuses = statusItems(q).map(function (s) { return s.text; }).join(', ');
    return (q.nick ? q.nick + ', ' + q.name : q.name) + (q.idx === human ? ' (you)' : '') + '. ' + D.WORLDS[q.world] + '. ' +
      'Health ' + q.hp + ' of ' + q.maxHp + '. ' +
      'Mental ' + q.mental + ' of ' + q.maxMental + '. ' +
      'Energy ' + q.mana + ' of ' + q.maxMana + '. ' +
      'Shield ' + q.shield + '. ' +
      'Damage ' + visualEffectiveDamage(q) + '. ' +
      'Abilities in hand: ' + abilityCount + '. ' +
      'Artifacts in hand' + ': ' + q.hand.length + '. ' +
      'States: ' + statuses + '.';
  }

  function speakVisualHover(text) {
    if (!el.visualBoardAnnounce || !text) return;
    var now = Date.now();
    if (text === lastVisualHoverText && now - lastVisualHoverAt < 500) return;
    lastVisualHoverText = text;
    lastVisualHoverAt = now;
    if (visualHoverTimer) clearTimeout(visualHoverTimer);
    el.visualBoardAnnounce.textContent = '';
    visualHoverTimer = setTimeout(function () {
      el.visualBoardAnnounce.textContent = text;
    }, 40);
  }

  function handleVisualBoardHover(e) {
    if (!visualMode || !state) return;
    var node = e.target && e.target.closest
      ? e.target.closest('.table-deck, .table-discard, .table-round, .table-turn, .table-pools > span, .table-pools, .seat-name, .seat-world, .seat-stats > span, .status-chip, .seat-passive, .seat')
      : null;
    if (!node) return;
    if (e.relatedTarget && node.contains(e.relatedTarget)) return;
    var text = node.getAttribute('aria-label') || node.getAttribute('title') || node.textContent;
    text = (text || '').replace(/\s+/g, ' ').trim();
    speakVisualHover(text);
  }

  function renderVisualPassive() {
    if (!el.visualSeats) return;
    Array.prototype.forEach.call(el.visualSeats.querySelectorAll('.seat-passive'), function (btn) {
      btn.setAttribute('aria-expanded', Number(btn.getAttribute('data-seat')) === visualPassiveSeat ? 'true' : 'false');
    });
    Array.prototype.forEach.call(el.visualSeats.querySelectorAll('.seat-passive-popover'), function (pop) {
      pop.hidden = true;
      pop.innerHTML = '';
    });
    Array.prototype.forEach.call(el.visualSeats.querySelectorAll('.seat'), function (seat) {
      seat.classList.toggle('passive-open', Number(seat.getAttribute('data-seat')) === visualPassiveSeat);
    });
    if (!visualMode || visualPassiveSeat === null || !state || !state.players[visualPassiveSeat]) return;
    var q = state.players[visualPassiveSeat];
    var def = characterDefById(q.charId);
    if (!def) return;
    var seat = el.visualSeats.querySelector('.seat[data-seat="' + visualPassiveSeat + '"]');
    var pop = seat ? seat.querySelector('.seat-passive-popover') : null;
    if (!pop) return;
    var passiveCloseLabel = 'Close';
    pop.innerHTML =
      '<div class="hand-panel-head"><h4>' + escapeHtml('Passive ability: ' + q.name) + '</h4>' +
      '<button type="button" class="hand-close visual-passive-close">' + passiveCloseLabel + '</button></div>' +
      '<p class="visual-passive-text">' + escapeHtml(def.passive) + '</p>';
    pop.hidden = false;
    var closeBtn = pop.querySelector('.visual-passive-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        closeVisualPassive();
      });
    }
  }

  function openVisualPassive(idx) {
    if (!visualMode || !state) return;
    var q = state.players[idx];
    var def = q ? characterDefById(q.charId) : null;
    if (!def) return;
    if (visualPassiveSeat === idx) {
      closeVisualPassive();
      return;
    }
    visualPassiveSeat = idx;
    renderVisualPassive();
    say('Passive ability: ' + q.name + '. ' + def.passive);
    var seat = el.visualSeats.querySelector('.seat[data-seat="' + idx + '"]');
    var closeBtn = seat ? seat.querySelector('.visual-passive-close') : null;
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function closeVisualPassive() {
    if (visualPassiveSeat === null) return;
    var idx = visualPassiveSeat;
    visualPassiveSeat = null;
    renderVisualPassive();
    var btn = el.visualSeats ? el.visualSeats.querySelector('.seat-passive[data-seat="' + idx + '"]') : null;
    if (btn) btn.focus({ preventScroll: true });
  }

  function renderVisualBoard() {
    if (!el.visualBoard) return;
    el.visualBoard.hidden = !visualMode;
    if (!visualMode) {
      renderVisualPassive();
      return;
    }
    if (!state) {
      el.visualSeats.innerHTML = '';
      el.visualCenter.innerHTML = '';
      renderVisualPassive();
      return;
    }

    var n = state.players.length;
    var current = state.players[state.turn];
    var centerText = '';
    if (E.isOver(state)) {
      centerText = 'The fight is over.';
    } else if (state.phase === 'pick') {
      centerText = 'Hand draft.';
    } else {
      centerText = state.turn === human ? 'Your turn' : 'Turn: ' + current.name;
    }
    var roundLabel = 'Round ';
    var deckLabel = 'Artifact deck: ';
    var discardLabel = 'Artifact discard: ';
    var artifactDiscardTotal = state.oldDiscard.length + state.newDiscard.length;
    var visualYou = 'YOU';
    var visualTurn = 'turn';
    var visualDead = 'Out';
    var seatHealthLabel = 'Health ';
    var seatMentalLabel = 'Mental ';
    var seatEnergyLabel = 'Energy ';
    var seatShieldLabel = 'Shield ';
    var seatDamageLabel = 'Damage ';
    var ownPools = '';
    if (state.players[human]) {
      var own = state.players[human];
      ownPools = '<div class="table-pools">' +
        '<span>' + 'Fresh pool' + ': ' + own.pool.length + '</span>' +
        '<span>' + 'Old discard' + ': ' + own.oldDiscard.length + '</span>' +
        '<span>' + 'New discard' + ': ' + own.newDiscard.length + '</span>' +
        '</div>';
    }
    el.visualCenter.innerHTML =
      '<div class="table-round">' + roundLabel + state.round + '</div>' +
      '<div class="table-turn">' + escapeHtml(centerText) + '</div>' +
      '<div class="table-deck">' + deckLabel + state.deck.length + '</div>' +
      '<div class="table-discard">' + discardLabel + artifactDiscardTotal + '</div>' +
      ownPools;

    var nb = human < 0 ? [] : E.neighbors(state, human);
    var html = '';
    el.visualBoard.classList.toggle('visual-targeting', !!visualTargetMode);
    state.players.forEach(function (q) {
      var rel = (q.idx - human + n) % n;
      var angle = (90 - rel * (360 / n)) * Math.PI / 180;
      var x = 50 + 39 * Math.cos(angle);
      var y = 50 + 34 * Math.sin(angle);
      var hpPct = q.maxHp ? Math.max(0, Math.min(100, Math.round(q.hp / q.maxHp * 100))) : 0;
      var statusHtml = q.alive
        ? statusItems(q).map(function (s) {
            return '<span class="status-chip status-' + s.tone + '">' + escapeHtml(s.text) + '</span>';
          }).join('')
        : '<span class="status-chip status-neutral">' + escapeHtml(visualDead) + '</span>';
      var classes = ['seat', 'world-' + q.world];
      if (q.idx === human) classes.push('you');
      if (q.idx === state.turn) classes.push('current');
      if (!q.alive) classes.push('dead');
      if (nb.indexOf(q.idx) >= 0) classes.push('neighbor');
      if (visualPassiveSeat === q.idx) classes.push('passive-open');
      var targetable = visualTargetMode && visualTargetMode.targets.indexOf(q.idx) >= 0;
      if (targetable) classes.push('targetable');
      var badge = '';
      if (q.idx === human) badge += '<span class="seat-badge you-badge">' + visualYou + '</span>';
      if (q.idx === state.turn && q.alive) badge += '<span class="seat-badge turn-badge">' + visualTurn + '</span>';
      var abilityCount = q.abilities.filter(function (x) { return !x.stolen; }).length;
      var passiveDef = characterDefById(q.charId);
      var passiveLabel = 'Passive ability: ' + q.name + (passiveDef ? '. ' + passiveDef.passive : '');
      var myPiles = q.idx === human;
      var abilityOff = !myPiles || abilityCount === 0;
      var artifactOff = !myPiles || q.hand.length === 0;
      var abilityKey = myPiles ? '<span class="mini-key">A</span>' : '';
      var artifactKey = myPiles ? '<span class="mini-key">D</span>' : '';
      var passiveButtonLabel = 'P.A.';
      html += '<div class="' + classes.join(' ') + '" role="group" aria-label="' + escapeHtml(visualSeatLabel(q)) + '" data-seat="' + q.idx + '" style="--x:' + x.toFixed(2) + '%;--y:' + y.toFixed(2) + '%">' +
        '<div class="seat-piles">' +
          '<button type="button" class="mini-pile ability-pile" data-pile="abilities" data-seat="' + q.idx + '" aria-label="' + escapeHtml('Abilities in hand' + ': ' + abilityCount) + '"' + (abilityOff ? ' disabled' : '') + '>' +
            '<span class="mini-deck ability-deck"><span class="mini-deck-icon" aria-hidden="true">🃏</span></span><span class="mini-count">' + abilityCount + '</span>' + abilityKey +
          '</button>' +
          '<button type="button" class="mini-pile artifact-pile" data-pile="artifacts" data-seat="' + q.idx + '" aria-label="' + escapeHtml('Artifacts in hand' + ': ' + q.hand.length) + '"' + (artifactOff ? ' disabled' : '') + '>' +
            '<span class="mini-deck artifact-deck"><span class="mini-deck-icon" aria-hidden="true">🎒</span></span><span class="mini-count">' + q.hand.length + '</span>' + artifactKey +
          '</button>' +
        '</div>' +
        '<div class="seat-head"><span class="seat-name">' + escapeHtml(q.name) + '</span>' +
          (q.nick ? '<span class="seat-player">' + escapeHtml(q.nick) + '</span>' : '') + badge + '</div>' +
        '<div class="seat-passive-popover" id="seat-passive-' + q.idx + '" hidden></div>' +
        '<div class="seat-world">' + escapeHtml(D.WORLDS[q.world]) + '</div>' +
        '<button type="button" class="seat-passive" data-seat="' + q.idx + '" aria-label="' + escapeHtml(passiveLabel) + '" aria-controls="seat-passive-' + q.idx + '" aria-expanded="' + (visualPassiveSeat === q.idx ? 'true' : 'false') + '" title="' + escapeHtml(passiveLabel) + '">' + passiveButtonLabel + '</button>' +
        '<div class="seat-stats">' +
          '<span aria-label="' + escapeHtml(seatHealthLabel + q.hp) + '"><span aria-hidden="true">❤</span><span class="visually-hidden">' + seatHealthLabel + '</span>' + q.hp + '</span>' +
          '<span aria-label="' + escapeHtml(seatMentalLabel + q.mental) + '"><span aria-hidden="true">🧠</span><span class="visually-hidden">' + seatMentalLabel + '</span>' + q.mental + '</span>' +
          '<span aria-label="' + escapeHtml(seatEnergyLabel + q.mana) + '"><span aria-hidden="true">⚡</span><span class="visually-hidden">' + seatEnergyLabel + '</span>' + q.mana + '</span>' +
          '<span aria-label="' + escapeHtml(seatShieldLabel + q.shield) + '"><span aria-hidden="true">🛡️</span><span class="visually-hidden">' + seatShieldLabel + '</span>' + q.shield + '</span>' +
          '<span aria-label="' + escapeHtml(seatDamageLabel + visualEffectiveDamage(q)) + '"><span aria-hidden="true">💥</span><span class="visually-hidden">' + seatDamageLabel + '</span>' + visualEffectiveDamage(q) + '</span>' +
        '</div>' +
        '<div class="seat-hpbar"><span style="width:' + hpPct + '%"></span></div>' +
        '<div class="seat-status">' + statusHtml + '</div>' +
        (q.alive ? '' : '<div class="seat-dead">' + visualDead + '</div>') +
        '</div>';
    });
    el.visualSeats.innerHTML = html;

    Array.prototype.forEach.call(el.visualSeats.querySelectorAll('.mini-pile'), function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (btn.disabled) return;
        var kind = btn.getAttribute('data-pile');
        if (kind) toggleVisualHand(kind);
      });
    });
    Array.prototype.forEach.call(el.visualSeats.querySelectorAll('.seat-passive'), function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        openVisualPassive(Number(btn.getAttribute('data-seat')));
      });
    });
    Array.prototype.forEach.call(el.visualSeats.querySelectorAll('.seat.targetable'), function (seat) {
      seat.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('.mini-pile')) return;
        if (e.target.closest && e.target.closest('.seat-passive')) return;
        if (e.target.closest && e.target.closest('.seat-passive-popover')) return;
        selectVisualTarget(Number(seat.getAttribute('data-seat')));
      });
    });
    renderVisualPassive();
  }

  function renderVisualHand() {
    if (!el.visualHand || !visualMode || !state) return;
    el.visualHand.innerHTML = '';
    el.visualHand.classList.remove('hand-panel');
    if (spectator) return;
    var energyCostLabel = 'Energy ';
    var mentalCostLabel = 'Mental ';

    if (state.phase === 'pick') {
      var picker = human >= 0 ? state.players[human] : null;
      if (!picker || draftRemaining(picker) <= 0) {
        var waiting = document.createElement('p');
        waiting.className = 'hand-hint';
        waiting.textContent = (!picker || spectator)
          ? 'Players are choosing abilities.'
          : 'You have chosen your hand. Waiting for the other players.';
        el.visualHand.appendChild(waiting);
        return;
      }
      var options = E.pickOptions(state, human);
      var draftRow = document.createElement('div');
      draftRow.className = 'cards-row';
      options.forEach(function (ab, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'game-card pool';
        b.innerHTML = '<span class="card-cost"><span aria-hidden="true">⚡</span><span class="visually-hidden">' + energyCostLabel + '</span>' + visualCardCost(ab) + '</span>' +
          '<span class="card-name">' + escapeHtml(ab.name) + '</span>' +
          '<span class="card-desc">' + escapeHtml(digits(ab.desc || '')) + '</span>';
        b.addEventListener('click', function () { pickCard(i); });
        draftRow.appendChild(b);
      });
      el.visualHand.appendChild(draftRow);
      if (picks.length && !onlineMode) {
        var undo = document.createElement('button');
        undo.type = 'button';
        undo.className = 'visual-undo';
        var lastAb = E.abilityById(picks[picks.length - 1]);
        undo.textContent = 'Undo last pick' + (lastAb ? ': ' + lastAb.name : '');
        undo.addEventListener('click', undoLastPick);
        el.visualHand.appendChild(undo);
      }
      return;
    }

    if (!visualHandOpen) return;
    el.visualHand.classList.add('hand-panel');
    var p = state.players[human];
    var usable = canUseVisualCards();

    var panelHead = document.createElement('div');
    panelHead.className = 'hand-panel-head';
    var panelTitle = document.createElement('h4');
    panelTitle.textContent = visualHandOpen === 'abilities' ? 'Abilities in hand' : 'Artifacts';
    var panelClose = document.createElement('button');
    panelClose.type = 'button';
    panelClose.className = 'hand-close';
    panelClose.textContent = 'Close';
    panelClose.addEventListener('click', function () { visualHandOpen = null; renderVisualHand(); });
    panelHead.appendChild(panelTitle);
    panelHead.appendChild(panelClose);
    el.visualHand.appendChild(panelHead);

    if (visualHandOpen === 'abilities' && p.abilities.length) {
      var rowAb = document.createElement('div');
      rowAb.className = 'cards-row';
      var stolenMark = ' stolen';
      p.abilities.forEach(function (ab, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'game-card ability' + (usable ? '' : ' unavailable');
        b.disabled = !usable;
        b.innerHTML = '<span class="card-cost"><span aria-hidden="true">⚡</span><span class="visually-hidden">' + energyCostLabel + '</span>' + visualCardCost(ab) + '</span>' +
          '<span class="card-name">' + escapeHtml(ab.name) + (ab.stolen ? stolenMark : '') + '</span>' +
          '<span class="card-desc">' + escapeHtml(digits(ab.desc || '')) + '</span>';
        b.addEventListener('click', function () {
          if (!canUseVisualCards()) return;
          pickAbilityTarget(ab, i);
        });
        rowAb.appendChild(b);
      });
      el.visualHand.appendChild(rowAb);
    }

    if (visualHandOpen === 'artifacts' && p.hand.length) {
      var rowArt = document.createElement('div');
      rowArt.className = 'cards-row';
      var swapLabel = 'Exchange';
      p.hand.forEach(function (id, i) {
        var art = E.artifactById(id);
        var div = document.createElement('div');
        div.className = 'game-card artifact' + (usable ? '' : ' unavailable');
        div.innerHTML = '<button type="button" class="card-main"' + (usable ? '' : ' disabled') + '>' +
          '<span class="card-cost"><span aria-hidden="true">🧠</span><span class="visually-hidden">' + mentalCostLabel + '</span>' + visualArtifactCost(p, art) + '</span>' +
          '<span class="card-name">' + escapeHtml(art.name) + '</span>' +
          '<span class="card-desc">' + escapeHtml(digits(art.desc || '')) + '</span>' +
          '</button>' +
          '<button type="button" class="card-swap"' + (usable ? '' : ' disabled') + '>' + swapLabel + '</button>';
        div.querySelector('.card-main').addEventListener('click', function () {
          if (!canUseVisualCards()) return;
          pickArtifactTarget(art, i);
        });
        div.querySelector('.card-swap').addEventListener('click', function () {
          if (!canUseVisualCards()) return;
          pickExchangeMode(i);
        });
        rowArt.appendChild(div);
      });
      el.visualHand.appendChild(rowArt);
    }
  }

  
  function statusItems(q) {
    if (!q.alive) return [{ text: 'Out', tone: 'neutral' }];

    var list = [];
    function add(text, tone) { list.push({ text: text, tone: tone || 'neutral' }); }

    if (q.shield > 0) {
      var shieldText = shieldSourceText(q);
      add(shieldText || ('shield ' + q.shield + ' of ' + q.shieldCap), 'good');
    }
    if (q.retal > 0) add('drunken barrier: a directed attack against you deals ' + q.retal + ' damage', 'good');
    if (q.buff > 0) add('damage +' + q.buff, 'good');
    if (q.buffAll > 0) add('damage +' + q.buffAll + ' to everyone', 'good');
    var passiveDmg = passiveAttackDamageBonus(q);
    if (passiveDmg > 0) add('Passive: normal attack damage ' + signedNumber(passiveDmg), 'good');
    var passiveHeal = passiveHealingBonus(q);
    if (passiveHeal > 0) add('Passive: healing ' + signedNumber(passiveHeal), 'good');
    var passiveIncoming = passiveIncomingDamageDelta(q);
    if (passiveIncoming !== 0) add('Passive: incoming damage ' + signedNumber(passiveIncoming), passiveIncoming > 0 ? 'bad' : 'good');
    if (q.reduce > 0) add('incoming damage reduced by ' + q.reduce, 'good');
    if (q.weakened > 0) add('hits weaker by ' + q.weakened, 'bad');
    if (q.dot > 0) add('delayed damage ' + q.dot, 'bad');
    if (q.marked > 0) add('contract mark: heals the attacker for ' + q.marked +
      (q.markOwner !== null && q.markOwner !== undefined ? ' (applied by ' + state.players[q.markOwner].name + ')' : ''), 'bad');
    if (q.auditBonus > 0) add('system audit: damage from ' +
      (q.auditOwner !== null && q.auditOwner !== undefined ? state.players[q.auditOwner].name : 'Mirai') + ' +' + q.auditBonus, 'bad');
    if (q.scanOwner !== null && q.scanOwner !== undefined && state.players[q.scanOwner] && state.players[q.scanOwner].alive) add('analytical scan (applied by ' + state.players[q.scanOwner].name + ')', 'bad');
    if (q.scanBonusTarget !== null && q.scanBonusTarget !== undefined) add('bonus action against ' + state.players[q.scanBonusTarget].name, 'good');
    if (q.antiPending) add('anti-sandwich: a buff can be chosen on your next turn', 'good');
    if (q.antiChoicePending) add('anti-sandwich: choose a buff', 'good');
    if (q.antiDamage > 0) add('anti-sandwich: damage +' + q.antiDamage + ' this turn', 'good');
    if (q.antiArtifacts) add('anti-sandwich: take 2 artifacts, artifacts cost 2 mental less this turn', 'good');
    if (q.skipNext > 0) add('will skip the next turn', 'bad');
    if (q.noAttack > 0) add('basic attacks banned' + (q.noAttackBy ? ' — ' + q.noAttackBy : ''), 'bad');
    if (q.noAttackAt !== null && q.noAttackAt !== undefined) add('cannot attack with a normal attack: ' + state.players[q.noAttackAt].acc, 'bad');
    if (q.noAbilityAt !== null && q.noAbilityAt !== undefined) add('cannot use abilities against ' + state.players[q.noAbilityAt].gen, 'bad');
    if (q.noAbilities > 0) add('abilities banned' + (q.noAbilitiesBy ? ' — ' + q.noAbilitiesBy : ''), 'bad');
    if (q.noArtifacts > 0 || q.noTakeArtifacts > 0) {
      var naParts = [];
      if (q.noArtifacts > 0) naParts.push('cannot use artifacts');
      if (q.noTakeArtifacts > 0) naParts.push('cannot take artifacts from the deck');
      var naSrc = q.noArtifactsBy || q.noTakeArtifactsBy || '';
      add((naSrc || 'sanctions') + ': ' + naParts.join(', '), 'bad');
    }
    if (q.tax > 0) add('cards cost more by ' + q.tax, 'bad');
    if (state.forbidAbilityMin || state.forbidArtifactMin) add('restrictive decree: cannot play abilities costing ' + (state.forbidAbilityMin || 0) + ' or artifacts costing ' + (state.forbidArtifactMin || 0) + ' or more', 'bad');
    if (q.blockNext > 0) add('all of the next incoming damage is blocked until your next turn', 'good');
    if (q.mutated) add('mutation: deals and takes 2 less', 'mixed');
    if (q.smoke) add('smoke bomb: cannot be hit by basic attacks or abilities', 'good');
    if (q.extraActions > 0) add('extra actions: ' + q.extraActions, 'good');

    if (q.forceAttack !== null && q.forceAttack !== undefined) {
      var forced = q.forceAttack >= 0 ? state.players[q.forceAttack].name : 'a neighbour';
      var notPart = (q.forceNot !== null && q.forceNot !== undefined)
        ? ', but not ' + state.players[q.forceNot].name
        : '';
      var tauntPart = q.tauntDamage > 0 ? ', will take ' + q.tauntDamage + ' ' + damageWord(q.tauntDamage) + ' for the strike' : '';
      add('must attack ' + forced + notPart + tauntPart, 'bad');
    }

    if (q.restrictArmed && q.restrictTarget !== null) {
      add('cannot hit ' + state.players[q.restrictTarget].acc, 'bad');
    }

    if (q.noTargetIdx !== null && q.noTargetIdx !== undefined) {
      add('cannot deal directed damage to ' + state.players[q.noTargetIdx].name + ' (gravity trap)', 'bad');
    }

    return list.length ? list : [{ text: 'no effects', tone: 'neutral' }];
  }

  function buffLines(q) {
    return statusItems(q).map(function (s) { return s.text; });
  }

  function renderPools() {
    if (!el.poolsBody) return;
    el.poolsBody.innerHTML = '';

    state.players.forEach(function (q) {
      var tr = document.createElement('tr');
      tr.innerHTML = '<td>' + q.name + (q.idx === human ? ' (you)' : '') + '</td>' +
        '<td>' + q.abilities.length + '</td>' +
        '<td>' + q.pool.length + '</td>' +
        '<td>' + q.oldDiscard.length + '</td>' +
        '<td>' + q.newDiscard.length + '</td>';
      makeRowReadable(tr, ['Fighter', 'In hand', 'Fresh pool', 'Old discard', 'New discard']);
      el.poolsBody.appendChild(tr);
    });

    if (!el.poolsMine) return;
    var me = state.players[human];
    if (!me) {
      el.poolsMine.textContent = 'You are a spectator. You are watching the game.';
      return;
    }
    var names = function (arr) {
      return arr.length ? arr.map(function (a) { return a.name; }).join(', ') : 'empty';
    };
    var returnNow = 'nothing';
    if (me.pool.length) returnNow = me.pool[me.pool.length - 1].name + ' (fresh pool)';
    else if (me.oldDiscard.length) returnNow = me.oldDiscard[me.oldDiscard.length - 1].name + ' (old discard)';
    el.poolsMine.textContent = 'Your abilities. In hand: ' + names(me.abilities) +
      '. Fresh pool: ' + names(me.pool) +
      '. Old discard: ' + names(me.oldDiscard) +
      '. New discard: ' + names(me.newDiscard) + ' (' + me.newDiscard.length + ' of 8)' +
      ' — nothing can be returned from it by exchange; when all 8 are collected, they move to the old discard. Exchange will now return: ' + returnNow + '.';
  }

  function renderBuffs() {
    if (!el.buffs) return;
    el.buffs.innerHTML = '';
    state.players.forEach(function (q) {
      var tr = document.createElement('tr');
      tr.innerHTML = '<td>' + q.name + (q.idx === human ? ' (you)' : '') + '</td>' +
        '<td>' + buffLines(q).join('; ') + '</td>';
      makeRowReadable(tr, ['Fighter', 'States']);
      el.buffs.appendChild(tr);
    });
  }

  function statusSummary() {
    if (spectator || !state.players[human]) {
      var sParts = ['You are a spectator.'];
      sParts.push('In the game: ' + state.players.map(function (q) {
        return q.alive ? onlinePlayerLabel(q) + ', ' + q.hp + ' ' + healthWord(q.hp) : onlinePlayerLabel(q) + ', ' + 'Out';
      }).join('; ') + '.');
      if (E.isOver(state)) {
        sParts.push(state.winner === null ? 'Game over, a draw.' : 'Game over, winner: ' + onlinePlayerLabel(state.players[state.winner]) + '.');
      } else {
        sParts.push('Current turn: ' + onlinePlayerLabel(state.players[state.turn]) + '.');
      }
      say(sParts.join(' '));
      return;
    }
    var p = state.players[human];
    var parts = [];
    parts.push('You: health ' + p.hp + ' of ' + p.maxHp + ', mental ' + p.mental + ' of ' + p.maxMental +
      ', energy ' + p.mana + ' of ' + p.maxMana + (p.shield > 0 ? ', shield ' + p.shield : ''));
    parts.push('Opponents: ' + state.players.filter(function (q) { return q.idx !== human; })
      .map(function (q) { return q.alive ? q.name + ' ' + q.hp : q.name + ' is out'; }).join(', '));
    var nbS = E.neighbors(state, human);
    if (nbS.length === 2) {
      parts.push('Neighbors: left ' + state.players[nbS[0]].name + ', right ' + state.players[nbS[1]].name);
    }
    parts.push('A normal attack deals ' + p.dmg + ' damage');
    var myDef = currentCharacterDef();
    parts.push('Your passive: ' + (myDef ? myDef.passive : ''));
    parts.push('Abilities in hand: ' + (p.abilities.length ? p.abilities.map(function (a) { return a.name; }).join(', ') : 'empty'));
    parts.push('Abilities by pile: fresh pool ' + p.pool.length + ', old discard ' + p.oldDiscard.length +
      ', new discard ' + p.newDiscard.length + '. Exchange returns from the fresh pool, and when it is empty from the old discard; the new discard cannot be used');
    parts.push('Artifacts: ' + (p.hand.length ? p.hand.map(function (id) { return E.artifactById(id).name; }).join(', ') : 'none'));
    say(parts.join('. '));
  }

  

  function currentTurnMine() {
    if (!state || E.isOver(state) || spectator) return false;
    
    if (state.phase === 'pick') {
      var me = state.players[human];
      return !!me && draftRemaining(me) > 0;
    }
    return onlineMode ? onlineActive === human : state.turn === human;
  }

  function actionsFor(p) {
    var list = [];
    var nb = E.neighbors(state, p.idx);
    if (p.noAttack > 0) {
      list.push({
        id: 'attack',
        label: 'Cannot attack: basic attacks are banned',
        disabled: true,
        kind: 'attack',
        targets: []
      });
    } else {
      list.push({ id: 'attack', label: 'Attack a neighbor — ' + p.dmg + ' ' + damageWord(p.dmg) + ' (ends the turn)', disabled: nb.length === 0, kind: 'attack', targets: nb });
    }
    list.push({ id: 'ability', label: 'Ability from hand (ends turn)', disabled: p.abilities.length === 0, kind: 'ability' });
    list.push({ id: 'artifact', label: 'Use an artifact (ends turn)', disabled: p.hand.length === 0, kind: 'artifact' });
    list.push({ id: 'exchange', label: 'Restore energy or an ability. Requires an artifact', disabled: p.hand.length === 0, kind: 'exchange' });
    list.push({
      id: 'take',
      label: p.noTakeArtifacts > 0
        ? 'Cannot take an artifact: sanctions'
        : (p.tookArtifact
          ? 'An artifact was already taken this turn (one per turn)'
          : 'Take an artifact from the deck (free action, one per turn)'),
      disabled: !!p.tookArtifact || p.noTakeArtifacts > 0,
      kind: 'take'
    });
    list.push({ id: 'pass', label: 'Skip turn (ends turn)', disabled: false, kind: 'pass' });

    
    if (p.charId === 'mirai' && !p.passiveUsed.trade) {
      var othersWithCards = state.players.some(function (q) {
        return q.idx !== p.idx && q.alive && q.hand.length > 0;
      });
      list.push({
        id: 'trade',
        label: 'Trade an artifact (passive, does not end your turn)',
        disabled: !othersWithCards,
        kind: 'trade'
      });
    }

    if (p.charId === 'glyuk' && !p.abilities.some(function (ab) { return !ab.stolen; }) && !p.passiveUsed.restore) {
      list.push({
        id: 'restore',
        label: 'Return two abilities (passive, does not end your turn)',
        disabled: false,
        kind: 'restore'
      });
    }
    return list;
  }

  function visualActionsFor(p) {
    return actionsFor(p).filter(function (a) {
      return a.kind !== 'ability' && a.kind !== 'artifact';
    }).map(function (a) {
      if (a.kind !== 'attack') return a;
      var copy = {};
      for (var k in a) if (Object.prototype.hasOwnProperty.call(a, k)) copy[k] = a[k];
      copy.label = 'Attack a neighbor (ends turn)';
      return copy;
    });
  }

  function renderActions() {
    el.actions.hidden = false;
    el.options.hidden = false;
    if (visualMode) renderVisualHand();

    if (spectator) {
      el.actions.innerHTML = '';
      el.options.innerHTML = '';
      el.prompt.textContent = '';
      if (state && E.isOver(state)) {
        if (!saidOver) {
          saidOver = true;
          showResult();
        }
        el.turnInfo.textContent = 'The fight is over.';
      } else if (state) {
        el.turnInfo.textContent = 'Current turn: ' + state.players[state.turn].name + '.';
      }
      return;
    }

    if (visualMode && visualTargetMode) {
      el.actions.innerHTML = '';
      el.options.innerHTML = '';
      var targetOptions = visualTargetMode.options || [];
      targetOptions.forEach(function (o, i) {
        var targetButton = document.createElement('button');
        targetButton.type = 'button';
        targetButton.textContent = (i + 1) + '. ' + o.label;
        targetButton.addEventListener('click', function () {
          selectVisualTarget(o.idx);
        });
        el.actions.appendChild(targetButton);
      });
      var cancelVisual = document.createElement('button');
      cancelVisual.type = 'button';
      cancelVisual.textContent = 'Cancel';
      cancelVisual.addEventListener('click', cancelVisualTargeting);
      el.actions.appendChild(cancelVisual);
      el.prompt.textContent = visualTargetMode.prompt || 'Choose a target on the table. Escape — cancel.';
      var firstTargetButton = el.actions.querySelector('button');
      if (firstTargetButton) firstTargetButton.focus({ preventScroll: true });
      return;
    }

    
    var tauntP = state.players[human];
    if (tauntP && tauntP.alive && tauntP.tauntDamage > 0 &&
        tauntP.forceAttack !== null && tauntP.forceAttack !== undefined && tauntP.forceAttack >= 0) {
      var owner = state.players[tauntP.forceAttack];
      var canReach = E.neighbors(state, human).indexOf(tauntP.forceAttack) >= 0;
      if (owner && owner.alive && canReach) {
        step = null;
        el.actions.innerHTML = '';
        var onlyBtn = document.createElement('button');
        onlyBtn.type = 'button';
        var realDmg = Math.max(1, tauntP.dmg - (tauntP.weakened || 0));
        onlyBtn.textContent = 'Strike ' + owner.acc + ' — ' + realDmg + ' ' + damageWord(realDmg) +
          ', then take ' + tauntP.tauntDamage + ' ' + damageWord(tauntP.tauntDamage);
        onlyBtn.addEventListener('click', function () {
          doApply('attack', { target: tauntP.forceAttack });
        });
        el.actions.appendChild(onlyBtn);
        el.prompt.textContent = 'Roar: only a strike on the bully.';
        return;
      }
    }

    
    if (step && state && !E.isOver(state) && currentTurnMine()) {
      renderStepPanel();
      return;
    }

    el.actions.innerHTML = '';
    el.options.innerHTML = '';
    el.prompt.textContent = '';

    if (E.isOver(state)) {
      if (!saidOver) {
        saidOver = true;
        clearSave();
        showResult();
      }
      el.turnInfo.textContent = 'The fight is over.';
      return;
    }

    if (!currentTurnMine()) {
      var who = state.players[state.turn].name;
      el.turnInfo.textContent = 'Current turn: ' + who + '. Your turn comes after them.';
      return;
    }

    var p = state.players[human];
    var list = visualMode ? visualActionsFor(p) : actionsFor(p);
    list.forEach(function (a, i) {
      if (visualMode && (a.kind === 'ability' || a.kind === 'artifact')) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = (i + 1) + '. ' + a.label;
      b.disabled = a.disabled;
      b.addEventListener('click', function () { chooseAction(a); });
      el.actions.appendChild(b);
    });

    var first = el.actions.querySelector('button:not([disabled])');
    if (first) first.focus({ preventScroll: true });

    el.turnInfo.textContent = 'Your turn. A normal attack deals ' + p.dmg + ' ' + damageWord(p.dmg) +
      '. A number picks an action, arrows scroll, Enter confirms.';
  }

  function clearStep() {
    step = null;
  }

  function menu(options, prompt, noBack) {
    step = { options: options, prompt: prompt, noBack: !!noBack };
    say(prompt + ' ' + options.map(function (o, i) { return (i + 1) + ', ' + o.label; }).join('. '));
    renderStepPanel();
  }

  
  function renderStepPanel() {
    el.actions.hidden = false;
    el.options.hidden = false;
    el.actions.innerHTML = '';
    el.options.innerHTML = '';
    el.prompt.textContent = step.prompt || '';
    if (visualMode) renderVisualHand();

    step.options.forEach(function (o, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = (i + 1) + '. ' + o.label;
      b.addEventListener('click', function () { optionPicked(i); });
      el.actions.appendChild(b);
    });

    if (!step.noBack) {
      var back = document.createElement('button');
      back.type = 'button';
      back.className = 'back';
      back.textContent = '0. Back to actions';
      back.addEventListener('click', function () { cancelStep(); });
      el.actions.appendChild(back);
    }

    var first = el.actions.querySelector('button');
    if (first) first.focus({ preventScroll: true });
  }

  function hasPendingChoice() {
    if (!state) return false;
    return Boolean(
      (state.pendingAbility && state.pendingAbility.actor === human) ||
      (state.pendingDeck && state.pendingDeck.actor === human) ||
      (state.pendingDiscard && state.pendingDiscard.actor === human) ||
      (state.pendingChoice && state.pendingChoice.target === human) ||
      (state.pendingSkip && state.pendingSkip.idx === human) ||
      (state.pendingPsyhoz && state.pendingPsyhoz.actor === human) ||
      (state.pendingPyanaya && state.pendingPyanaya.actor === human) ||
      (state.turn === human && state.players[human].antiChoicePending)
    );
  }

  
  function canCancelPending() {
    if (!state || !chainSnapshot) return false;
    if (state.players[human] && state.players[human].antiChoicePending) return false;
    if (state.pendingAbility && state.pendingAbility.actor === human && state.pendingAbility.chosen > 0) return false;
    if (state.pendingDeck && state.pendingDeck.actor === human && state.pendingDeck.chosen > 0) return false;
    if (state.pendingDiscard && state.pendingDiscard.chosenIndices && state.pendingDiscard.chosenIndices.length > 0) return false;
    if (state.pendingPsyhoz && state.pendingPsyhoz.actor === human &&
        state.pendingPsyhoz.total !== undefined &&
        state.pendingPsyhoz.remaining.length < state.pendingPsyhoz.total) return false;
    return true;
  }

  function rollbackChain() {
    if (!chainSnapshot) return false;
    state = JSON.parse(chainSnapshot);
    history.length = chainHistoryLen;
    chainSnapshot = null;
    step = null;
    clearTimeout(botTimer);
    saveGame();
    say('Action cancelled, nothing was spent.');
    render();
    renderActions();
    return true;
  }

  function cancelStep() {
    if (hasPendingChoice()) {
      if (canCancelPending() && rollbackChain()) return;

      
      step = null;
      say('This choice is already under way, finish it.');
      maybeStep();
      return;
    }

    step = null;
    say('Selection cancelled.');
    renderActions();
  }

  function optionPicked(i) {
    if (!step) return;
    var o = step.options[i];
    if (!o) return;
    var pending = step;
    clearStep();
    if (o.run) o.run();
    else if (pending.after) pending.after(o);
  }

  function attackTargetChosen(t) {
    var meP = state.players[human];
    var targetP = state.players[t];
    if (meP.charId === 'zhulien' && targetP.hand.length > 0) {
      menu([
        {
          label: 'Strike — normal damage',
          run: function () { doApply('attack', { target: t }); }
        },
        {
          label: '1 damage and steal an artifact',
          run: function () { doApply('attack', { target: t, steal: true }); }
        }
      ], 'How to attack: ' + targetP.acc);
      return;
    }
    doApply('attack', { target: t });
  }

  function chooseAction(a) {
    var p = state.players[human];

    if (a.kind === 'attack') {
      var nbOrder = E.neighbors(state, human);
      var meTrap = state.players[human];
      var trapBanned = meTrap && meTrap.noTargetIdx !== null && meTrap.noTargetIdx !== undefined ? meTrap.noTargetIdx : -1;
      var attackBan = meTrap && meTrap.noAttackAtArmed && meTrap.noAttackAt !== null && meTrap.noAttackAt !== undefined
        ? meTrap.noAttackAt : -1;
      var allowedTargets = a.targets.filter(function (t) { return t !== trapBanned && t !== attackBan; });
      if (!allowedTargets.length) {
        say(attackBan >= 0 && trapBanned < 0 ? 'No one to hit: no other neighbors.' : 'Gravity trap: no one left to hit, no other neighbors.');
        renderActions();
        return;
      }
      if (visualMode) {
        var attackOptions = allowedTargets.map(function (t) {
          var side = t === nbOrder[0] ? 'left' : 'right';
          return {
            idx: t,
            label: state.players[t].name + ', ' + side + ', ' + state.players[t].hp + ' ' +
              healthWord(state.players[t].hp) + ' of ' + state.players[t].maxHp
          };
        });
        visualTargetMode = {
          kind: 'attack',
          targets: allowedTargets,
          options: attackOptions,
          prompt: 'Who to attack? Click a fighter on the table or choose with a button. Escape — cancel.',
          onPick: attackTargetChosen
        };
        renderVisualBoard();
        renderActions();
        return;
      }
      menu(allowedTargets.map(function (t) {
        var side = t === nbOrder[0] ? 'left' : 'right';
        return {
          label: state.players[t].name + ', ' + side + ', ' + state.players[t].hp + ' ' + healthWord(state.players[t].hp) + ' of ' + state.players[t].maxHp,
          run: function () { attackTargetChosen(t); }
        };
      }), 'Who to attack?');
      return;
    }

    if (a.kind === 'take') { doApply('take', {}); return; }

    if (a.kind === 'trade') {
      var candidates = state.players.filter(function (q) {
        return q.idx !== p.idx && q.alive && q.hand.length > 0;
      });
      menu(candidates.map(function (q) {
        return {
          label: q.name + ', artifacts ' + q.hand.length,
          run: function () { pickTradeGive(q.idx); }
        };
      }), 'Trade with whom?');
      return;
    }

    if (a.kind === 'restore') { doApply('restore', {}); return; }
    if (a.kind === 'pass') { doApply('pass', {}); return; }

    if (a.kind === 'ability') {
      var abilities = p.abilities.map(function (ab, i) {
        var cost = ab.modes ? Math.min.apply(null, ab.modes.map(function (m) { return m.cost; })) : ab.cost;
        var stolenMark = ab.stolen ? 'stolen: ' : '';
        return {
          label: stolenMark + ab.name + '. Costs ' + cost + ' ' + energyAcc(cost) + (ab.desc ? '. ' + digits(ab.desc) : ''),
          run: function () { pickAbilityTarget(ab, i); }
        };
      });
      menu(abilities, 'Which ability to use?');
      return;
    }

    if (a.kind === 'artifact') {
      var arts = p.hand.map(function (id, i) {
        var art = E.artifactById(id);
        var price = art.world === p.world ? 0 : art.cost;
        if (state.freeArtifacts) price = 0;
        if (p.antiArtifacts) price = Math.max(0, price - 2);
        if (p.charId === 'omnis' && price > 0) price = Math.max(0, price - 1);
        if (p.charId === 'hrom' && p.shield > 0 && price > 0) price = Math.max(0, price - 1);
        return {
          label: art.name + '. Costs ' + price + ' ' + mentalAcc(price) + (art.desc ? '. ' + digits(art.desc) : ''),
          run: function () { pickArtifactTarget(art, i); }
        };
      });
      menu(arts, 'Which artifact to use?');
      return;
    }

    if (a.kind === 'exchange') {
      var ex = p.hand.map(function (id, i) {
        var art = E.artifactById(id);
        return {
          label: art.name + ', exchange ' + art.trade,
          run: function () { pickExchangeMode(i); }
        };
      });
      menu(ex, 'Which artifact to exchange?');
      return;
    }
  }

  
  function describeOps(ops) {
    if (!ops || !ops.length) return '';
    var parts = [];
    ops.forEach(function (o) {
      if (o.t === 'dmg') parts.push('damage ' + o.n + (o.who === 'others' ? ' to everyone' : o.who === 'self' ? ' to self' : ''));
      else if (o.t === 'heal') parts.push('healing ' + o.n);
      else if (o.t === 'shield') parts.push('shield ' + o.n);
      else if (o.t === 'extraAction') parts.push('extra action');
      else if (o.t === 'skip') parts.push('skip turn');
      else if (o.t === 'energy') parts.push('energy ' + (o.n > 0 ? '+' : '') + o.n);
      else if (o.t === 'mental') parts.push('mental ' + (o.n > 0 ? '+' : '') + o.n);
      else if (o.t === 'stealAbility') parts.push('steal ability');
      else if (o.t === 'stealArtifact') parts.push('steal artifact');
      else if (o.t === 'gainMaxHp') parts.push('max health ' + o.n);
    });
    return parts.join(', ');
  }

  function needsTargetCard(card) {
    if (card.modes) return card.modes.some(function (m) { return m.target; });
    return !!card.target;
  }

  function dealsDirectedDamage(def) {
    var types = {
      dmg: 1, dmgNoEnergy: 1, dmgMissing: 1, dmgMissingMental: 1, dmgDiff: 1,
      dmgBonusArtifacts: 1, dmgIfArtifacts: 1, shieldBreaker: 1, discardOrDamage: 1,
      drainHp: 1, dot: 1, taunt: 1
    };
    return (def.ops || []).some(function (o) { return types[o.t] && o.who === 'target'; });
  }

  function pickAbilityTarget(ab, index) {
    var p = state.players[human];

    if (ab.modes && !ab.byTarget) {
      var modes = ab.modes.map(function (m, mi) {
        return {
          label: m.label + ', ' + m.cost + ' energy. ' + describeOps(m.ops),
          run: function () { afterMode(ab, index, mi); }
        };
      });
      menu(modes, 'Which variant of ' + ab.name + '?');
      return;
    }

    if (ab.reaction && !ab.manual) {
      say('This is a reaction: it triggers by itself, on someone else\'s turn. No need to use it manually.');
      renderActions();
      return;
    }

    if (needsTargetCard(ab)) {
      var hitsMode = !!(ab.undoLastReturn || ab.reflectLast || ab.cancelLast);
      var lastHitTotal = function (rec) {
        if (!rec) return 0;
        if (typeof rec === 'number') return rec;
        return rec.total !== undefined && rec.total !== null ? rec.total : ((rec.hp || 0) + (rec.shield || 0));
      };
      var targets = E.playerTargets(state, p).filter(function (t) {
        if (p.noTargetIdx !== null && p.noTargetIdx !== undefined && t.index === p.noTargetIdx && dealsDirectedDamage(ab)) return false;
        if (p.noAbilityAtArmed && p.noAbilityAt !== null && p.noAbilityAt !== undefined && t.index === p.noAbilityAt) return false;
        if (hitsMode) return lastHitTotal(p.lastHitBy && p.lastHitBy[t.index]) > 0;
        return true;
      }).map(function (t) {
        var extra = '';
        if (hitsMode) {
          var rec = p.lastHitBy && p.lastHitBy[t.index];
          var total = lastHitTotal(rec);
          extra = ', last damage ' + total;
          if (rec && rec.shield > 0) {
            extra += ' (shield ' + rec.shield + (rec.hp > 0 ? ', health ' + rec.hp : '') + ')';
          }
        }
        return { idx: t.index, label: t.label + ', ' + state.players[t.index].hp + ' health' + extra, run: function () { doApply('ability', { ability: index, target: t.index }); } };
      });
      if (!targets.length) { say(hitsMode ? 'No players have damaged you.' : 'No target.'); renderActions(); return; }
      if (visualMode) {
        startVisualTargeting('ability', targets, 'Who to target? Click a fighter on the table or choose with a button. Escape — cancel.');
        return;
      }
      menu(targets, 'Target who?');
      return;
    }

    doApply('ability', { ability: index });
  }

  
  function pickPsyhozAction(idx) {
    var v = state.players[idx];
    var options = [{
      label: 'Basic attack: ' + (v.dmg + 1) + ' ' + damageWord(v.dmg + 1),
      run: function () { doApply('psyhoz', { victim: idx }); }
    }];

    v.abilities.forEach(function (ab, i) {
      if (ab.modes) return;
      var dmg = 0;
      (ab.ops || []).forEach(function (o) {
        if (o.t === 'dmg' && o.who !== 'self') dmg += o.n || 0;
      });
      if (!dmg) return;
      options.push({
        label: ab.name + ': ' + dmg + ' ' + damageWord(dmg),
        run: function () { doApply('psyhoz', { victim: idx, ability: i }); }
      });
    });

    menu(options, 'What does ' + v.name + ' hit?', true);
  }

  
  function pickPuppetVictim(ab, index, mode, target) {
    var victims = state.players.filter(function (q) {
      return q.alive && q.idx !== human && q.idx !== target;
    });

    if (!victims.length) {
      doApply('ability', { ability: index, mode: mode, target: target });
      return;
    }

    var victimOptions = victims.map(function (q) {
      return {
        idx: q.idx,
        label: q.name + ', ' + q.hp + ' ' + healthWord(q.hp),
        run: function () {
          doApply('ability', { ability: index, mode: mode, target: target, victim: q.idx });
        }
      };
    });
    if (visualMode) {
      startVisualTargeting('ability', victimOptions, 'Who does ' + state.players[target].name + '? Click a fighter on the table or choose with a button. Escape — cancel.');
      return;
    }
    menu(victimOptions, 'Who does ' + state.players[target].name + ' hit?');
  }

  function afterMode(ab, index, mi) {
    var m = ab.modes[mi];
    var p = state.players[human];
    if (m.target) {
      var targets = E.playerTargets(state, p).filter(function (t) {
        if (p.noTargetIdx !== null && p.noTargetIdx !== undefined && t.index === p.noTargetIdx && dealsDirectedDamage(m)) return false;
        if (p.noAbilityAtArmed && p.noAbilityAt !== null && p.noAbilityAt !== undefined && t.index === p.noAbilityAt) return false;
        return true;
      }).map(function (t) {
        return {
          idx: t.index,
          label: t.label + ', ' + state.players[t.index].hp + ' ' + healthWord(state.players[t.index].hp),
          run: function () {
            if (ab.choosePuppet && m.ops && m.ops.some(function (o) { return o.t === 'puppet'; })) {
              pickPuppetVictim(ab, index, mi, t.index);
            } else {
              doApply('ability', { ability: index, mode: mi, target: t.index });
            }
          }
        };
      });
      if (!targets.length) { say('No target.'); renderActions(); return; }
      if (visualMode) {
        startVisualTargeting('ability', targets, 'Who to target? Click a fighter on the table or choose with a button. Escape — cancel.');
        return;
      }
      menu(targets, 'Target who?');
    } else {
      doApply('ability', { ability: index, mode: mi });
    }
  }

  function pickArtifactTarget(art, index) {
    var p = state.players[human];
    if (needsTargetCard(art)) {
      
      var bonusOp = null;
      (art.ops || []).forEach(function (op) {
        if (op.t === 'dmgBonusArtifacts') bonusOp = op;
      });

      var targets = E.playerTargets(state, p).filter(function (t) {
        if (p.noTargetIdx !== null && p.noTargetIdx !== undefined && t.index === p.noTargetIdx && dealsDirectedDamage(art)) return false;
        return true;
      }).map(function (t) {
        var q = state.players[t.index];
        var note = '';
        if (bonusOp) {
          var damageNow = bonusOp.base + (q.hand.length >= bonusOp.need ? bonusOp.bonus : 0);
          note = ', artifacts ' + q.hand.length + ' — damage ' + damageNow;
        }
        return {
          idx: t.index,
          label: t.label + ', ' + q.hp + ' health' + note,
          run: function () { doApply('useArtifact', { artifact: index, target: t.index }); }
        };
      });
      if (!targets.length) { say('No target.'); renderActions(); return; }
      if (visualMode) {
        startVisualTargeting('artifact', targets, 'Who to target? Click a fighter on the table or choose with a button. Escape — cancel.');
        return;
      }
      menu(targets, 'Who to target?');
      return;
    }
    doApply('useArtifact', { artifact: index });
  }

  
  function pickTradeGive(target) {
    var p = state.players[human];
    menu(p.hand.map(function (id) {
      var art = E.artifactById(id);
      return {
        label: 'Give away: ' + art.name,
        run: function () { pickTradeTake(target, p.hand.indexOf(id)); }
      };
    }), 'Which artifact to give away?');
  }

  function pickTradeTake(target, give) {
    var tp = state.players[target];
    menu(tp.hand.map(function (id) {
      var art = E.artifactById(id);
      return {
        label: 'Take: ' + art.name,
        run: function () { doApply('trade', { target: target, give: give, take: tp.hand.indexOf(id) }); }
      };
    }), 'What to take from ' + tp.name + ' hit?');
  }

  function pickExchangeMode(index) {
    var p = state.players[human];

    
    if (p.charId === 'mag') {
      var magArt = E.artifactById(p.hand[index]);
      var magNext = p.pool.length ? p.pool[p.pool.length - 1] : (p.oldDiscard.length ? p.oldDiscard[p.oldDiscard.length - 1] : null);
      var magSource = p.pool.length ? 'fresh pool' : (p.oldDiscard.length ? 'old discard' : '');
      var magHandFull = p.abilities.filter(function (ab) { return !ab.stolen; }).length >= p.handLimit;
      var magLabel;
      if (!magHandFull && magNext) {
        magLabel = 'Exchange "' + magArt.name + '": Mednus will get energy and the ability "' + magNext.name + '" (' + magSource + ')';
      } else if (magHandFull) {
        magLabel = 'Exchange "' + magArt.name + '": Mednus will get only energy: ability hand is full';
      } else {
        magLabel = 'Exchange "' + magArt.name + '": Mednus will get only energy: nothing to return';
      }
      menu([{ label: magLabel, run: function () { doApply('exchange', { artifact: index }); } }], 'What to get for the artifact?');
      return;
    }

    var nativeHand = p.abilities.filter(function (ab) { return !ab.stolen; }).length;
    var handFull = nativeHand >= p.handLimit;
    var nextCard = p.pool.length ? p.pool[p.pool.length - 1] : (p.oldDiscard.length ? p.oldDiscard[p.oldDiscard.length - 1] : null);
    var nextFrom = p.pool.length ? 'fresh pool' : (p.oldDiscard.length ? 'old discard' : '');

    var options = [
      { label: 'Take energy', run: function () { doApply('exchange', { artifact: index, mode: 0 }); } }
    ];

    if (!handFull && nextCard) {
      options.push({
        label: 'Return ability: ' + nextCard.name + ' (' + nextFrom + ')',
        run: function () { doApply('exchange', { artifact: index, mode: 1 }); }
      });
    } else {
      var why = handFull ? 'play an ability first, your hand is full' : 'there is nothing to return yet';
      options.push({
        label: 'Cannot return an ability: ' + why,
        run: function () { say('Cannot return an ability: ' + why + '.'); renderActions(); }
      });
    }


    menu(options, 'What to get for the artifact?');
  }

  function doApply(action, picks) {
    var snapshotBefore = state && !chainSnapshot ? JSON.stringify(state) : null;

    var res = E.apply(state, action, picks);
    if (res && res.ok) {
      history.push({ a: action, p: picks });
      if (onlineMode) onlineSendAction(action, picks);
      else saveGame();

      if (!chainSnapshot && snapshotBefore && hasPendingChoice()) {
        chainSnapshot = snapshotBefore;
        chainHistoryLen = history.length - 1;
      } else if (chainSnapshot && !hasPendingChoice()) {
        chainSnapshot = null;
      }
      if (onlineMode) {
        chainSnapshot = null;
        chainHistoryLen = 0;
      }
    }
    if (!res || !res.ok) {
      say('Not allowed: ' + (res && res.text ? res.text : 'action unavailable'));
      render();
      if (hasPendingChoice()) maybeStep();
      else renderActions();
      return;
    }
    say(res.text);
    addLog(res.text);
    render();
    maybeStep();
  }

  function makeRowReadable(tr, headers, explicitLabel) {
    if (!tr.children.length) return;
    var parts = [];
    for (var i = 0; i < tr.children.length; i++) {
      var value = (tr.children[i].textContent || '').replace(/\s+/g, ' ').trim();
      if (!value) continue;
      var head = headers && headers[i] ? headers[i] : '';
      parts.push(head ? head + ': ' + value : value);
    }
    tr.setAttribute('tabindex', '0');
    tr.setAttribute('aria-label', explicitLabel || (parts.join('. ') + '.'));
    for (var c = 0; c < tr.children.length; c++) tr.children[c].removeAttribute('tabindex');
  }

  function addLog(text) {
    var li = document.createElement('li');
    li.textContent = text;
    li.setAttribute('tabindex', '0');
    el.log.insertBefore(li, el.log.firstChild);
  }

  function exitToMenu() {
    if (onlineMode) { onlineLeaveToMenu(); return; }
    clearTimeout(botTimer);
    visualTargetMode = null;
    visualHandOpen = null;
    visualPassiveSeat = null;
    closeLegend();
    step = null;
    drafting = false;
    if (state && !E.isOver(state)) saveGame();
    state = null;
    el.game.hidden = true;
    el.start.hidden = false;
    document.body.classList.remove('in-game');
    el.status.textContent = '';
    el.log.innerHTML = '';
    el.actions.innerHTML = '';
    el.options.innerHTML = '';
    el.prompt.textContent = '';
    el.turnInfo.textContent = '';
    say('Main menu. Character selection.');
    el.charToggle.focus();
  }

  function maybeStep() {
    render();
    if (!state || E.isOver(state)) { renderActions(); return; }

    
    if (state.pendingSkip && state.pendingSkip.idx === human) {
      step = null;
      var skipNow = state.pendingSkip.choice;
      menu([
        {
          label: 'Play ' + skipNow.name + ' and skip nothing',
          run: function () { doApply('releaseSkip', { use: true }); }
        },
        {
          label: 'Skip the turn',
          run: function () { doApply('releaseSkip', { use: false }); }
        }
      ], 'Your turn is under a skip. Play the card that removes it?', true);
      return;
    }

    
    if (state.turn === human && state.players[human].antiChoicePending && !step) {
      menu([
        { label: '+2 damage this turn', run: function () { doApply('antiChoice', { choice: 0 }); } },
        { label: '-2 incoming damage until your next turn', run: function () { doApply('antiChoice', { choice: 1 }); } },
        { label: 'Take 2 artifacts and artifacts cost 2 mental less this turn', run: function () { doApply('antiChoice', { choice: 2 }); } }
      ], 'Anti-sandwich: choose a buff', true);
      return;
    }

    
    if (state.pendingPyanaya && state.pendingPyanaya.actor === human && !step) {
      var pyNow = state.pendingPyanaya;
      var pyOptions = pyNow.candidates.map(function (idx) {
        var v = state.players[idx];
        return {
          idx: idx,
          label: v.name + ', ' + v.hp + ' ' + healthWord(v.hp) + ' — will take ' + pyNow.amount + ' ' + damageWord(pyNow.amount),
          run: function () { doApply('pyanayaTarget', { target: idx }); }
        };
      });
      if (visualMode) {
        startVisualTargeting('pyanaya', pyOptions, 'Who receives the damage? Click a fighter on the table or choose with a button. Escape — cancel.', cancelStep);
        return;
      }
      menu(pyOptions, 'Who receives the damage?', true);
      return;
    }

    
    if (state.pendingPsyhoz && state.pendingPsyhoz.actor === human && !step) {
      var psy = state.pendingPsyhoz;
      var psyOptions = psy.remaining.map(function (idx) {
        var v = state.players[idx];
        return {
          idx: idx,
          label: v.name + ', ' + v.hp + ' ' + healthWord(v.hp),
          run: function () { pickPsyhozAction(idx); }
        };
      });
      if (visualMode) {
        startVisualTargeting('psyhoz', psyOptions, 'Whom to control? Click a fighter on the table or choose with a button. Escape — cancel.', cancelStep);
        return;
      }
      menu(psyOptions, 'Whom to control?', true);
      return;
    }

    
    if (state.pendingDeck && !step && state.pendingDeck.actor === human) {
      menu(state.pendingDeck.cards.map(function (id, i) {
        var art = E.artifactById(id);
        var price = art.world === state.players[human].world ? 0 : art.cost;
        return {
          label: 'Take: ' + art.name + '. Costs ' + price + ' ' + mentalAcc(price) + (art.desc ? '. ' + digits(art.desc) : ''),
          run: function () { doApply('deckChoice', { card: i }); }
        };
      }), 'Top of the deck: which card to take?', true);
      return;
    }

    
    if (state.pendingAbility && !step && state.pendingAbility.actor === human) {
      var cands = [];
      var srcLists = [
        { arr: state.players[human].pool, label: 'fresh pool' },
        { arr: state.players[human].oldDiscard, label: 'old discard' },
        { arr: state.players[human].newDiscard, label: 'new discard' }
      ];
      srcLists.forEach(function (src) {
        src.arr.forEach(function (card) {
          if (state.pendingAbility.excludeId && card.id === state.pendingAbility.excludeId) return;
          cands.push({ id: card.id, card: card, label: src.label });
        });
      });

      menu(cands.map(function (c, i) {
        return {
          label: c.card.name + ' (' + c.label + ')',
          run: function () { doApply('abilityChoice', { card: i }); }
        };
      }), 'Which ability to take? Left: ' + (state.pendingAbility.take - state.pendingAbility.chosen), true);
      return;
    }

    
    if (state.pendingDiscard && state.pendingDiscard.actor === human && !step) {
      var pd = state.pendingDiscard;
      var pdOwner = pd.pickFrom !== undefined && pd.pickFrom !== null ? state.players[pd.pickFrom] : state.players[human];
      var pdTaken = pd.chosenIndices || [];
      var pdLeft = (pd.take || 1) - pdTaken.length;

      var pdPrompt = pd.take && pd.take > 1
        ? 'Which artifact to discard? Left to choose: ' + pdLeft
        : (pd.pickFrom !== undefined && pd.pickFrom !== null
          ? 'Which artifact to discard from ' + pdOwner.gen + ' hit?'
          : 'Which artifact to discard?');
      if (pd.name === 'Stream Unboxing') {
        pdPrompt = 'Which artifact to discard? You will take 3 new ones from the top of the deck.';
      }
      menu(pdOwner.hand.map(function (id, i) {
        if (pdTaken.indexOf(i) >= 0) return null;
        var art = E.artifactById(id);
        return {
          label: 'Discard: ' + art.name,
          run: function () { doApply('castChoice', { artifact: i }); }
        };
      }).filter(Boolean), pdPrompt, true);
      return;
    }

    
    if (state.pendingChoice && !step && state.pendingChoice.target === human) {
      var pc = state.pendingChoice;
      var pcTarget = state.players[human];
      var pcGiveAvailable = pc.modes.some(function (m, i) {
        var can = !pc.available || pc.available[i];
        return can && m.ops && m.ops.some(function (o) { return o.t === 'stealMental'; });
      });
      menu(pc.modes.map(function (m, i) {
        var label = m.label;
        var resourceOps = m.ops &&
          m.ops.some(function (o) { return o.t === 'stealMental'; }) &&
          m.ops.some(function (o) { return o.t === 'stealArtifact'; });
        if (resourceOps) {
          var sm = m.ops.filter(function (o) { return o.t === 'stealMental'; })[0];
          var mental = Math.min(sm ? (sm.n || 1) : 4, pcTarget.mental);
          label = 'Give resources: Mirai will take ' + mental + ' ' +
            (mental === 1 ? 'mental' : 'mental') +
            ' and 1 artifact, then deals 2 damage';
        } else if (m.ops && m.ops.some(function (o) { return o.t === 'dmg'; })) {
          label = 'Take 6 damage';
        }
        return { label: label, run: function () { doApply('targetChoice', { choice: i }); } };
      }).filter(function (opt, i) {
        return !pc.available || pc.available[i];
      }), pcGiveAvailable
        ? 'You are being blackmailed: choose to hand over resources or take 6 damage.'
        : 'You are being blackmailed: you have nothing to hand over, take 6 damage.',
        true);
      return;
    }

    
    if (state.pendingSkip && state.pendingSkip.idx === human && !step) {
      var skipChoice = state.pendingSkip.choice;
      menu([
        {
          label: 'Play ' + skipChoice.name + ' and skip nothing',
          run: function () { doApply('releaseSkip', { use: true }); }
        },
        {
          label: 'Skip the turn',
          run: function () { doApply('releaseSkip', { use: false }); }
        }
      ], 'Your turn is under a skip. Play the card that removes it?', true);
      return;
    }

    if (currentTurnMine()) {
      renderActions();
      var me = state.players[human];
      lastTurnSaid = human;
      say('Health ' + me.hp + ' of ' + me.maxHp + ', energy ' + me.mana + ' of ' + me.maxMana +
        ', shield ' + (me.shield || 0) + '. Abilities in hand: ' + me.abilities.length +
        ', artifacts ' + me.hand.length + '.');
      return;
    }

    if (spectator) {
      renderActions();
      if (lastTurnSaid !== state.turn) {
        lastTurnSaid = state.turn;
        say('Turn: ' + state.players[state.turn].name + '.');
      }
      return;
    }

    step = null;
    el.actions.innerHTML = '';
    el.options.innerHTML = '';
    el.prompt.textContent = '';
    step = null;
    el.actions.innerHTML = '';
    el.options.innerHTML = '';
    el.prompt.textContent = '';
    el.turnInfo.textContent = 'Current turn: ' + state.players[state.turn].name + '. Your turn comes after them.';
    if (lastTurnSaid !== state.turn) {
      lastTurnSaid = state.turn;
      say('Turn: ' + state.players[state.turn].name + '.');
    }
    if (autoBots && !onlineMode) {
      clearTimeout(botTimer);
      botTimer = setTimeout(botTurn, 450);
    } else if (!onlineMode) {
      el.prompt.textContent = 'Space — give the turn to the bot.';
    }
  }

  function botTurn() {
    if (onlineMode) return;
    if (!state || E.isOver(state)) return;
    if (state.turn === human) { maybeStep(); return; }
    var mv = E.botMove(state, 0.2);
    if (!mv) { maybeStep(); return; }
    var res = E.apply(state, mv.action, mv.picks);
    if (res && res.ok) { history.push({ a: mv.action, p: mv.picks }); saveGame(); }
    if (res && res.text) {
      addLog(res.text);
      say(res.text);
    }
    render();
    setTimeout(maybeStep, 350);
  }

  

  
  function moveFocus(delta) {
    var container = el.actions;
    var buttons = Array.prototype.slice.call(container.querySelectorAll('button:not([disabled])'));
    if (!buttons.length) return false;
    var current = buttons.indexOf(document.activeElement);
    var next = current < 0 ? (delta > 0 ? 0 : buttons.length - 1) : (current + delta + buttons.length) % buttons.length;
    buttons[next].focus();
    return true;
  }

  
  function logicalKey(e) {
    var code = e.code || '';

    if (/^Digit[0-9]$/.test(code)) return code.slice(5);
    if (/^Numpad[0-9]$/.test(code)) return code.slice(6);

    var letters = {
      KeyH: 'h', KeyS: 's', KeyR: 'r', KeyN: 'n', KeyC: 'c', KeyM: 'm', KeyP: 'p', KeyQ: 'q', KeyW: 'w', KeyE: 'e', KeyA: 'a', KeyD: 'd'
    };
    if (letters[code]) return letters[code];
    if (code === 'Space') return ' ';
    if (code === 'Escape') return 'escape';
    if (code === 'Enter' || code === 'NumpadEnter') return 'enter';
    if (code === 'ArrowUp') return 'arrowup';
    if (code === 'ArrowDown') return 'arrowdown';

    
    var raw = e.key ? e.key.toLowerCase() : '';
    if (raw === 'arrowup' || raw === 'arrowdown') return raw;
    if (raw === 'spacebar') return ' ';
    return raw;
  }

  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.altKey || e.metaKey) return;

    var pressed = logicalKey(e);

    
    if (pressed === 'tab') return;

    if (settingsOpen) {
      if (pressed === 'enter') {
        e.preventDefault();
        closeSettings(true);
        return;
      }
      if (pressed === 'escape') {
        e.preventDefault();
        closeSettings(false);
        return;
      }
      return;
    }

    if (hotkeysOpen) {
      if (pressed === 'enter' || pressed === 'escape') {
        e.preventDefault();
        closeHotkeys();
        return;
      }
      return;
    }

    if (startLegendOpen) {
      if (pressed === 'enter' || pressed === 'escape') {
        e.preventDefault();
        closeStartLegend();
        return;
      }
      return;
    }

    if (onlineLobbyOpen) {
      if (pressed === 'escape') {
        e.preventDefault();
        closeOnlinePanel();
        return;
      }
      return;
    }

    if (el.onlineDraftPanel && !el.onlineDraftPanel.hidden) {
      return;
    }

    if (pressed === 'arrowup' || pressed === 'arrowdown') {
      var delta = pressed === 'arrowdown' ? 1 : -1;
      if (!state || E.isOver(state)) {
        if (listOpen) {
          var chars = Array.prototype.slice.call(document.querySelectorAll('button.char'));
          if (chars.length) {
            var cur = chars.indexOf(document.activeElement);
            var next = cur < 0 ? candidateIndex : (cur + delta + chars.length) % chars.length;
            chars[next].focus();
            setCandidate(next);
            e.preventDefault();
            return;
          }
        }
      }
      if (currentTurnMine()) {
        if (moveFocus(delta)) { e.preventDefault(); return; }
      }
    }
    var key = pressed;

    
    if ((key === 'enter' || key === ' ') && (!state || E.isOver(state))) {
      var focusedEl = document.activeElement;

      if (focusedEl === el.charToggle) {
        e.preventDefault();
        if (listOpen) closeList(false);
        else openList();
        return;
      }

      if (focusedEl && focusedEl.classList && focusedEl.classList.contains('char')) {
        e.preventDefault();
        setCandidate(Number(focusedEl.dataset.index), true);
        closeList(true);
        return;
      }
    }

    
    if (key === 'escape' && (!state || E.isOver(state)) && listOpen) {
      e.preventDefault();
      closeList(false);
      return;
    }

    if (visualMode && state && !spectator && state.phase === 'main' && !step && !visualTargetMode && !hasPendingChoice() && (key === 'a' || key === 'd')) {
      e.preventDefault();
      toggleVisualHand(key === 'a' ? 'abilities' : 'artifacts');
      return;
    }

    if (key === 'm') {
      soundOn = !soundOn;
      if (soundBox) soundBox.checked = soundOn;
      try { localStorage.setItem('soundOn', soundOn ? '1' : '0'); } catch (e) {}
      say(soundOn ? 'Sound cues are on.' : 'Sound cues are off.');
      if (soundOn) beep(600, 80);
      return;
    }

    if (key === 'p' && state) {
      if (spectator) {
        say('You are a spectator. Press S to hear the state of the game.');
        return;
      }
      var myCharP = currentCharacterDef();
      if (myCharP) {
        say('You play as ' + myCharP.full + '. Passive: ' + myCharP.passive +
          ' Shield capacity ' + (myCharP.shieldCap || 5) + '.');
      }
      return;
    }

    if (key === 'h') { document.getElementById('help').scrollIntoView(); say('Help opened.'); return; }
    if ((key === 'q' || key === 'w' || key === 'e') && state) {
      if (spectator) {
        say('You are a spectator. Press S to hear the state of the game.');
        return;
      }
      var statP = state.players[human];
      if (key === 'q') say('Health ' + statP.hp + ' of ' + statP.maxHp + '.');
      else if (key === 'w') say('Mental ' + statP.mental + ' of ' + statP.maxMental + '.');
      else say('Energy ' + statP.mana + ' of ' + statP.maxMana + '.');
      return;
    }
    if (key === 's' && state) { statusSummary(); return; }
    if (key === 'r') { repeat(); return; }
    if (key === 'c' && !state && !onlineMode) {
      resumeGame();
      return;
    }

    if (key === 'n' && !onlineMode) { el.start.hidden = false; el.game.hidden = true; document.body.classList.remove('in-game'); if (listOpen) closeList(false); el.charToggle.focus(); say('Character selection. ' + el.charToggle.textContent); return; }

    if (!state || E.isOver(state)) return;

    if (key === ' ' || key === 'spacebar') {
      e.preventDefault();
      if (onlineMode || drafting) return;
      if (state.turn !== human) botTurn();
      return;
    }

    if (key === 'escape') {
      if (el.legendPanel && !el.legendPanel.hidden) {
        e.preventDefault();
        closeLegend();
        return;
      }
      if (visualTargetMode) {
        e.preventDefault();
        cancelVisualTargeting();
        return;
      }
      if (visualPassiveSeat !== null && !step) {
        e.preventDefault();
        closeVisualPassive();
        return;
      }
      if (visualHandOpen && !step) {
        e.preventDefault();
        visualHandOpen = null;
        renderVisualHand();
        return;
      }
      if (drafting && state && state.phase === 'pick' && picks.length) {
        e.preventDefault();
        undoLastPick();
        return;
      }
      if (step) { cancelStep(); }
      return;
    }

    if (!currentTurnMine()) {
      if (state.phase === 'pick') {
        say(spectator ? 'Hand draft in progress.' : 'You have already chosen your hand. Waiting for the other players.');
        return;
      }
      if (onlineMode && onlineActive !== null && state.players[onlineActive]) {
        say('Current turn: ' + state.players[onlineActive].name + '.');
      } else {
        say('Current turn: ' + state.players[state.turn].name + '. Your turn comes after them.');
      }
      return;
    }

    if (visualTargetMode) {
      var targetDigit = '123456789'.indexOf(pressed);
      if (targetDigit >= 0 && visualTargetMode.options && visualTargetMode.options[targetDigit]) {
        e.preventDefault();
        selectVisualTarget(visualTargetMode.options[targetDigit].idx);
      }
      return;
    }

    var digit = '123456789'.indexOf(pressed);
    if (digit >= 0) {
      e.preventDefault();
      if (drafting) { pickCard(digit); return; }
      var n = digit;
      if (step) { optionPicked(n); return; }
      var p = state.players[human];
      var list = visualMode ? visualActionsFor(p) : actionsFor(p);
      if (list[n] && !list[n].disabled) chooseAction(list[n]);
      else say('No such action.');
    }
  });

  

  fillCharacters();
  Array.prototype.forEach.call(document.querySelectorAll('.lang-switch a'), function (link) {
    link.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      try {
        if (state && !E.isOver(state) && !onlineMode) {
          saveGame();
          sessionStorage.setItem('light-tabletop-lang-switch', JSON.stringify({
            resume: true,
            visual: visualMode
          }));
        } else {
          sessionStorage.removeItem('light-tabletop-lang-switch');
        }
      } catch (err) {}
      var target;
      try { target = new URL(link.href, location.href); } catch (err) { return; }
      if (visualMode) target.searchParams.set('view', 'visual');
      else target.searchParams.delete('view');
      e.preventDefault();
      location.href = target.href;
    });
  });
  if (el.versionSighted) {
    el.versionSighted.addEventListener('click', function () { setVisualMode(true); });
  }
  if (el.versionBlind) {
    el.versionBlind.addEventListener('click', function () { setVisualMode(false); });
  }
  if (el.onlineButton) el.onlineButton.addEventListener('click', openOnlinePanel);
  if (el.onlineLeave) el.onlineLeave.addEventListener('click', closeOnlinePanel);
  if (el.onlineStart) el.onlineStart.addEventListener('click', onlineStartGame);
  if (el.onlineRoleSave) el.onlineRoleSave.addEventListener('click', onlineRoleSave);
  if (el.onlineNickSave) el.onlineNickSave.addEventListener('click', onlineNickSave);
  if (el.onlineNick) el.onlineNick.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      onlineNickSave();
    }
  });
  if (el.onlineDraftLeave) el.onlineDraftLeave.addEventListener('click', onlineLeaveToMenu);
  if (el.settingsToggle) el.settingsToggle.addEventListener('click', openSettings);
  if (el.hotkeysToggle) el.hotkeysToggle.addEventListener('click', openHotkeys);
  if (el.hotkeysClose) el.hotkeysClose.addEventListener('click', closeHotkeys);
  if (el.startLegendToggle) el.startLegendToggle.addEventListener('click', openStartLegend);
  if (el.startLegendClose) el.startLegendClose.addEventListener('click', closeStartLegend);
  if (el.settingsConfirm) el.settingsConfirm.addEventListener('click', function () { closeSettings(true); });
  if (el.settingsCancel) el.settingsCancel.addEventListener('click', function () { closeSettings(false); });
  if (el.visualAutoBots) el.visualAutoBots.addEventListener('change', updateSettingsDraft);
  if (el.visualSoundOn) el.visualSoundOn.addEventListener('change', updateSettingsDraft);
  if (el.visualSettings) {
    Array.prototype.forEach.call(el.visualSettings.querySelectorAll('input[name="visual-player-count"]'), function (radio) {
      radio.addEventListener('change', updateSettingsDraft);
    });
  }
  if (el.visualBoard) el.visualBoard.addEventListener('mouseover', handleVisualBoardHover);
  if (el.legendToggle) el.legendToggle.addEventListener('click', toggleLegend);
  applyVisualMode();
  var resumeButton = document.getElementById('resume-button');
  if (resumeButton) {
    var saved = loadSave();
    if (saved) {
      resumeButton.hidden = false;
      resumeButton.textContent = 'Continue fight (round ' + Math.max(1, Math.round(saved.history.length / 4)) + ')';
      resumeButton.addEventListener('click', resumeGame);
    } else {
      resumeButton.hidden = true;
    }
  }


  el.startButton.addEventListener('click', startGame);

  var exitButton = document.getElementById('exit-button');
  if (exitButton) exitButton.addEventListener('click', exitToMenu);

  var autoBox = document.getElementById('auto-bots');
  var soundBox = document.getElementById('sound-on');

  try {
    if (localStorage.getItem('autoBots') === '0') autoBots = false;
    if (localStorage.getItem('soundOn') === '1') soundOn = true;
  } catch (e) {  }

  if (autoBox) {
    autoBox.checked = autoBots;
    autoBox.addEventListener('change', function () {
      autoBots = autoBox.checked;
      try { localStorage.setItem('autoBots', autoBots ? '1' : '0'); } catch (e) {}
    });
  }

  if (soundBox) {
    soundBox.checked = soundOn;
    soundBox.addEventListener('change', function () {
      soundOn = soundBox.checked;
      try { localStorage.setItem('soundOn', soundOn ? '1' : '0'); } catch (e) {}
      if (soundOn) beep(600, 80);
    });
  }

  var onlineRestored = restoreOnlineSession();
  if (!onlineRestored && pendingLangResume && loadSave()) {
    resumeGame();
  }

  if (location.search.indexOf('selftest') >= 0) {
    window.__game = {
      state: function () { return state; },
      finish: function () { render(); renderActions(); },
      resume: function () { resumeGame(); },
      seat: function () { return human; },
      step: function () { maybeStep(); },
      save: function () { saveGame(); },
      online: function () { return online; },
      closeOnline: closeOnlineEvents
    };
  }

  
  document.addEventListener('mouseover', function (e) {
    var node = e.target;
    if (!node) return;
    if (node.tagName === 'LABEL' && node.control) node = node.control;
    else if (node.tagName !== 'BUTTON' && node.tagName !== 'INPUT') return;
    if (node.disabled) return;
    if (document.activeElement !== node) node.focus();

    
    if (node.tagName === 'INPUT' && node.type === 'checkbox') {
      var lab = document.querySelector('label[for="' + node.id + '"]');
      var text = lab ? lab.textContent.trim() : '';
      say((node.checked ? 'On: ' : 'Off: ') + text);
    }
  });

  el.charToggle.addEventListener('click', function () {
    if (listOpen) closeList(false);
    else openList();
  });

  say('Character selection screen. Choose a character with the arrows and press the "Start fight" button.');
})();
