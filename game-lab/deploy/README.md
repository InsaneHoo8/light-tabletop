# Свой сервер с автообновлением

Сервер сам забирает обновления из публичного репозитория
`https://github.com/InsaneHoo8/light-tabletop` — токен и доступ к настройкам GitHub
не нужны. Раз в 60 секунд скрипт проверяет ветку `main`. Если там появился новый
коммит, он пересобирает браузерные файлы и перезапускает онлайн-сервер.

После обновления игрокам достаточно обновить страницу (F5).

- Пока идёт партия — выбор героев, сбор руки или бой — обновление ждёт её конца.
  Законченная партия и лобби обновлению не мешают.
- Если новый коммит не собирается или сервер с ним не запускается, скрипт
  откатывается на предыдущую версию и ждёт следующий коммит.
- Незавершённые партии при перезапуске пропадают: сервер хранит комнаты в памяти.

Требуется: Node.js 18 или новее (рекомендуется 22+), git, доступ в интернет,
открытый порт (по умолчанию 8787).

## Linux: установка один раз

Команды для Ubuntu/Debian, от пользователя с `sudo`.

```bash
sudo apt-get update
sudo apt-get install -y git curl ca-certificates
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs
node --version   # должно быть v22.x или новее
```

Создать пользователя и скачать репозиторий:

```bash
sudo useradd --system --create-home --home-dir /var/lib/lighttabletop --shell /usr/sbin/nologin lighttabletop
sudo git clone https://github.com/InsaneHoo8/light-tabletop.git /opt/light-tabletop
sudo chown -R lighttabletop:lighttabletop /opt/light-tabletop
```

Если каталог `/opt/light-tabletop` уже существует, выберите другое имя и
поправьте `WorkingDirectory` в unit-файле.

Поставить сервис (он будет сам запускаться после перезагрузки сервера):

```bash
sudo cp /opt/light-tabletop/game-lab/deploy/light-tabletop.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now light-tabletop
sudo systemctl status light-tabletop --no-pager
```

Логи:

```bash
journalctl -u light-tabletop -f
```

Проверка, что сервер отвечает:

```bash
curl http://127.0.0.1:8787/api/status
```

Чтобы игроки заходили снаружи, откройте порт 8787/TCP, например:

```bash
sudo ufw allow 8787/tcp
```

Если сервер будет стоять за nginx, проксируйте SSE без буферизации — онлайн-сервер
уже отдаёт заголовок `X-Accel-Buffering: no`.

Остановить и запустить вручную:

```bash
sudo systemctl stop light-tabletop
sudo systemctl start light-tabletop
```

Ручной запуск без systemd (для проверки):

```bash
cd /opt/light-tabletop
sudo -u lighttabletop node game-lab/deploy/auto-update.mjs
```

## Windows

Нужны Node.js 22+ и Git for Windows. Дальше в командной строке:

```
git clone https://github.com/InsaneHoo8/light-tabletop.git C:\light-tabletop
cd C:\light-tabletop
node game-lab\deploy\auto-update.mjs
```

Или двойным щелчком: `game-lab\deploy\start-autoupdate.bat`. Окно не закрывать —
в нём работает и сервер, и автообновление. Чтобы сервер запускался после
перезагрузки Windows, добавьте этот bat в Планировщик заданий.

Порт 8787/TCP нужно разрешить в брандмауэре Windows.

## Настройки

Переменные окружения (для systemd — через `sudo systemctl edit light-tabletop`
или в unit-файле):

| Переменная | По умолчанию | Значение |
|---|---|---|
| `PORT` | `8787` | порт сервера |
| `UPDATE_INTERVAL_SECONDS` | `60` | как часто проверять обновления, минимум `5` |
| `DEPLOY_BRANCH` | `main` | ветка репозитория |

После ручного обновления в `/opt/light-tabletop` файлы править не нужно: при
следующем обновлении скрипт сам приведёт их к последнему коммиту `main`.

## Что делает скрипт

`game-lab/deploy/auto-update.mjs` не требует `npm install`. Он:

1. проверяет `git ls-remote origin refs/heads/main`;
2. если коммит новый — делает `git fetch`, `git reset --hard` на него;
3. пересобирает `game-lab/web/build.mjs`, `game-lab/tools/gen-web-pages.mjs`,
   `game-lab/tools/build-en.mjs` — те же шаги, что в публикации на GitHub Pages;
4. спрашивает у работающего сервера `/api/status`, идёт ли партия; во время партии
   ждёт;
5. перезапускает `game-lab/server/online-server.mjs` и через 2,5 секунды
   проверяет, что тот жив; иначе откатывается на прошлый коммит.

Статус `/api/status` возвращает: `rooms`, `players`, `spectators`, `connected`,
`busyGames`, `uptimeSeconds`.
