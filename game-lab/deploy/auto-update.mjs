/* Автообновление онлайн-сервера «Войны за Сосиску».

   Запуск на сервере (один раз):  node game-lab/deploy/auto-update.mjs

   Скрипт держит сервер запущенным и следит за веткой main в репозитории origin.
   Появился новый коммит — пересобирает браузерные файлы и перезапускает сервер.
   Пока идёт партия (выбор героев, сбор руки, бой), обновление ждёт её окончания.

   Настройки через переменные окружения:
     PORT                     порт сервера, по умолчанию 8787
     UPDATE_INTERVAL_SECONDS  как часто проверять обновления, по умолчанию 60 (минимум 5)
     DEPLOY_BRANCH            ветка, по умолчанию main

   Зависимостей нет: нужны только Node.js 18+ и git. */

import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '..', '..');
const PORT = Number(process.env.PORT || 8787);
const BRANCH = process.env.DEPLOY_BRANCH || 'main';
const rawInterval = Number(process.env.UPDATE_INTERVAL_SECONDS || 60);
const INTERVAL_MS = (Number.isFinite(rawInterval) ? Math.max(5, rawInterval) : 60) * 1000;

const BUILD_STEPS = [
  'game-lab/web/build.mjs',
  'game-lab/tools/gen-web-pages.mjs',
  'game-lab/tools/build-en.mjs'
];

let child = null;
let quitting = false;
let updating = false;
let failedCommit = null;
let pendingNotice = null;

function log(message) {
  const time = new Date().toLocaleTimeString('ru-RU', { hour12: false });
  console.log('[' + time + '] ' + message);
}

function sleep(ms) {
  return new Promise(function (resolve) { setTimeout(resolve, ms); });
}

function errorText(error) {
  return String((error && error.stderr) || (error && error.message) || error)
    .trim()
    .split(/\r?\n/)[0];
}

function git(args) {
  return execFileSync('git', args, {
    cwd: REPO,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe']
  }).trim();
}

function localCommit() {
  return git(['rev-parse', 'HEAD']);
}

function remoteCommit() {
  try {
    const out = git(['ls-remote', 'origin', 'refs/heads/' + BRANCH]);
    const first = out.split(/\r?\n/)[0] || '';
    const sha = first.split(/\s+/)[0];
    return /^[0-9a-f]{40}$/.test(sha) ? sha : null;
  } catch (error) {
    log('Не удалось проверить репозиторий: ' + errorText(error));
    return null;
  }
}

function buildWeb() {
  for (const script of BUILD_STEPS) {
    log('Сборка: ' + script);
    execFileSync(process.execPath, [script], { cwd: REPO, stdio: 'inherit' });
  }
}

function serverStatus() {
  return new Promise(function (resolve) {
    const req = http.get({
      hostname: '127.0.0.1',
      port: PORT,
      path: '/api/status',
      timeout: 1500
    }, function (res) {
      let raw = '';
      res.setEncoding('utf8');
      res.on('data', function (chunk) { raw += chunk; });
      res.on('end', function () {
        try { resolve(JSON.parse(raw)); }
        catch (error) { resolve(null); }
      });
    });
    req.on('timeout', function () { req.destroy(); resolve(null); });
    req.on('error', function () { resolve(null); });
  });
}

function launch() {
  const c = spawn(process.execPath, ['game-lab/server/online-server.mjs'], {
    cwd: REPO,
    stdio: 'inherit',
    env: process.env
  });
  c.exited = false;
  c.exitPromise = new Promise(function (resolve) {
    c.once('exit', function (code, signal) {
      c.exited = true;
      const wasCurrent = child === c;
      if (wasCurrent) child = null;
      resolve({ code: code, signal: signal });
      if (!wasCurrent || quitting) return;
      if (code === 0) {
        log('Сервер остановлен (Q). Автообновление завершено.');
        quitting = true;
        process.exit(0);
      }
      log('Сервер завершился неожиданно (код ' + code + '). Перезапуск через 3 с.');
      setTimeout(function () {
        if (!quitting && !updating && !child) launch();
      }, 3000);
    });
  });
  child = c;
  return c;
}

