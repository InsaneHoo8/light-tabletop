/* Локальный онлайн-сервер «Войны за Сосиску».
   Отдаёт статические файлы из game-lab/web и держит один общий зал в памяти.
   Транспорт: обычный HTTP + Server-Sent Events (без внешних зависимостей). */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import readline from 'node:readline';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/cards.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = path.resolve(__dirname, '..', 'web');
const PORT = Number(process.env.PORT || 8787);
const MAX_PLAYERS = 6;
const MAX_SPECTATORS = 20;
const LOBBY_CODE = 'MAIN';
const rooms = new Map();

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8'
};

function token() {
  return crypto.randomBytes(18).toString('hex');
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', function (chunk) {
      raw += chunk;
      if (raw.length > 100000) {
        reject(new Error('too large'));
        req.destroy();
      }
    });
    req.on('end', function () {
      try { resolve(raw ? JSON.parse(raw) : {}); }
      catch (e) { reject(new Error('bad json')); }
    });
    req.on('error', reject);
  });
}

function playerIndex(room, playerToken) {
  if (!playerToken) return -1;
  for (let i = 0; i < room.players.length; i++) {
    if (room.players[i].token === playerToken) return i;
  }
  return -1;
}

function activePlayer(state) {
  if (!state) return null;
  if (state.phase === 'pick') return E.pickOwner(state);
  if (E.isOver(state)) return null;
  if (state.pendingSkip) return state.pendingSkip.idx;
  if (state.pendingChoice) return state.pendingChoice.target;
  if (state.pendingAbility) return state.pendingAbility.actor;
  if (state.pendingDiscard) return state.pendingDiscard.actor;
  if (state.pendingDeck) return state.pendingDeck.actor;
  if (state.pendingPsyhoz) return state.pendingPsyhoz.actor;
  if (state.pendingPyanaya) return state.pendingPyanaya.actor;
  return state.turn;
}

function payloadFor(room, idx) {
  const inGame = room.phase === 'game' && !!room.state;
  const me = room.players[idx];
  const role = me && me.role === 'spectator' ? 'spectator' : 'player';
  let seat;
  if (!inGame) seat = idx;
  else if (role === 'player' && room.seatOf && room.seatOf[idx] !== undefined) seat = room.seatOf[idx];
  else seat = -1;
  const draft = room.phase === 'herodraft' && room.heroDraft
    ? {
        order: room.seatOrder.slice(),
        current: room.seatOrder[room.heroDraft.index],
        picks: room.players.map(function (p) { return p.charId || null; })
      }
    : null;
  return {
    code: room.code,
    hostIdx: room.hostIdx,
    you: seat,
    role: role,
    players: room.players.map(function (p, i) {
      return {
        idx: i,
        nick: p.nick,
        role: p.role === 'spectator' ? 'spectator' : 'player',
        charId: p.charId || null,
        connected: !!p.connected
      };
    }),
    gameStarted: inGame,
    phase: room.phase,
    active: inGame ? activePlayer(room.state) : (draft ? draft.current : null),
    draft: draft,
    state: inGame ? room.state : null,
    lastText: room.lastText || '',
    lastBy: room.lastBy === undefined ? null : room.lastBy,
    seq: room.seq
  };
}

function writeSse(res, payload) {
  if (!res || res.destroyed) return;
  try {
    res.write('data: ' + JSON.stringify(payload) + '\n\n');
  } catch (e) {
    // клиент уже отключился
  }
}

function broadcast(room) {
  room.seq = (room.seq || 0) + 1;
  room.clients.forEach(function (res, playerToken) {
    const idx = playerIndex(room, playerToken);
    if (idx < 0) return;
    writeSse(res, payloadFor(room, idx));
  });
}

function validateHero(charId) {
  return D.CHARACTERS.some(function (c) { return c.id === charId; });
}

function charById(charId) {
  return D.CHARACTERS.find(function (c) { return c.id === charId; }) || null;
}

function heroTaken(room, charId) {
  for (let i = 0; i < room.players.length; i++) {
    if (room.players[i].charId === charId) return true;
  }
  return false;
}

function nextDefaultNick(room) {
  const used = new Set(room.players.map(function (p) { return String(p.nick || '').toLowerCase(); }));
  for (let n = room.players.length + 1; ; n++) {
    const nick = 'User ' + n;
    if (!used.has(nick.toLowerCase())) return nick;
  }
}

