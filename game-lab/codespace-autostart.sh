#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/.."

if node -e "const http=require('http'); const r=http.get('http://127.0.0.1:8787/', res=>{res.resume();process.exit(0)}); r.on('error',()=>process.exit(1)); r.setTimeout(800,()=>{r.destroy();process.exit(1)});" >/dev/null 2>&1; then
  exit 0
fi

nohup node game-lab/server/online-server.mjs >> /tmp/light-tabletop-online.log 2>&1 &
echo $! > /tmp/light-tabletop-online.pid
