#!/bin/zsh
set -e

cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo "未检测到 Node.js，请先安装 Node 18+。"
  exit 1
fi

if [ ! -f .env ]; then
  cp .env.example .env
  echo "已创建 .env，请先填入 token 后再次运行 start.command。"
  exit 1
fi

if [ ! -d node_modules/electron ]; then
  echo "安装桌面依赖..."
  npm install
fi

if [ ! -d mcagent-ui/node_modules ]; then
  echo "安装 TS 前端依赖..."
  npm --prefix mcagent-ui install
fi

echo "启动桌面应用..."
npm run start:desktop
