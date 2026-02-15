#!/bin/bash

echo "========================================"
echo "       政务服务平台 启动脚本"
echo "========================================"
echo ""

cd "$(dirname "$0")"

if [ ! -d "node_modules" ]; then
    echo "[信息] 首次运行，正在安装依赖..."
    npm install
    echo ""
fi

echo "[信息] 正在启动服务器..."
echo ""
echo "========================================"
echo "  用户端: http://localhost:3000"
echo "  管理后台: http://localhost:3000/admin"
echo "========================================"
echo ""
echo "[提示] 按 Ctrl+C 停止服务器"
echo ""

# 尝试打开浏览器
if command -v xdg-open &> /dev/null; then
    xdg-open http://localhost:3000
elif command -v open &> /dev/null; then
    open http://localhost:3000
fi

npm start
