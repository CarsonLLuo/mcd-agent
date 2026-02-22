#!/bin/bash

# MCDAgent Python 后端启动脚本

echo "🚀 启动 MCDAgent Python 后端..."

# 检查 Python 环境
if ! command -v python3 &> /dev/null; then
    echo "❌ 未找到 Python 3，请先安装 Python 3.9+"
    exit 1
fi

# 进入后端目录
cd "$(dirname "$0")/backend"

# 检查虚拟环境
if [ ! -d "venv" ]; then
    echo "📦 创建 Python 虚拟环境..."
    python3 -m venv venv
fi

# 激活虚拟环境
echo "🔧 激活虚拟环境..."
source venv/bin/activate

# 安装依赖
if [ ! -f "venv/.installed" ]; then
    echo "📥 安装 Python 依赖..."
    pip install --upgrade pip
    pip install -r requirements.txt
    touch venv/.installed
    echo "✅ 依赖安装完成"
fi

# 检查 .env 文件
if [ ! -f "../.env" ]; then
    echo "⚠️  未找到 .env 文件，请先配置环境变量"
    exit 1
fi

# 启动服务
echo "🎯 启动 FastAPI 服务..."
python main.py
