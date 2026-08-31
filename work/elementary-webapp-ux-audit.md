# 별빛 마을 축척 길찾기 교육 UX 기준선 감사

- 점검일: 2026-08-31
- 모드: `full`
- 대상: 초등 5~6학년 주 페르소나 서윤(10~12세), 초3~4 준호를 짧은 가드레일로 확인
- 기준선 URL: `http://127.0.0.1:4175/scale-map-route-finder/`
- Stage 0: `ready`
- UI/UX route: `design-system` (`runtime-available`)
- 브라우저 증거: Codex In-app Browser, 320x800 / 375x812 / 1280x900
- VoiceOver: 범위 제외
- 릴리스: 커밋·푸시·배포·HVC 등록은 범위 제외

## 기준선 시나리오

| 상태 | 행동 | 관찰 |
|---|---|---|
| 홈 | 첫 화면 열기 | 학습 목표, `탐험 시작하기`, 0/6 진행, 미션 카드가 보임 |
| 훈련 오답 | 미션 0에서 `100` 입력 | `지도에서 잰 길이에 축척의 실제 값을 곱해야 해요.` 피드백 표시 |
| 훈련 회복 | `+100`으로 200 입력 | 정답 수식과 `다음 연습` 표시 |
| 미션 1 | 300, 200, 600, 400, 400 입력 | 5개 구간을 순서대로 측정하고 비교표 진입 가능 |
| 미션 1 오답 경로 | 경로 B 선택 후 결과 보기 | “실제 거리가 짧은 경로” 피드백은 보이나 홈으로만 회복 가능 |
| 미션 2 | 200, 200, 600 입력 | 거리·시간 표와 “시간 제한 충족 · 가장 빠름” 표시 |
| 미션 3 | 200, 300, 500 입력 | 공사 경로 제외, 횡단보도·시간 조건 표시 |
| 미션 4 | 지도 A/B 각각 400 입력 | 실제 거리 동일성 확인 가능 |
| 미션 5 | 200, 200, 400 입력 | 배달원·어린이 탭별 선택과 결과 카드 가능 |
| 새로고침 | 주요 상태에서 reload | 저장된 완료 미션이 홈에 유지됨 |
| 콘솔 | 전체 시나리오 | error/warn 없음 |

## 기준선 점수(보조 지표)

| 영역 | 점수 | 근거 |
|---|---:|---|
| 학습 목표·과제 명료성 | 12/15 | 홈과 목표 배너는 분명하지만 축척 확인 화면에 미션 맥락이 약함 |
| 언어적 가독성·인지부하 | 15/20 | 핵심 문구는 학년대에 맞지만 지도 대체 텍스트의 고정 출발점·조사 오류와 내부 enum 노출 후보가 있음 |
| 화면 구조·행동 위계 | 9/12 | 단계 표시는 좋지만 오답 결과의 다음 행동이 홈으로 우회함 |
| 피드백·오류 회복 | 9/13 | 계산 오답 피드백은 단계적이나, 경로 오답의 직접 재시도와 빈 입력 안내가 부족함 |
| 시각적 가독성 | 8/10 | 밝은 카드·대비·터치 영역은 안정적이나 320px에서 입력이 첫 viewport 아래로 밀림 |
| 키보드·의미·기본 접근성 | 7/10 | 보이는 포커스와 의미 있는 입력명은 있으나 화면 전환 뒤 포커스가 body로 남고 탭 caption에 내부 ID가 노출됨 |
| 반응형 학습 흐름 | 8/10 | 320/375/1280px 모두 가로 넘침 없음. 320px에서는 핵심 입력·다음 행동에 추가 스크롤 필요 |
| 런타임 안정성 | 5/5 | 브라우저 콘솔 error/warn 없음 |
| 맥락적 시각자료·자산 안전 | 5/5 | inline SVG 지도가 기능적 근거를 담당하며 실제 지도·생성 이미지에 의존하지 않음 |
| **합계** | **78/100** | **conditional**: P0/P1은 없지만 P2와 미실행 키보드 증거가 남음 |

## 이슈 장부

### EDU-UX-001

- Severity: P2
- Title: 오답 결과에서 비교표로 바로 돌아갈 수 없음
- Path/state: 미션 1~3의 잘못된 경로 선택 → 결과 카드
- Persona/viewport: 서윤 / 320x800, 375x812
- Evidence: 결과 카드에 `홈에서 다시 도전`만 있고 `경로 비교` 재진입 버튼이 없음
- Learner impact: 틀린 이유를 확인한 뒤 입력·비교 상태를 잃고 홈에서 미션을 다시 찾아야 함
- Root-cause hypothesis: 결과 컴포넌트가 `onHome`만 받고 비교 단계 재진입 콜백을 받지 않음
- Proposed change: 실패 결과에 `경로 다시 비교` CTA를 추가하고 비교 단계로 복귀
- Verification: 같은 오답 선택 → CTA → 동일 입력값이 남은 비교표 상태
- Status: fixed and browser-verified

### EDU-UX-002

