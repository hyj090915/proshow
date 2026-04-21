#!/bin/bash
set -e

echo "=============================="
echo "  ProShow Frontend 시작"
echo "=============================="

cd "$(dirname "$0")/frontend"

# node_modules 없으면 설치
if [ ! -d "node_modules" ]; then
  echo ""
  echo "[1] npm 패키지 설치 중..."
  npm install
  echo "  ✅ 설치 완료"
fi

echo ""
echo "[2] Vite 개발 서버 시작..."
echo "  주소: http://localhost:5173"
echo ""

npm run dev

