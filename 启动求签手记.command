#!/bin/zsh
cd "${0:A:h}"
if [[ -x .venv/bin/python3 ]]; then
  YIDUAN_PYTHON="$PWD/.venv/bin/python3"
elif [[ -x "$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3" ]]; then
  YIDUAN_PYTHON="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3"
else
  YIDUAN_PYTHON=$(command -v python3)
fi
if [[ -z "$YIDUAN_PYTHON" ]] || ! "$YIDUAN_PYTHON" -c 'import pypdf,pypdfium2,PIL,reportlab' 2>/dev/null; then
  print '请先按 README.zh-CN.md 创建 .venv 并安装 requirements.txt 中的依赖。'
  read '?按回车退出。'
  exit 1
fi
if curl -fsS --max-time 2 http://127.0.0.1:8765/api/health >/dev/null 2>&1; then
  open 'http://127.0.0.1:8765'
  exit 0
fi
"$YIDUAN_PYTHON" server.py --port 8765 &
YIDUAN_SERVER_PID=$!
trap 'kill "$YIDUAN_SERVER_PID" 2>/dev/null' EXIT INT TERM
for ((i=0; i<30; i++)); do
  if curl -fsS --max-time 1 http://127.0.0.1:8765/api/health >/dev/null 2>&1; then
    open 'http://127.0.0.1:8765'
    break
  fi
  if ! kill -0 "$YIDUAN_SERVER_PID" 2>/dev/null; then
    print '启动失败，请查看上方错误和 README.zh-CN.md。'
    exit 1
  fi
  sleep 1
done
print '关闭此窗口或按 Ctrl+C 可停止程序。记录保存在浏览器中。'
wait "$YIDUAN_SERVER_PID"
