#!/bin/bash

BASE="http://localhost:8080/api"
PASS=0; FAIL=0
COOKIE1=/tmp/tc1.txt; COOKIE2=/tmp/tc2.txt

check() {
  if echo "$3" | grep -q "$2"; then
    echo "  ✅ $1"
    ((PASS++))
  else
    echo "  ❌ $1"
    echo "     actual: ${3:0:120}"
    ((FAIL++))
  fi
}

echo "=============================="
echo "  ProShow API 통합 테스트"
echo "=============================="

# 서버 응답 확인
if ! curl -s --max-time 3 "$BASE/projects" > /dev/null 2>&1; then
  echo "❌ 서버가 응답하지 않습니다. start-backend.sh 를 먼저 실행해주세요."
  exit 1
fi

echo ""
echo "⚠️  DB 초기화 후 테스트를 실행합니다..."
docker exec mysql8 mysql -uroot -p1234 proshow -e "
SET FOREIGN_KEY_CHECKS=0;
TRUNCATE TABLE recruit_requests; TRUNCATE TABLE recruits;
TRUNCATE TABLE recruit_wanted_parts; TRUNCATE TABLE recruit_tech_stacks;
TRUNCATE TABLE comments; TRUNCATE TABLE project_likes;
TRUNCATE TABLE project_members; TRUNCATE TABLE project_tech_stacks;
TRUNCATE TABLE projects; TRUNCATE TABLE user_tech_stacks;
SET FOREIGN_KEY_CHECKS=1;
" 2>/dev/null

# 테스트용 유저가 없으면 생성
HASH='$2a$12$KZ3nbkTjhhkEXg/FBev7iucDh2.nE4A4KOaLUBgzoXAjp2peDfajK'
docker exec mysql8 mysql -uroot -p1234 proshow -e "
INSERT IGNORE INTO users (email, nickname, password, role, is_verified, created_at) VALUES
('2025sw01@sc.gyo6.net', 'alice', '$HASH', 'USER', TRUE, NOW()),
('2025sw02@sc.gyo6.net', 'bob',   '$HASH', 'USER', TRUE, NOW());
" 2>/dev/null

rm -f $COOKIE1 $COOKIE2

# -------- AUTH --------
echo ""
echo "[AUTH]"

R=$(curl -s -X POST $BASE/auth/register -H "Content-Type: application/json" \
  -d '{"email":"test@gmail.com","password":"test1234","nickname":"tester"}')
check "잘못된 도메인 차단" "INVALID_EMAIL_DOMAIN" "$R"

curl -s -X POST $BASE/auth/login -c $COOKIE1 -H "Content-Type: application/json" \
  -d '{"email":"2025sw01@sc.gyo6.net","password":"test1234"}' > /dev/null
T1=$(grep "access_token" $COOKIE1 | awk '{print $NF}')
check "alice 로그인" "access_token" "$(cat $COOKIE1)"

curl -s -X POST $BASE/auth/login -c $COOKIE2 -H "Content-Type: application/json" \
  -d '{"email":"2025sw02@sc.gyo6.net","password":"test1234"}' > /dev/null
T2=$(grep "access_token" $COOKIE2 | awk '{print $NF}')
check "bob 로그인" "access_token" "$(cat $COOKIE2)"

R=$(curl -s $BASE/auth/me -H "Cookie: access_token=$T1")
check "내 정보 조회" "alice" "$R"

R=$(curl -s -X POST $BASE/auth/logout -H "Cookie: access_token=$T1" -w "%{http_code}")
check "로그아웃" "200" "$R"
curl -s -X POST $BASE/auth/login -c $COOKIE1 -H "Content-Type: application/json" \
  -d '{"email":"2025sw01@sc.gyo6.net","password":"test1234"}' > /dev/null
T1=$(grep "access_token" $COOKIE1 | awk '{print $NF}')

# -------- USER --------
echo ""
echo "[USER]"

R=$(curl -s $BASE/users/1)
check "유저 프로필 조회 (비로그인)" "alice" "$R"

R=$(curl -s -X PATCH $BASE/users/me -H "Content-Type: application/json" \
  -H "Cookie: access_token=$T1" \
  -d '{"bio":"경북소마고 학생","techStacks":["React","TypeScript"]}')
check "프로필 수정" "경북소마고" "$R"

# -------- PROJECT --------
echo ""
echo "[PROJECT]"

R=$(curl -s -X POST $BASE/projects -H "Content-Type: application/json" \
  -H "Cookie: access_token=$T1" \
  -d '{"title":"테스트 프로젝트","description":"통합 테스트용","type":"TEAM","techStacks":["React","Spring Boot"]}')
PID=$(echo "$R" | python3 -c "import json,sys; print(json.load(sys.stdin)['id'])" 2>/dev/null)
check "프로젝트 생성" "테스트 프로젝트" "$R"

check "프로젝트 목록 조회" "totalElements" "$(curl -s $BASE/projects)"
check "프로젝트 상세 조회" "테스트 프로젝트" "$(curl -s $BASE/projects/$PID)"

R=$(curl -s -X PATCH "$BASE/projects/$PID" -H "Content-Type: application/json" \
  -H "Cookie: access_token=$T1" -d '{"description":"수정된 설명"}')
check "프로젝트 수정" "수정된 설명" "$R"