function requireRoom(input) {
  const room = rooms.get(String(input.code || '').toUpperCase());
  if (!room) return { error: 'Комната не найдена.' };
  const idx = playerIndex(room, input.token);
  if (idx < 0) return { error: 'Нет доступа к комнате.' };
  return { room: room, idx: idx };
}

function shuffled(list) {
  const arr = list.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function createLobby() {
  return {
    code: LOBBY_CODE,
    hostIdx: -1,
    players: [],
    phase: 'lobby',
    seatOrder: null,
    seatOf: null,
    heroDraft: null,
    state: null,
    lastText: '',
    lastBy: null,
    seq: 0,
    clients: new Map()
  };
}

function finishHeroDraft(room) {
  const chars = room.seatOrder.map(function (roomIdx) {
    return room.players[roomIdx].charId;
  });
  if (chars.some(function (c) { return !c; })) return;
  const state = E.newGame({
    count: chars.length,
    seed: Math.floor(Math.random() * 1000000),
    chars: chars,
    humanIdx: -1,
    humanIdxs: chars.map(function (_, i) { return i; }),
    fairBots: true
  });
  room.seatOf = {};
  room.seatOrder.forEach(function (roomIdx, seat) {
    state.players[seat].nick = room.players[roomIdx].nick;
    room.seatOf[roomIdx] = seat;
  });
  room.state = state;
  room.phase = 'game';
  room.heroDraft = null;
  room.lastBy = null;
  room.lastText = 'Герои выбраны. Сбор руки.';
  broadcast(room);
}

async function handleApi(req, res, url) {
  if (req.method === 'GET' && url.pathname === '/api/events') {
    const room = rooms.get(String(url.searchParams.get('code') || '').toUpperCase());
    if (!room) return sendJson(res, 404, { ok: false, error: 'Комната не найдена.' });
    const playerToken = url.searchParams.get('token') || '';
    const idx = playerIndex(room, playerToken);
    if (idx < 0) return sendJson(res, 403, { ok: false, error: 'Нет доступа к комнате.' });

    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-store',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no'
    });
    if (typeof res.flushHeaders === 'function') res.flushHeaders();
    room.clients.set(playerToken, res);
    room.players[idx].connected = true;
    writeSse(res, payloadFor(room, idx));
    broadcast(room);

    const keep = setInterval(function () {
      try { res.write(': keepalive\n\n'); } catch (e) {}
    }, 15000);
    req.on('close', function () {
      clearInterval(keep);
      room.clients.delete(playerToken);
      const currentIdx = playerIndex(room, playerToken);
      if (currentIdx >= 0) room.players[currentIdx].connected = false;
      broadcast(room);
    });
    return;
  }

  /* Состояние сервера: по нему автообновление решает, можно ли перезапускаться. */
  if (req.method === 'GET' && url.pathname === '/api/status') {
    let players = 0;
    let spectators = 0;
    let connected = 0;
    let busyGames = 0;
    rooms.forEach(function (room) {
      let anyoneConnected = false;
      room.players.forEach(function (p) {
        if (p.role === 'spectator') spectators++; else players++;
        if (p.connected) { connected++; anyoneConnected = true; }
      });
      const finished = !!(room.state && E.isOver(room.state));
      if (anyoneConnected && room.phase !== 'lobby' && !finished) busyGames++;
    });
    return sendJson(res, 200, {
      ok: true,
      rooms: rooms.size,
      players: players,
      spectators: spectators,
      connected: connected,
      busyGames: busyGames,
      uptimeSeconds: Math.round(process.uptime())
    });
  }

  if (req.method !== 'POST') return sendJson(res, 404, { ok: false, error: 'Не найдено.' });
  let body;
  try { body = await readJson(req); }
  catch (e) { return sendJson(res, 400, { ok: false, error: 'Некорректный запрос.' }); }

  if (url.pathname === '/api/enter') {
    let room = rooms.get(LOBBY_CODE);
    if (!room) {
      room = createLobby();
      rooms.set(LOBBY_CODE, room);
    }
    if (room.phase !== 'lobby') return sendJson(res, 400, { ok: false, error: 'Игра уже началась.' });
    const role = body.role === 'spectator' ? 'spectator' : 'player';
    const playerCount = room.players.filter(function (p) { return p.role === 'player'; }).length;
    const spectatorCount = room.players.filter(function (p) { return p.role === 'spectator'; }).length;
    if (role === 'player' && playerCount >= MAX_PLAYERS) return sendJson(res, 400, { ok: false, error: 'В комнате уже шесть игроков.', code: 'PLAYERS_FULL' });
    if (role === 'spectator' && spectatorCount >= MAX_SPECTATORS) return sendJson(res, 400, { ok: false, error: 'В комнате уже двадцать зрителей.', code: 'SPECTATORS_FULL' });
    const playerToken = token();
    const idx = room.players.length;
    room.players.push({
      idx: idx,
      token: playerToken,
      nick: nextDefaultNick(room),
      role: role,
      charId: null,
      connected: false
    });
    if (role === 'player' && (room.hostIdx < 0 || !room.players[room.hostIdx] || room.players[room.hostIdx].role !== 'player')) {
      room.hostIdx = idx;
    }
    broadcast(room);
    return sendJson(res, 200, { ok: true, code: room.code, token: playerToken, room: payloadFor(room, idx) });
  }

  if (url.pathname === '/api/nick') {
    const found = requireRoom(body);
    if (found.error) return sendJson(res, 404, { ok: false, error: found.error });
    const room = found.room;
    const idx = found.idx;
    const nick = String(body.nick || '').trim().replace(/\s+/g, ' ').slice(0, 24);
    if (!nick) return sendJson(res, 400, { ok: false, error: 'Ник не может быть пустым.' });
    const lower = nick.toLowerCase();
    const duplicate = room.players.some(function (p, i) {
      return i !== idx && String(p.nick || '').toLowerCase() === lower;
    });
    if (duplicate) return sendJson(res, 400, { ok: false, error: 'Такой ник уже занят.' });
    room.players[idx].nick = nick;
    if (room.phase === 'game' && room.seatOf && room.seatOf[idx] !== undefined) {
      room.state.players[room.seatOf[idx]].nick = nick;
    }
    broadcast(room);
    return sendJson(res, 200, { ok: true });
  }

  if (url.pathname === '/api/role') {
    const found = requireRoom(body);
    if (found.error) return sendJson(res, 404, { ok: false, error: found.error });
    const room = found.room;
    const idx = found.idx;
    if (room.phase !== 'lobby') return sendJson(res, 400, { ok: false, error: 'Роль можно менять только до старта.' });
    const role = body.role === 'spectator' ? 'spectator' : 'player';
    if (room.players[idx].role === role) return sendJson(res, 200, { ok: true });
    const playerCount = room.players.filter(function (p) { return p.role === 'player'; }).length;
    const spectatorCount = room.players.filter(function (p) { return p.role === 'spectator'; }).length;
    if (role === 'player' && playerCount >= MAX_PLAYERS) return sendJson(res, 400, { ok: false, error: 'В комнате уже шесть игроков.', code: 'PLAYERS_FULL' });
    if (role === 'spectator' && spectatorCount >= MAX_SPECTATORS) return sendJson(res, 400, { ok: false, error: 'В комнате уже двадцать зрителей.', code: 'SPECTATORS_FULL' });
    room.players[idx].role = role;
    if (role === 'spectator') room.players[idx].charId = null;
    room.hostIdx = room.players.findIndex(function (p) { return p.role === 'player'; });
    broadcast(room);
    return sendJson(res, 200, { ok: true });
  }

  if (url.pathname === '/api/start') {
    const found = requireRoom(body);
    if (found.error) return sendJson(res, 404, { ok: false, error: found.error });
    const room = found.room;
    if (room.hostIdx < 0) return sendJson(res, 400, { ok: false, error: 'Нужен хотя бы один игрок.' });
    if (found.idx !== room.hostIdx) return sendJson(res, 403, { ok: false, error: 'Начать игру может только хост.' });
    if (room.phase !== 'lobby') return sendJson(res, 400, { ok: false, error: 'Игра уже началась.' });
    const playerIdxs = room.players
      .map(function (p, i) { return p.role === 'player' ? i : -1; })
      .filter(function (i) { return i >= 0; });
    if (!playerIdxs.length) return sendJson(res, 400, { ok: false, error: 'Нужен хотя бы один игрок.' });
    room.players.forEach(function (p) { p.charId = null; });
    room.seatOrder = shuffled(playerIdxs);
    room.seatOf = null;
    room.heroDraft = { index: 0 };
    room.state = null;
    room.phase = 'herodraft';
    room.lastBy = null;
    room.lastText = 'Хост запустил выбор героев.';
    broadcast(room);
    return sendJson(res, 200, { ok: true });
  }

  if (url.pathname === '/api/heropick') {
    const found = requireRoom(body);
    if (found.error) return sendJson(res, 404, { ok: false, error: found.error });
    const room = found.room;
    if (room.phase !== 'herodraft' || !room.heroDraft) {
      return sendJson(res, 400, { ok: false, error: 'Сейчас нет выбора героев.', sync: payloadFor(room, found.idx) });
    }
    const current = room.seatOrder[room.heroDraft.index];
    if (found.idx !== current) {
      return sendJson(res, 403, { ok: false, error: 'Сейчас выбирает другой игрок.', sync: payloadFor(room, found.idx) });
    }
    let charId = body.charId;
    const randomPick = !!body.random;
    if (randomPick) {
      const available = D.CHARACTERS.filter(function (c) { return !heroTaken(room, c.id); });
      if (!available.length) {
        return sendJson(res, 400, { ok: false, error: 'Свободных героев нет.', sync: payloadFor(room, found.idx) });
      }
      charId = available[crypto.randomInt(available.length)].id;
    } else {
      if (!validateHero(charId)) {
        return sendJson(res, 400, { ok: false, error: 'Неизвестный персонаж.', sync: payloadFor(room, found.idx) });
      }
      if (heroTaken(room, charId)) {
        return sendJson(res, 400, { ok: false, error: 'Этот персонаж уже занят.', sync: payloadFor(room, found.idx) });
      }
    }
    room.players[current].charId = charId;
    room.heroDraft.index++;
    const chosen = charById(charId);
    room.lastBy = found.idx;
    room.lastText = room.players[current].nick +
      (randomPick ? ' выбирает случайно «' : ' выбирает «') +
      (chosen ? chosen.name : charId) + '».';
    if (room.heroDraft.index >= room.seatOrder.length) {
      finishHeroDraft(room);
    } else {
      broadcast(room);
    }
    return sendJson(res, 200, { ok: true });
  }

  if (url.pathname === '/api/pick') {
    const found = requireRoom(body);
    if (found.error) return sendJson(res, 404, { ok: false, error: found.error });
    const room = found.room;
    if (!room.state || room.state.phase !== 'pick') return sendJson(res, 400, { ok: false, error: 'Сейчас нет сбора руки.', sync: payloadFor(room, found.idx) });
    const seat = room.seatOf ? room.seatOf[found.idx] : found.idx;
    if (seat === undefined || seat === null || !room.state.players[seat]) {
      return sendJson(res, 400, { ok: false, error: 'Не удалось определить место игрока.', sync: payloadFor(room, found.idx) });
    }
    const before = JSON.stringify(room.state);
    const result = E.pickAbility(room.state, body.ability, seat);
    if (!result || !result.ok) {
      room.state = JSON.parse(before);
      return sendJson(res, 400, { ok: false, error: (result && result.text) || 'Так нельзя.', sync: payloadFor(room, found.idx) });
    }
    room.lastBy = seat;
    room.lastText = result.text || '';
    broadcast(room);
    return sendJson(res, 200, { ok: true });
  }

  if (url.pathname === '/api/action') {
    const found = requireRoom(body);
    if (found.error) return sendJson(res, 404, { ok: false, error: found.error });
    const room = found.room;
    if (!room.state) return sendJson(res, 400, { ok: false, error: 'Игра ещё не началась.', sync: payloadFor(room, found.idx) });
    const active = activePlayer(room.state);
    const seat = room.seatOf ? room.seatOf[found.idx] : found.idx;
    if (active !== seat) return sendJson(res, 403, { ok: false, error: 'Сейчас ходит другой игрок.', sync: payloadFor(room, found.idx) });
    const before = JSON.stringify(room.state);
    const result = E.apply(room.state, body.action, body.picks || {});
    if (!result || !result.ok) {
      room.state = JSON.parse(before);
      return sendJson(res, 400, { ok: false, error: (result && result.text) || 'Действие недоступно.', sync: payloadFor(room, found.idx) });
    }
    room.lastBy = seat;
    room.lastText = result.text || '';
    broadcast(room);
    return sendJson(res, 200, { ok: true });
  }

  if (url.pathname === '/api/leave') {
    const room = rooms.get(String(body.code || '').toUpperCase());
    if (!room) return sendJson(res, 200, { ok: true });
    const idx = playerIndex(room, body.token);
    if (idx < 0) return sendJson(res, 200, { ok: true });
    if (room.phase !== 'lobby') {
      room.players[idx].connected = false;
      broadcast(room);
      return sendJson(res, 200, { ok: true });
    }
    room.players.splice(idx, 1);
    room.players.forEach(function (p, i) { p.idx = i; });
    if (!room.players.length) {
      rooms.delete(room.code);
      return sendJson(res, 200, { ok: true });
    }
    room.hostIdx = room.players.findIndex(function (p) { return p.role === 'player'; });
    broadcast(room);
    return sendJson(res, 200, { ok: true });
  }

  return sendJson(res, 404, { ok: false, error: 'Не найдено.' });
}

