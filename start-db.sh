#!/bin/bash

# Google OAuth 授权服务启动脚本（数据库版本，无代理模式）

echo "🚀 启动 Google OAuth 授权服务（数据库版本）..."
echo ""

# 禁用所有代理
unset http_proxy
unset https_proxy
unset all_proxy
unset HTTP_PROXY
unset HTTPS_PROXY
unset ALL_PROXY

echo "✅ 已禁用代理环境变量"
echo ""

# 检查 Node.js 版本
echo "📋 检查环境..."
if ! command -v node &> /dev/null; then
    echo "❌ 错误: 未安装 Node.js"
    echo "   请访问 https://nodejs.org 安装 Node.js >= 20.0.0"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 20 ]; then
    echo "❌ 错误: Node.js 版本过低"
    echo "   当前版本: $(node -v)"
    echo "   要求版本: >= 20.0.0"
    exit 1
fi

echo "✅ Node.js 版本: $(node -v)"
echo ""

# 安装后端依赖
cd backend

if [ ! -d "node_modules" ]; then
    echo "📦 安装后端依赖..."
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ 依赖安装失败"
        exit 1
    fi
    echo "✅ 依赖安装完成"
    echo ""
fi

# 检查数据库依赖
if [ ! -d "node_modules/better-sqlite3" ]; then
    echo "📦 安装数据库依赖..."
    npm install better-sqlite3
    if [ $? -ne 0 ]; then
        echo "❌ 数据库依赖安装失败"
        exit 1
    fi
    echo "✅ 数据库依赖安装完成"
    echo ""
fi

# 停止旧的服务
echo "🔄 检查并停止旧服务..."
pkill -f "node server" 2>/dev/null && echo "✅ 已停止旧服务" || echo "ℹ️  没有运行中的服务"
sleep 1
echo ""

# 启动后端服务（数据库版本，无代理）
echo "🔧 启动数据库版本后端服务（无代理模式）..."
echo ""
node server-db.js &
BACKEND_PID=$!

# 等待后端启动
sleep 2

# 检查后端是否启动成功
if ! kill -0 $BACKEND_PID 2>/dev/null; then
    echo "❌ 后端服务启动失败"
    exit 1
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ 数据库版本服务启动成功（无代理模式）！"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📡 后端 API: http://localhost:3001"
echo "💾 数据库文件: $(pwd)/data/accounts.db"
echo "📖 API 文档: file://$(pwd)/../API-DATABASE.md"
echo ""
echo "⭐ 新功能:"
echo "   - 支持重复账号名称"
echo "   - 唯一 ID 标识"
echo "   - oauth_creds.json 格式导出"
echo "   - SQLite 数据库存储"
echo ""
echo "💡 使用方法:"
echo "   1. 在浏览器中打开前端页面"
echo "   2. 或运行: open ../frontend/index.html (macOS)"
echo ""
echo "🔗 关键 API:"
echo "   - GET /api/oauth-creds           # 获取所有凭据"
echo "   - GET /api/oauth-creds?id=1      # 获取指定 ID 凭据"
echo "   - GET /api/oauth-creds?name=xxx  # 获取指定名称凭据"
echo ""
echo "🛑 停止服务:"
echo "   按 Ctrl+C 或运行: kill $BACKEND_PID"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# 尝试自动打开前端页面
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    open ../frontend/index.html
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    # Linux
    xdg-open ../frontend/index.html 2>/dev/null
fi

# 保持脚本运行
wait $BACKEND_PID
