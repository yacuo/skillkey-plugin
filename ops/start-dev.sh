#!/usr/bin/env bash
# SkillKey DSH 插件 —— 本地开发启动。
#
# 流程：本地 API 替身 → 构建客户端 → 停掉目标端口旧实例 → 同步 profile 拷贝 → 拉起 dsh web。
# 启动语义就是「重启」：已有实例一定先被停掉，不会出现双实例抢端口。
#
# 用法:
#   ./ops/start-dev.sh                    # 本地 API + 构建 + 启动（7923 / profile web）
#   ./ops/start-dev.sh --skip-build       # 复用当前构建产物
#   ./ops/start-dev.sh --remote-api       # 不启本地 API，构建时指向 api.skillkey.org
#   ./ops/start-dev.sh --port=8080 --profile=dev --api-port=7843
set -u

PORT=7923
PROFILE=web
SKIP_BUILD=0
USE_LOCAL_API=1
API_PORT=7842

PLUGIN_NAME="dsh-plugin-skillkey"

OPS_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_DIR="$(cd "$OPS_DIR/.." && pwd)"
DSH_HOME="${DSH_HOME:-$HOME/.dsh}"
PROFILE_DIR="$DSH_HOME/profiles/$PROFILE"
TARGET="$PROFILE_DIR/node_modules/$PLUGIN_NAME"
API_ROOT="$REPO_DIR/../skillkey-api/public"
LOG_DIR="$DSH_HOME/logs"

for arg in "$@"; do
  case "$arg" in
    --port=*) PORT="${arg#*=}" ;;
    --profile=*) PROFILE="${arg#*=}" ;;
    --skip-build) SKIP_BUILD=1 ;;
    --remote-api) USE_LOCAL_API=0 ;;
    --api-port=*) API_PORT="${arg#*=}" ;;
    *) echo "[start-dev] unknown argument: $arg" >&2; exit 1 ;;
  esac
done

LOG_FILE="$LOG_DIR/dsh-web-${PORT}.log"
API_LOG="$LOG_DIR/skillkey-api-${API_PORT}.log"

command -v dsh >/dev/null 2>&1 || {
  echo "[start-dev] error: 'dsh' command not found in PATH — install the DeepSeek CLI first." >&2
  exit 1
}

mkdir -p "$LOG_DIR"

pids_on_port() {
  lsof -ti "tcp:$1" -sTCP:LISTEN 2>/dev/null || true
}

# ── 0. 本地 API 替身 ──────────────────────────────────────────────────────
# 生产 api.skillkey.org 还没有 /index.en.json 时，用它提供同源数据与 CORS。
start_local_api() {
  [[ "$USE_LOCAL_API" -eq 1 ]] || {
    echo "[start-dev] using remote API (--remote-api)"
    return 0
  }

  [[ -f "$API_ROOT/index.en.json" ]] || {
    echo "[start-dev] error: $API_ROOT/index.en.json missing." >&2
    echo "[start-dev] build it once:  (cd $REPO_DIR/../skillkey-api && npm run build)" >&2
    echo "[start-dev] or skip local data with --remote-api." >&2
    exit 1
  }

  if [[ -n "$(pids_on_port "$API_PORT")" ]]; then
    echo "[start-dev] local API already listening on $API_PORT"
    return 0
  fi

  echo "[start-dev] starting local API on 127.0.0.1:${API_PORT}…"
  nohup node "$OPS_DIR/serve-api.mjs" --port="$API_PORT" >>"$API_LOG" 2>&1 &
  for _ in $(seq 1 40); do # up to 10s
    if curl -sf -o /dev/null "http://127.0.0.1:$API_PORT/index.en.json"; then
      echo "[start-dev] local API ready: http://127.0.0.1:$API_PORT/index.en.json"
      return 0
    fi
    sleep 0.25
  done
  echo "[start-dev] error: local API did not start — tail of $API_LOG:" >&2
  tail -n 20 "$API_LOG" 2>/dev/null >&2 || true
  exit 1
}

