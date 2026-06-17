# 테트리스 (교육용)

HTML, CSS, JavaScript만 사용하는 브라우저 테트리스 게임입니다.  
빌드 도구나 외부 라이브러리 없이 동작하며, 프론트엔드 입문자가 게임 로직과 DOM 렌더링을 단계적으로 학습할 수 있도록 구성했습니다.

## 실행 방법

### 로컬에서 바로 실행

1. 저장소를 클론하거나 ZIP으로 받아 폴더를 연다.
2. `index.html`을 더블 클릭하거나 브라우저 창으로 드래그한다.
3. 게임 보드, 점수, 시작/재시작 버튼, 조작법 안내가 보이면 정상이다.

### Live Server 사용 (선택)

VS Code / Cursor의 **Live Server** 확장을 사용하면 저장 시 자동 새로고침으로 확인할 수 있다.

1. `index.html`을 연다.
2. 에디터에서 **Go Live**를 클릭한다.

> 이 프로젝트는 `npm install`이나 빌드 과정이 필요하지 않다.

## 조작법

| 키 | 동작 |
|----|------|
| `ArrowLeft` (←) | 왼쪽으로 한 칸 이동 |
| `ArrowRight` (→) | 오른쪽으로 한 칸 이동 |
| `ArrowDown` (↓) | 한 칸 빠르게 내리기 |
| `ArrowUp` (↑) | 시계 방향 90° 회전 |
| `Space` | hard drop (바닥 또는 장애물까지 즉시 낙하) |

- 모든 조작은 `canMove()` 충돌 판정을 통과할 때만 적용된다.
- 회전 후 벽이나 고정 블록과 겹치면 회전은 취소된다.
- **시작** / **재시작** 버튼으로 게임을 초기화할 수 있다.

## 구현 기능

| 영역 | 내용 |
|------|------|
| 보드 | 10열 × 20행 CSS Grid |
| 블록 | I, O, T, S, Z, J, L 7종 테트로미노 |
| 렌더링 | `renderBoard()`, `drawPiece()`, `createPiece()` 분리 |
| 낙하 | 일정 간격 자동 낙하 (`DROP_INTERVAL`) |
| 충돌 | `canMove(piece, dx, dy, matrix)` 판정 |
| 고정 | 바닥·고정 블록 충돌 시 `lockPiece()` 후 새 블록 생성 |
| 조작 | 좌우 이동, 소프트 드롭, 회전, hard drop |
| 게임 오버 | 스폰 위치 겹침 시 타이머 중지 |

### 미구현 (향후 확장)

- 가로 줄 삭제 및 점수 반영
- 게임 오버 화면 안내
- 다음 블록 미리보기

## 품질 점검 방법

### 1. 리소스 연결 확인

브라우저에서 `index.html`을 연 뒤 개발자 도구(F12) → **Network** 탭에서 다음 파일이 `200`으로 로드되는지 확인한다.

- `style.css`
- `script.js`

### 2. 콘솔 에러 확인

개발자 도구 → **Console** 탭에서 페이지 로드 직후 빨간 에러가 없는지 확인한다.

### 3. 기본 동작 확인

| 확인 항목 | 기대 결과 |
|-----------|-----------|
| 자동 낙하 | 블록이 주기적으로 아래로 이동 |
| 좌우 이동 | 벽 밖으로 나가지 않음 |
| 회전 | 벽/블록 충돌 시 회전 취소 |
| hard drop | 즉시 바닥까지 낙하 후 고정 |
| 재시작 | 보드 초기화 후 게임 재개 |

### 4. Cursor 커맨드 리뷰 (선택)

프로젝트에 포함된 `/review-game-logic` 커맨드로 게임 로직 집중 리뷰를 실행할 수 있다.

## GitHub Pages 배포 방법

이 프로젝트는 정적 파일만으로 동작하므로 GitHub Pages에 바로 배포할 수 있다.

### 사전 조건

- GitHub 저장소가 생성되어 있어야 한다.
- 배포에 필요한 파일이 저장소 루트에 있어야 한다: `index.html`, `style.css`, `script.js`

### 배포 절차

1. 로컬에서 Git 저장소를 초기화하고 커밋한다.

```bash
git init
git add index.html style.css script.js README.md
git commit -m "feat: add tetris game for GitHub Pages"
git branch -M main
git remote add origin https://github.com/<사용자명>/<저장소명>.git
git push -u origin main
```

2. GitHub 저장소 → **Settings** → **Pages**로 이동한다.
3. **Build and deployment** → **Source**에서 **Deploy from a branch**를 선택한다.
4. **Branch**를 `main`, 폴더를 `/ (root)`로 설정하고 **Save**한다.
5. 1~2분 후 `https://<사용자명>.github.io/<저장소명>/` 에서 게임을 확인한다.

### 배포 시 참고

- `index.html`의 `style.css`, `script.js`는 **상대 경로**이므로 저장소 루트 배포에 적합하다.
- 빌드 단계가 없으므로 **GitHub Actions 없이** branch 배포만으로 충분하다.
- `package.json`은 게임 실행에 필요하지 않다. npm 생태계 문서용으로만 포함할 경우 선택적으로 커밋한다.

## 파일 구성

| 파일 | 설명 |
|------|------|
| `index.html` | 게임 화면 구조 |
| `style.css` | 레이아웃 및 블록 색상 |
| `script.js` | 게임 로직 |
| `README.md` | 프로젝트 문서 |
| `package.json` | (선택) npm 메타데이터, 실행과 무관 |
| `.cursor/commands/review-game-logic.md` | (선택) 게임 로직 리뷰 커맨드 |

## 라이선스

ISC (`package.json` 기준)
