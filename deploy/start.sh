#!/bin/bash
# V4.0 生产模式启动脚本
PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$PROJECT_DIR"

pkill -f "next start -p 3001" 2>/dev/null || true
sleep 2

mkdir -p logs
nohup npx next start -p 3001 > logs/app.log 2>&1 &
PID=$!

echo "博物馆消防安全标准化系统 V4.0 已启动"
echo "  PID:    $PID"
echo "  端口:   3001"
echo "  地址:   http://localhost:3001"
echo "  日志:   logs/app.log"
echo "  停止:   kill $PID"