# ── 1. 构建 ───────────────────────────────────────────────────────────────
# profile 里跑的是 client/client.js，源码改动不构建就看不到效果。
build_plugin() {
  [[ "$SKIP_BUILD" -eq 1 ]] && { echo "[start-dev] skipping build (--skip-build)"; return 0; }
  [[ -d "$REPO_DIR/node_modules" ]] || {
    echo "[start-dev] error: dependencies not installed — run 'npm install' in $REPO_DIR first." >&2
    exit 1
  }

  local api_base="https://api.skillkey.org"
  [[ "$USE_LOCAL_API" -eq 1 ]] && api_base="http://127.0.0.1:$API_PORT"

  echo "[start-dev] building client bundle (API: $api_base)…"
  (cd "$REPO_DIR" && SKILLKEY_API_BASE="$api_base" npm run build) \
    || { echo "[start-dev] build failed — rerun 'npm run build' to see errors" >&2; exit 1; }
  echo "[start-dev] build done."
}

# ── 2. 停旧实例 ───────────────────────────────────────────────────────────
stop_existing() {
  bash "$OPS_DIR/stop-dev.sh" --port="$PORT" --profile="$PROFILE" --api-port="$API_PORT" --keep-api || exit 1
}

# 清理 DSH 全局写锁残留：强杀进程时 credentials 写锁可能留下 0 字节空锁，
# 正常应含 PID；空锁无法 takeover，会让下次启动在 withFileLock 上超时。
clear_stale_locks() {
  local lock="$DSH_HOME/.credentials.yaml.lock"
  [[ -f "$lock" && ! -s "$lock" ]] || return 0
  rm -f "$lock"
  echo "[start-dev] cleared stale credentials lock"
}

# ── 3. 同步 profile 拷贝 ──────────────────────────────────────────────────
# pnpm 是「拷贝」而不是软链，重新构建不会刷新 profile 里的那份拷贝；
# 不同步就会继续跑旧代码，或在文件改名后 ERR_MODULE_NOT_FOUND。
sync_profile_plugin() {
  if [[ ! -d "$TARGET" ]]; then
    echo "[start-dev] error: $TARGET not found." >&2
    echo "[start-dev] install it once into the profile, then rerun:" >&2
    echo "           dsh plugin --profile $PROFILE add file:$REPO_DIR" >&2
    exit 1
  fi
  [[ -f "$REPO_DIR/client/client.js" ]] || {
    echo "[start-dev] error: client/client.js missing — build first." >&2
    exit 1
  }
  [[ -f "$REPO_DIR/index.js" ]] || {
    echo "[start-dev] error: index.js missing — the host half is required." >&2
    exit 1
  }

  echo "[start-dev] syncing $PROFILE plugin copy from $REPO_DIR …"
  rsync -a --delete "$REPO_DIR/client/" "$TARGET/client/" \
    || { echo "[start-dev] error: failed to sync client/ — aborting." >&2; exit 1; }
  rsync -a "$REPO_DIR/index.js" "$TARGET/index.js" \
    || { echo "[start-dev] error: failed to sync index.js — aborting." >&2; exit 1; }
  rsync -a "$REPO_DIR/package.json" "$TARGET/package.json" \
    || { echo "[start-dev] error: failed to sync package.json — aborting." >&2; exit 1; }
  [[ -f "$REPO_DIR/cordis.patch.yml" ]] && rsync -a "$REPO_DIR/cordis.patch.yml" "$TARGET/cordis.patch.yml"
  echo "[start-dev] plugin copy is up to date."
}

# ── 4. 启动 ───────────────────────────────────────────────────────────────
start_fresh() {
  nohup dsh web --port "$PORT" >>"$LOG_FILE" 2>&1 &
  local pid=$!
  echo "[start-dev] starting dsh web (pid $pid) on port $PORT"
  for _ in $(seq 1 67); do # up to 20s
    if [[ -n "$(pids_on_port "$PORT")" ]]; then
      echo "[start-dev] dsh web is up: http://localhost:$PORT"
      echo "[start-dev] log: $LOG_FILE"
      if command -v curl >/dev/null 2>&1; then
        curl -s -o /dev/null --max-time 15 "http://127.0.0.1:$PORT" \
          || echo "[start-dev] warning: port is up but HTTP check failed — see $LOG_FILE" >&2
      fi
      # 等宿主完全稳定再退出：启动早期父 shell 退出可能连带终止 dsh web。
      sleep 8
      return 0
    fi
    sleep 0.3
  done
  echo "[start-dev] dsh web did not report a listener within 20s — tail of $LOG_FILE:" >&2
  tail -n 30 "$LOG_FILE" 2>/dev/null >&2 || true
  exit 1
}

start_local_api
build_plugin
stop_existing
clear_stale_locks
sync_profile_plugin
start_fresh
