#!/bin/bash
# ============================================================
# 博物馆消防安全标准化系统 V4.0 - 一键部署脚本
# 三大铁律 × 四大军团 × 27张表
# ============================================================
set -e

echo "============================================"
echo "  博物馆消防安全标准化系统 V4.0 决战版"
echo "  一键部署脚本"
echo "============================================"

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$PROJECT_DIR"
echo "项目目录: $PROJECT_DIR"

# ── 1. 检查环境 ──
echo ""
echo "【步骤1】检查运行环境..."
if command -v node &> /dev/null; then
    echo "  ✅ Node.js: $(node -v)"
else
    echo "  ❌ 未检测到 Node.js，请先安装 Node.js 18+"
    exit 1
fi

PKG_MANAGER="npm"
if command -v bun &> /dev/null; then
    echo "  ✅ Bun: $(bun -v)"
    PKG_MANAGER="bun"
else
    echo "  ⚠️ 未检测到 Bun，将使用 npm"
fi

# ── 2. 安装依赖 ──
echo ""
echo "【步骤2】安装项目依赖..."
if [ "$PKG_MANAGER" = "bun" ]; then bun install; else npm install; fi
echo "  ✅ 依赖安装完成"

# ── 3. 生成Prisma客户端 ──
echo ""
echo "【步骤3】生成Prisma客户端..."
npx prisma generate
echo "  ✅ Prisma客户端生成完成"

# ── 4. 初始化数据库 ──
echo ""
echo "【步骤4】初始化数据库..."
DB_FILE="$PROJECT_DIR/db/custom.db"
if [ -f "$DB_FILE" ]; then
    read -p "  检测到已有数据库，是否重置？(y/N): " RESET_DB
    if [ "$RESET_DB" = "y" ] || [ "$RESET_DB" = "Y" ]; then
        rm -f "$DB_FILE" "${DB_FILE}-journal"
    fi
fi
if [ ! -f "$DB_FILE" ]; then
    mkdir -p "$PROJECT_DIR/db"
    npx prisma db push --skip-generate
    echo "  ✅ 数据库表结构创建完成"
    if [ "$PKG_MANAGER" = "bun" ]; then bunx tsx prisma/seed.ts; else npx tsx prisma/seed.ts; fi
    echo "  ✅ 种子数据初始化完成（335条）"
else
    echo "  ✅ 使用现有数据库"
fi

# ── 5. 构建生产版本 ──
echo ""
echo "【步骤5】构建生产版本..."
if [ "$PKG_MANAGER" = "bun" ]; then bun run build; else npm run build; fi
echo "  ✅ 生产版本构建完成"

# ── 6. 完成 ──
echo ""
echo "============================================"
echo "  🎉 部署完成！"
echo "============================================"
echo ""
echo "  启动命令："
echo "    开发模式: bun run dev"
echo "    生产模式: npx next start -p 3001"
echo ""
echo "  访问地址: http://localhost:3001"
echo ""
echo "  12个功能Tab："
echo "    🚨 指挥驾驶舱  🏛️ 单位信息  👥 组织与职责"
echo "    📋 制度规程    🔥 重点部位  🔍 日常巡查"
echo "    📝 月度检查    ⚠️ 风险预警  📈 年度评估"
echo "    🌱 安全文化    📁 年度档案  ✅ 质量校验"
echo ""
echo "  三大铁律已注入："
echo "    🛡️ 生命至上：疏散优先一票否决"
echo "    🏗️ 物理底座：五大功能红绿灯"
echo "    🌱 文化铸魂：安全文化趋势演进"
echo "============================================"
