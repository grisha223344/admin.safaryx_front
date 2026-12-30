#!/bin/sh
set -eu

cd /app

export HOME="${HOME:-/tmp}"
export npm_config_cache="${npm_config_cache:-/tmp/npm-cache}"
mkdir -p "$npm_config_cache"

if [ ! -d node_modules/next ]; then
  npm ci
fi

exec "$@"
