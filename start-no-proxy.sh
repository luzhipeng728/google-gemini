#!/bin/bash

# Google OAuth 授权服务启动脚本（无代理模式）

echo "🚀 启动 Google OAuth 授权服务（无代理模式）..."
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

# 停止旧的服务
echo "🔄 检查并停止旧服务..."
pkill -f "node server.js" 2>/dev/null && echo "✅ 已停止旧服务" || echo "ℹ️  没有运行中的服务"
sleep 1
echo ""

# 启动后端服务（无代理）
echo "🔧 启动后端服务（无代理模式）..."
echo ""
node server.js &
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
echo "✅ 服务启动成功（无代理模式）！"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📡 后端 API: http://localhost:3001"
echo "🌐 前端页面: file://$(pwd)/../frontend/index.html"
echo ""
echo "⚠️  重要提示:"
echo "   - 服务运行在无代理模式下"
echo "   - 可以正常访问 Google OAuth 服务器"
echo "   - 授权流程应该可以正常工作了"
echo ""
echo "💡 使用方法:"
echo "   1. 在浏览器中打开前端页面"
echo "   2. 或运行: open ../frontend/index.html (macOS)"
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