async function stopServer() {
  const c = child;
  if (!c) return;
  child = null;
  try { c.kill('SIGTERM'); } catch (error) { /* уже не работает */ }
  await Promise.race([c.exitPromise, sleep(5000)]);
  if (!c.exited) {
    try { c.kill('SIGKILL'); } catch (error) { /* уже не работает */ }
    await c.exitPromise;
  }
}

async function startAndCheck() {
  const c = launch();
  await sleep(2500);
  return child === c && !c.exited;
}

async function applyCommit(target) {
  const old = localCommit();
  updating = true;
  try {
    log('Обновляюсь: ' + old.slice(0, 8) + ' → ' + target.slice(0, 8) + '...');
    try {
      git(['fetch', '--quiet', 'origin', BRANCH]);
      git(['reset', '--hard', target]);
    } catch (error) {
      log('Не удалось получить обновление: ' + errorText(error));
      return false;
    }
    try {
      buildWeb();
    } catch (error) {
      failedCommit = target;
      log('Сборка новой версии не удалась: ' + errorText(error));
      log('Возвращаюсь на ' + old.slice(0, 8) + '...');
      try {
        git(['reset', '--hard', old]);
        buildWeb();
      } catch (error2) {
        log('Сборка старой версии не удалась: ' + errorText(error2));
      }
      return false;
    }
    if (child) {
      await stopServer();
      if (!(await startAndCheck())) {
        failedCommit = target;
        log('Новая версия не запустилась. Возвращаюсь на ' + old.slice(0, 8) + '...');
        await stopServer();
        try {
          git(['reset', '--hard', old]);
          buildWeb();
        } catch (error) {
          log('Сборка старой версии не удалась: ' + errorText(error));
        }
        launch();
        return false;
      }
    }
    log('Готово: сервер работает на ' + target.slice(0, 8) + '.');
    return true;
  } finally {
    updating = false;
  }
}

async function startup() {
  let target = localCommit();
  const remote = remoteCommit();
  if (remote && remote !== target) {
    if (await applyCommit(remote)) target = remote;
    else failedCommit = remote;
  } else {
    try {
      buildWeb();
    } catch (error) {
      log('Сборка не удалась: ' + errorText(error) + '. Запускаю версию из репозитория как есть.');
      try { git(['reset', '--hard', target]); } catch (error2) { /* нет файлов — не беда */ }
    }
  }
  if (!(await startAndCheck())) {
    log('Сервер не запустился. Проверьте, что порт ' + PORT + ' свободен, и лог выше.');
    process.exit(1);
  }
  log('Сервер запущен на порту ' + PORT + '. Проверка обновлений каждые ' + (INTERVAL_MS / 1000) + ' с.');
}

async function checkOnce() {
  if (quitting) return;
  const remote = remoteCommit();
  if (!remote) return;
  if (remote === localCommit()) return;
  if (remote === failedCommit) return;

  if (child) {
    const info = await serverStatus();
    if (!info) {
      log('Сервер не отвечает на запрос о состоянии — обновление отложено.');
      return;
    }
    if (Number(info.busyGames) > 0) {
      if (pendingNotice !== remote) {
        pendingNotice = remote;
        log('Доступно обновление ' + remote.slice(0, 8) + ', но идёт партия — жду её окончания.');
      }
      return;
    }
  }

  pendingNotice = null;
  await applyCommit(remote);
}

async function loop() {
  while (!quitting) {
    try {
      await checkOnce();
    } catch (error) {
      log('Ошибка проверки обновлений: ' + errorText(error));
    }
    await sleep(INTERVAL_MS);
  }
}

function shutdown() {
  if (quitting) return;
  quitting = true;
  log('Останавливаю сервер...');
  stopServer().finally(function () { process.exit(0); });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

const nodeMajor = Number(process.versions.node.split('.')[0]);
if (!Number.isInteger(nodeMajor) || nodeMajor < 18) {
  console.error('Нужен Node.js 18 или новее. Сейчас: ' + process.version);
  process.exit(1);
}
if (!fs.existsSync(path.join(REPO, '.git'))) {
  console.error('Это не git-копия репозитория. Скачайте проект командой git clone.');
  process.exit(1);
}

startup().then(loop).catch(function (error) {
  log('Остановка из-за ошибки: ' + errorText(error));
  process.exit(1);
});
