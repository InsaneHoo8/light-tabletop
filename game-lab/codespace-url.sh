#!/usr/bin/env bash
cd "$(dirname "$0")/.."

if [ -n "$CODESPACE_NAME" ]; then
  echo ""
  echo "Онлайн-сервер: https://${CODESPACE_NAME}-8787.app.github.dev/"
  echo "Это ссылка для игроков. Если сервер не отвечает, откройте терминал и выполните: bash game-lab/start-online.sh"
  echo ""
fi
