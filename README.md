# ProShow

경북소프트웨어마이스터고 학생 프로젝트 공유 & 팀 빌딩 플랫폼

## 기술 스택

| 구분 | 기술 |
|------|------|
| Backend | Java 17, Spring Boot 3.2, Spring Security, JPA, MySQL 8, Flyway |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, React Query v5 |
| 인증 | JWT (httpOnly Cookie) |
| 이미지 | Cloudinary |
| 배포 | Render (Backend), Vercel (Frontend) |

---

## 로컬 실행 방법

### 사전 요구 사항
- Docker (MySQL 컨테이너용)
- Java 17+
- Node.js 18+

---

### 1단계 — MySQL 컨테이너 확인/시작

```bash
# 이미 mysql8 컨테이너가 있는 경우 (이 프로젝트 기준)
docker start mysql8

# 없으면 새로 생성
docker run -d \
  --name mysql8 \
  -e MYSQL_ROOT_PASSWORD=1234 \
  -e MYSQL_DATABASE=proshow \
  -p 3306:3306 \
  mysql:8.4
```

> DB는 이미 생성되어 있습니다. 테이블은 Spring Boot 실행 시 Flyway가 자동 생성합니다.

---

### 2단계 — 백엔드 실행

```bash
# 방법 1: 스크립트 사용 (권장)
./start-backend.sh

# 방법 2: 직접 실행
cd backend
./gradlew bootRun
```

- 주소: `http://localhost:8080`
- 첫 실행 시 Gradle 빌드 + Flyway 마이그레이션이 자동 실행됩니다

> **환경변수 없이도 바로 실행됩니다.**
> `application-local.yml`에 로컬용 기본값이 설정되어 있습니다.
> Gmail/Cloudinary 기능을 사용하려면 아래 환경변수를 추가하세요.

```bash
export MAIL_USERNAME=your-gmail@gmail.com
export MAIL_PASSWORD=gmail-app-password-16chars
export CLOUDINARY_CLOUD_NAME=your-cloud-name
export CLOUDINARY_API_KEY=your-api-key
export CLOUDINARY_API_SECRET=your-api-secret
```

---

### 3단계 — 프론트엔드 실행

```bash
# 방법 1: 스크립트 사용 (권장)
./start-frontend.sh

# 방법 2: 직접 실행
cd frontend
npm install
npm run dev
```

- 주소: `http://localhost:5173`
- 백엔드 요청은 Vite 프록시를 통해 `localhost:8080`으로 자동 전달됩니다

---

### 4단계 — API 테스트 실행

백엔드가 실행된 상태에서:

```bash
./test-api.sh
```

30개 케이스 전체 자동 테스트 (DB 초기화 포함)

---

## 가입 조건

`@sc.gyo6.net` 도메인 이메일만 가입 가능합니다.
예) `2025sw14@sc.gyo6.net`

---

## 주요 기능

- 이메일 인증 기반 회원가입 (학교 도메인 전용)
- 프로젝트 등록/수정/삭제 (썸네일, 팀원 관리)
- 좋아요, 댓글
- 팀 빌딩 게시판 — 모집 글 작성 및 참여 요청
- **팀장↔팀장 요청 차단**, 중복 요청 차단, 자기 자신 요청 차단
- JWT httpOnly Cookie 인증

---

## API 엔드포인트

| Method | URL | 설명 | 인증 |
|--------|-----|------|------|
| POST | `/api/auth/register` | 회원가입 | |
| GET  | `/api/auth/verify?token=` | 이메일 인증 | |
| POST | `/api/auth/login` | 로그인 | |
| POST | `/api/auth/logout` | 로그아웃 | ✅ |
| GET  | `/api/auth/me` | 내 정보 | ✅ |
| GET  | `/api/users/{id}` | 유저 프로필 | |
| PATCH | `/api/users/me` | 프로필 수정 | ✅ |
| PATCH | `/api/users/me/image` | 프로필 이미지 | ✅ |
| GET  | `/api/projects` | 프로젝트 목록 | |
| GET  | `/api/projects/{id}` | 프로젝트 상세 | |
| POST | `/api/projects` | 프로젝트 등록 | ✅ |
| PATCH | `/api/projects/{id}` | 프로젝트 수정 | ✅ |
| DELETE | `/api/projects/{id}` | 프로젝트 삭제 | ✅ |
| POST | `/api/projects/{id}/like` | 좋아요 토글 | ✅ |
| GET  | `/api/projects/{id}/comments` | 댓글 목록 | |
| POST | `/api/projects/{id}/comments` | 댓글 등록 | ✅ |
| DELETE | `/api/projects/{id}/comments/{cid}` | 댓글 삭제 | ✅ |
| GET  | `/api/recruits` | 모집 글 목록 | |
| GET  | `/api/recruits/{id}` | 모집 글 상세 | |
| POST | `/api/recruits` | 모집 글 등록 | ✅ |
| PATCH | `/api/recruits/{id}/close` | 모집 마감 | ✅ |
| DELETE | `/api/recruits/{id}` | 모집 글 삭제 | ✅ |
| POST | `/api/recruits/{id}/requests` | 참여 요청 | ✅ |
| GET  | `/api/requests/received` | 받은 요청 목록 | ✅ |
| GET  | `/api/requests/sent` | 보낸 요청 목록 | ✅ |
| PATCH | `/api/requests/{id}/accept` | 요청 수락 | ✅ |
| PATCH | `/api/requests/{id}/reject` | 요청 거절 | ✅ |

---

## 프로젝트 구조

```
proshow/
├── start-backend.sh     ← 백엔드 실행 스크립트
├── start-frontend.sh    ← 프론트엔드 실행 스크립트
├── test-api.sh          ← API 통합 테스트
├── backend/             ← Spring Boot
│   └── src/main/resources/
│       ├── application.yml          (공통 설정)
│       ├── application-local.yml    (로컬 기본값)
│       └── db/migration/            (Flyway SQL V1~V6)
└── frontend/            ← React + Vite
```

---

## 환경변수 (배포 시)

### Backend (Render)
```
SPRING_DATASOURCE_URL=jdbc:mysql://호스트:3306/proshow
SPRING_DATASOURCE_USERNAME=root
SPRING_DATASOURCE_PASSWORD=비밀번호
JWT_SECRET=최소32자이상랜덤문자열
MAIL_USERNAME=gmail주소
MAIL_PASSWORD=앱비밀번호16자리
CLOUDINARY_CLOUD_NAME=클라우드명
CLOUDINARY_API_KEY=API키
CLOUDINARY_API_SECRET=API시크릿
FRONTEND_URL=https://proshow.vercel.app
```

### Frontend (Vercel)
```
VITE_API_BASE_URL=https://proshow-api.onrender.com/api
```