function serveStatic(req, res, url) {
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); }
  catch (e) { pathname = url.pathname; }
  if (pathname === '/') pathname = '/index.html';
  const filePath = path.resolve(WEB_ROOT, '.' + pathname);
  if (!filePath.startsWith(WEB_ROOT + path.sep) && filePath !== WEB_ROOT) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  fs.readFile(filePath, function (err, data) {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store'
    });
    res.end(data);
  });
}

const server = http.createServer(function (req, res) {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname.startsWith('/api/')) {
    handleApi(req, res, url).catch(function () {
      if (!res.headersSent) sendJson(res, 500, { ok: false, error: 'Ошибка сервера.' });
      else res.end();
    });
    return;
  }
  serveStatic(req, res, url);
});

server.listen(PORT, '0.0.0.0', function () {
  console.log('Онлайн-сервер запущен: http://localhost:' + PORT + '/');
  const nets = os.networkInterfaces();
  Object.keys(nets).forEach(function (name) {
    (nets[name] || []).forEach(function (net) {
      if (net && net.family === 'IPv4' && !net.internal) {
        console.log('Для других устройств в сети: http://' + net.address + ':' + PORT + '/');
      }
    });
  });
  if (process.env.CODESPACE_NAME) {
    const csUrl = 'https://' + process.env.CODESPACE_NAME + '-' + PORT + '.app.github.dev/';
    console.log('Ссылка для игроков (Codespaces): ' + csUrl);
    setTimeout(function () {
      try {
        execFileSync('gh', [
          'codespace', 'ports', 'visibility',
          PORT + ':public',
          '-c', process.env.CODESPACE_NAME
        ], { stdio: 'ignore' });
        console.log('Порт ' + PORT + ' открыт публично.');
      } catch (e) {
        console.log('Не удалось открыть порт автоматически: в панели Ports сделайте ' + PORT + ' публичным.');
      }
    }, 1500);
  }
  console.log('Остановить сервер: Q (Ctrl+C отключён).');
});

let shuttingDown = false;

function shutdownServer() {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log('\nОстановка онлайн-сервера...');
  rooms.forEach(function (room) {
    room.clients.forEach(function (res) {
      try { res.end(); } catch (e) {}
    });
  });
  try {
    if (process.stdin.isTTY) process.stdin.setRawMode(false);
  } catch (e) {}
  server.close(function () { process.exit(0); });
  setTimeout(function () { process.exit(0); }, 1000).unref();
}

process.on('SIGINT', function () {
  console.log('\nCtrl+C отключён. Для остановки нажмите Q.');
});
process.on('SIGTERM', shutdownServer);

if (process.stdin.isTTY) {
  readline.emitKeypressEvents(process.stdin);
  process.stdin.setRawMode(true);
  process.stdin.resume();
  process.stdin.on('keypress', function (str, key) {
    if (!key) return;
    if (key.name === 'q') {
      shutdownServer();
    } else if (key.ctrl && key.name === 'c') {
      console.log('\nCtrl+C отключён. Для остановки нажмите Q.');
    }
  });
}
