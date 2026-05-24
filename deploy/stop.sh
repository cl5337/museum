#!/bin/bash
# V4.0 停止脚本
echo "正在停止博物馆消防安全标准化系统..."
pkill -f "next start -p 3001" 2>/dev/null && echo "已停止" || echo "未发现运行中的进程"
pkill -f "next dev" 2>/dev/null && echo "已停止开发服务器" || true