- Severity: P2
- Title: 지도 대체 설명이 데이터와 출발점에 맞지 않음
- Path/state: 미션 2/4/5 측정·비교 화면의 지도 설명
- Persona/viewport: 서윤 / all
- Evidence: `집, 도서관를 잇는`, 미션 4에서 실제 노드가 `출발`인데 `집`으로 안내됨
- Learner impact: 화면의 출발·목적지 라벨과 의미 설명이 달라 지도 읽기와 접근 가능한 텍스트의 신뢰가 떨어짐
- Proposed change: `startId`·`destinationId` 라벨로 `출발에서 목적지까지 이어지는` 문장을 만들고 조사 오류를 제거
- Verification: 미션 2/4/5 DOM snapshot의 지도 설명
- Status: fixed and browser-verified

### EDU-UX-003

- Severity: P2
- Title: 미션 5 표 caption에 내부 목표 ID가 노출됨
- Path/state: 미션 5 경로 비교, 배달원/어린이 탭
- Persona/viewport: 서윤 / all
- Evidence: 접근성 트리에 `delivery가 고를 경로 비교표`, `child가 고를 경로 비교표` 표시
- Learner impact: 학생용 이름 대신 개발용 영어 ID가 노출되어 표의 목적을 예측하기 어려움
- Proposed change: `배달원이 고를 경로 비교표`, `어린이가 고를 경로 비교표`로 표시하고 tab-table 연결을 명시
- Verification: 두 탭 전환 후 table accessible name
- Status: fixed and browser-verified

### EDU-UX-004

- Severity: P2
- Title: 단계 전환 뒤 포커스가 새 안내나 입력으로 이동하지 않음
- Path/state: 축척 확인 → 측정, 측정 구간 → 다음 구간, 비교 → 결과
- Persona/viewport: 키보드 사용자 / all
- Evidence: 결과 화면 전환 뒤 `document.activeElement`가 `BODY`, heading에 tabindex 없음
- Learner impact: 다음 화면에서 현재 위치를 잃고 Tab을 여러 번 눌러야 함
- Proposed change: 화면 heading 자동 포커스, 새 구간에서는 거리 입력으로 포커스 이동, visible focus 유지
- Verification: 화면 전환 직후 active element와 same-scenario keyboard smoke
- Status: fixed and automated/browser-verified

### EDU-UX-005

- Severity: P2
- Title: 모바일 첫 viewport에서 입력·다음 행동이 설명 아래로 밀림
- Path/state: 미션 0 훈련·구간 측정 초기 상태
- Persona/viewport: 준호/서윤 / 320x800
- Evidence: 훈련 기준선에서 input top 776px, `다음 연습` top 925px, document height 977px; 가로 넘침은 없음
- Learner impact: 지시를 읽은 직후 입력 위치를 찾으려면 세로 스크롤이 필요함
- Proposed change: 학생용 안내를 한 행동 중심으로 짧게 정리하고 현재 입력 카드의 밀도를 줄임
- Verification: 320/375px에서 input과 현재 행동이 더 빨리 보이고 overflowX=false
- Status: fixed and browser-verified

### EDU-UX-006

- Severity: P2
- Title: 완료 도장과 3/4 학습 확인의 관계가 모호함
- Path/state: 올바른 경로 선택 후 결과 카드, 근거 문장 미완성
- Persona/viewport: 서윤 / 320x800
- Evidence: `미션 2 완료`와 `3/4`, `근거 설명 다시 확인`이 동시에 표시되며 설명 문구 없음
- Learner impact: 경로 선택만으로 완료된 것인지 근거 문장까지 해야 하는지 혼동 가능
- Proposed change: 점수 카드에 “경로는 맞았어요. 근거 문장까지 완성하면 4/4예요.”를 명시하고 다음 행동 위계를 설명
- Verification: reason 미완성/완성 상태의 score text와 next CTA
- Status: fixed and automated/browser-verified

### EDU-UX-007

- Severity: P3
- Title: 단일 CSS 파일이 910줄이고 토큰·컴포넌트 규칙이 섞임
- Path/state: 전체 UI 구성
- Evidence: `src/styles/scale-map-route-finder.css` 910 lines; primitive/semantic/component token 구분 없음
- Learner impact: 즉시 학습 차단은 없지만 개선 시 스타일 충돌과 반응형 회귀 위험이 커짐
- Proposed change: design-system의 primitive → semantic → component 층을 만들고 CSS를 토큰·기본/학습 흐름·반응형 파일로 분리
- Verification: 각 CSS 파일 500줄 미만, typecheck/test/build, 320/375/1280 회귀
- Status: fixed and build-verified

## 이미지 결정

- Decision: `no-image-needed` / `verified-asset-preserve`
- Reason: 지도 선·노드·길이·범례는 수학·지도 학습의 기능적 근거이므로 생성 이미지가 대신할 수 없습니다. 현재 inline SVG와 DOM 설명이 충분하며, 분위기용 장식 이미지를 추가해도 첫 행동·수치·경로 이해가 개선되지 않습니다.
- Image generation: not run
