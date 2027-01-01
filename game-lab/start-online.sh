#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/.."
node game-lab/server/online-server.mjs