check "기술스택 필터 조회" "totalElements" "$(curl -s "$BASE/projects?techStack=React")"

# -------- COMMENT & LIKE --------
echo ""
echo "[COMMENT & LIKE]"

R=$(curl -s -X POST "$BASE/projects/$PID/comments" -H "Content-Type: application/json" \
  -H "Cookie: access_token=$T1" -d '{"content":"좋은 프로젝트입니다!"}')
CID=$(echo "$R" | python3 -c "import json,sys; print(json.load(sys.stdin)['id'])" 2>/dev/null)
check "댓글 등록" "좋은 프로젝트입니다" "$R"
check "댓글 목록 조회" "좋은 프로젝트입니다" "$(curl -s $BASE/projects/$PID/comments)"

R=$(curl -s -X POST "$BASE/projects/$PID/like" -H "Cookie: access_token=$T1")
check "좋아요 ON" '"liked":true' "$R"
R=$(curl -s -X POST "$BASE/projects/$PID/like" -H "Cookie: access_token=$T1")
check "좋아요 OFF (토글)" '"liked":false' "$R"

R=$(curl -s -X DELETE "$BASE/projects/$PID/comments/$CID" \
  -H "Cookie: access_token=$T1" -w "%{http_code}")
check "댓글 삭제" "204" "$R"

# -------- RECRUIT --------
echo ""
echo "[RECRUIT]"

R=$(curl -s -X POST $BASE/recruits -H "Content-Type: application/json" \
  -H "Cookie: access_token=$T1" \
  -d '{"title":"팀원 구함","description":"프론트 개발자 모집","headcount":2,"wantedParts":["프론트엔드"],"techStacks":["React"]}')
RID=$(echo "$R" | python3 -c "import json,sys; print(json.load(sys.stdin)['id'])" 2>/dev/null)
check "모집글 등록" "팀원 구함" "$R"
check "모집글 목록 조회" "totalElements" "$(curl -s $BASE/recruits)"
check "모집글 상세 조회" "팀원 구함" "$(curl -s $BASE/recruits/$RID)"

# -------- REQUEST --------
echo ""
echo "[REQUEST]"

R=$(curl -s -X POST "$BASE/recruits/$RID/requests" -H "Content-Type: application/json" \
  -H "Cookie: access_token=$T2" \
  -d '{"receiverId":1,"message":"참여하고 싶습니다!"}' -w "%{http_code}")
check "팀 참여 요청 보내기" "200" "$R"

REQID=$(curl -s $BASE/requests/received -H "Cookie: access_token=$T1" \
  | python3 -c "import json,sys; d=json.load(sys.stdin); print(d[-1]['id'])" 2>/dev/null)

check "받은 요청 조회" "PENDING" "$(curl -s $BASE/requests/received -H "Cookie: access_token=$T1")"
check "보낸 요청 조회" "PENDING" "$(curl -s $BASE/requests/sent -H "Cookie: access_token=$T2")"

# -------- BUSINESS RULE --------
echo ""
echo "[BUSINESS RULE]"

# 중복 요청은 수락 전(PENDING 상태일 때)에 테스트
R=$(curl -s -X POST "$BASE/recruits/$RID/requests" -H "Content-Type: application/json" \
  -H "Cookie: access_token=$T2" -d '{"receiverId":1,"message":"중복"}')
check "중복 요청 차단" "DUPLICATE_REQUEST" "$R"

R=$(curl -s -X PATCH "$BASE/requests/$REQID/accept" -H "Cookie: access_token=$T1" -w "%{http_code}")
check "요청 수락" "200" "$R"
check "수락 후 상태 확인" "ACCEPTED" "$(curl -s $BASE/requests/received -H "Cookie: access_token=$T1")"

R=$(curl -s -X POST "$BASE/recruits/$RID/requests" -H "Content-Type: application/json" \
  -H "Cookie: access_token=$T1" -d '{"receiverId":1,"message":"나"}')
check "자기 자신 요청 차단" "SELF_REQUEST_NOT_ALLOWED" "$R"

# bob도 모집글 만들기 (팀장됨)
curl -s -X POST $BASE/recruits -H "Content-Type: application/json" \
  -H "Cookie: access_token=$T2" \
  -d '{"title":"bob모집","description":"모집","headcount":1,"wantedParts":["백엔드"],"techStacks":["Spring Boot"]}' > /dev/null

R=$(curl -s -X POST "$BASE/recruits/$RID/requests" -H "Content-Type: application/json" \
  -H "Cookie: access_token=$T1" -d '{"receiverId":2,"message":"팀장→팀장"}')
check "팀장↔팀장 요청 차단" "TEAM_LEADER_REQUEST_NOT_ALLOWED" "$R"

R=$(curl -s -X PATCH "$BASE/recruits/$RID/close" -H "Cookie: access_token=$T1" -w "%{http_code}")
check "모집 마감 처리" "200" "$R"
check "마감 상태 확인" "CLOSED" "$(curl -s $BASE/recruits/$RID)"

# -------- RESULT --------
echo ""
echo "=============================="
echo "결과: ✅ $PASS 통과 / ❌ $FAIL 실패"
echo "=============================="
[ $FAIL -eq 0 ] && echo "🎉 모든 테스트 통과!" || echo "⚠️  일부 테스트 실패"

