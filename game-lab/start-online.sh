#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/.."

if node -e "const http=require('http'); const r=http.get('http://127.0.0.1:8787/', res=>{res.resume();process.exit(0)}); r.on('error',()=>process.exit(1)); r.setTimeout(800,()=>{r.destroy();process.exit(1)});" >/dev/null 2>&1; then
  echo "Онлайн-сервер уже запущен."
  if [ -n "$CODESPACE_NAME" ]; then
    echo "Ссылка для игроков: https://${CODESPACE_NAME}-8787.app.github.dev/"
  fi
  exit 0
fi

node game-lab/server/online-server.mjs
