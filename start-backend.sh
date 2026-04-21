#!/bin/bash
set -e

echo "=============================="
echo "  ProShow Backend 시작"
echo "=============================="

# 1. MySQL 컨테이너 확인
echo ""
echo "[1] MySQL 컨테이너 확인..."
if ! docker ps | grep -q "mysql8"; then
  echo "  ⚠️  mysql8 컨테이너가 실행 중이지 않습니다."
  echo "  아래 명령어로 시작해주세요:"
  echo "  docker start mysql8"
  exit 1
fi
echo "  ✅ MySQL 실행 중"

# 2. 포트 충돌 확인 및 기존 프로세스 종료
if lsof -ti:8080 > /dev/null 2>&1; then
  echo ""
  echo "[2] 8080 포트 사용 중 → 기존 프로세스 종료..."
  lsof -ti:8080 | xargs kill -9 2>/dev/null || true
  sleep 1
  echo "  ✅ 종료 완료"
fi

# 3. 백엔드 실행
echo ""
echo "[3] Spring Boot 서버 시작..."
echo "  (처음 실행 시 빌드에 1-2분 소요될 수 있습니다)"
echo ""

cd "$(dirname "$0")/backend"
./gradlew bootRun

