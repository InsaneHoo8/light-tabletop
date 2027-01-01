/* Локальный онлайн-сервер «Войны за Сосиску».
   Отдаёт статические файлы из game-lab/web и держит комнаты в памяти.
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
const MIN_PLAYERS = 2;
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

function code() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (;;) {
    let out = '';
    for (let i = 0; i < 4; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
    if (!rooms.has(out)) return out;
  }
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
  const st = room.state;
  return {
    code: room.code,
    hostIdx: room.hostIdx,
    you: idx,
    players: room.players.map(function (p, i) {
      return { idx: i, charId: p.charId, connected: !!p.connected };
    }),
    gameStarted: !!st,
    phase: st ? (E.isOver(st) ? 'over' : st.phase) : 'lobby',
    active: st ? activePlayer(st) : null,
    state: st || null,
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

function broadcastLobby(room) {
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

function heroTaken(room, charId, exceptIdx) {
  for (let i = 0; i < room.players.length; i++) {
    if (i === exceptIdx) continue;
    if (room.players[i].charId === charId) return true;
  }
  return false;
}

function requireRoom(input) {
  const codeValue = String(input.code || '').toUpperCase();
  const room = rooms.get(codeValue);
  if (!room) return { error: 'Комната не найдена.' };
  const idx = playerIndex(room, input.token);
  if (idx < 0) return { error: 'Нет доступа к комнате.' };
  return { room: room, idx: idx };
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
    broadcastLobby(room);

    const keep = setInterval(function () {
      try { res.write(': keepalive\n\n'); } catch (e) {}
    }, 15000);
    req.on('close', function () {
      clearInterval(keep);
      room.clients.delete(playerToken);
      room.players[idx].connected = false;
      broadcastLobby(room);
    });
    return;
  }

  if (req.method !== 'POST') return sendJson(res, 404, { ok: false, error: 'Не найдено.' });
  let body;
  try { body = await readJson(req); }
  catch (e) { return sendJson(res, 400, { ok: false, error: 'Некорректный запрос.' }); }

  if (url.pathname === '/api/create') {
    const charId = body.charId;
    if (!validateHero(charId)) return sendJson(res, 400, { ok: false, error: 'Неизвестный персонаж.' });
    const roomCode = code();
    const playerToken = token();
    const room = {
      code: roomCode,
      hostIdx: 0,
      players: [{ idx: 0, token: playerToken, charId: charId, connected: false }],
      state: null,
      lastText: '',
      lastBy: null,
      seq: 0,
      clients: new Map()
    };
    rooms.set(roomCode, room);
    return sendJson(res, 200, { ok: true, code: roomCode, token: playerToken, room: payloadFor(room, 0) });
  }

  if (url.pathname === '/api/join') {
    const room = rooms.get(String(body.code || '').toUpperCase());
    if (!room) return sendJson(res, 404, { ok: false, error: 'Комната не найдена.' });
    if (room.state) return sendJson(res, 400, { ok: false, error: 'Игра уже началась.' });
    if (room.players.length >= MAX_PLAYERS) return sendJson(res, 400, { ok: false, error: 'В комнате уже шесть игроков.' });
    if (!validateHero(body.charId)) return sendJson(res, 400, { ok: false, error: 'Неизвестный персонаж.' });
    if (heroTaken(room, body.charId, -1)) return sendJson(res, 400, { ok: false, error: 'Этот персонаж уже занят.' });
    const playerToken = token();
    const idx = room.players.length;
    room.players.push({ idx: idx, token: playerToken, charId: body.charId, connected: false });
    broadcastLobby(room);
    return sendJson(res, 200, { ok: true, code: room.code, token: playerToken, room: payloadFor(room, idx) });
  }

  if (url.pathname === '/api/hero') {
    const found = requireRoom(body);
    if (found.error) return sendJson(res, 404, { ok: false, error: found.error });
    const room = found.room;
    const idx = found.idx;
    if (room.state) return sendJson(res, 400, { ok: false, error: 'Игра уже началась.' });
    if (!validateHero(body.charId)) return sendJson(res, 400, { ok: false, error: 'Неизвестный персонаж.' });
    if (heroTaken(room, body.charId, idx)) return sendJson(res, 400, { ok: false, error: 'Этот персонаж уже занят.' });
    room.players[idx].charId = body.charId;
    broadcastLobby(room);
    return sendJson(res, 200, { ok: true });
  }

  if (url.pathname === '/api/start') {
    const found = requireRoom(body);
    if (found.error) return sendJson(res, 404, { ok: false, error: found.error });
    const room = found.room;
    if (found.idx !== room.hostIdx) return sendJson(res, 403, { ok: false, error: 'Начать игру может только хост.' });
    if (room.state) return sendJson(res, 400, { ok: false, error: 'Игра уже началась.' });
    if (room.players.length < MIN_PLAYERS) return sendJson(res, 400, { ok: false, error: 'Нужно хотя бы два игрока.' });
    const chars = room.players.map(function (p) { return p.charId; });
    room.state = E.newGame({
      count: chars.length,
      seed: Math.floor(Math.random() * 1000000),
      chars: chars,
      humanIdx: -1,
      humanIdxs: chars.map(function (_, i) { return i; }),
      fairBots: true
    });
    room.lastBy = null;
    room.lastText = 'Игра началась. Сбор руки.';
    broadcast(room);
    return sendJson(res, 200, { ok: true });
  }

  if (url.pathname === '/api/pick') {
    const found = requireRoom(body);
    if (found.error) return sendJson(res, 404, { ok: false, error: found.error });
    const room = found.room;
    if (!room.state || room.state.phase !== 'pick') return sendJson(res, 400, { ok: false, error: 'Сейчас нет сбора руки.', sync: payloadFor(room, found.idx) });
    const owner = E.pickOwner(room.state);
    if (owner !== found.idx) return sendJson(res, 403, { ok: false, error: 'Сейчас выбирает другой игрок.', sync: payloadFor(room, found.idx) });
    const before = JSON.stringify(room.state);
    const result = E.pickAbility(room.state, body.ability);
    if (!result || !result.ok) {
      room.state = JSON.parse(before);
      return sendJson(res, 400, { ok: false, error: (result && result.text) || 'Так нельзя.', sync: payloadFor(room, found.idx) });
    }
    room.lastBy = found.idx;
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
    if (active !== found.idx) return sendJson(res, 403, { ok: false, error: 'Сейчас ходит другой игрок.', sync: payloadFor(room, found.idx) });
    const before = JSON.stringify(room.state);
    const result = E.apply(room.state, body.action, body.picks || {});
    if (!result || !result.ok) {
      room.state = JSON.parse(before);
      return sendJson(res, 400, { ok: false, error: (result && result.text) || 'Действие недоступно.', sync: payloadFor(room, found.idx) });
    }
    room.lastBy = found.idx;
    room.lastText = result.text || '';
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
