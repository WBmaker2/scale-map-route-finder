# 별빛 마을 축척 길찾기 교육용 웹앱 개선 최종 보고서

- 점검일: 2026-08-31
- 대상: `/Volumes/ External Drive 256G/Dev2/cursor/scale-map-route-finder`
- 모드: `full`
- UI route: `design-system` (`runtime-available`)
- 기준 학습자: 초등 5~6학년 서윤, 초3~4 준호 가드레일
- 로컬 학습자 경로: http://127.0.0.1:4175/scale-map-route-finder/
- VoiceOver: 범위 제외
- 커밋·푸시·배포·HVC 등록: 이번 요청 범위 제외

## 결론

축척 계산의 학습 논리와 채점 계약은 유지하면서, 오답 후 회복·단계 포커스·지도 설명·미션 5 탭 의미·모바일 첫 행동을 개선했습니다. 특히 화면에 `2cm × 100m`처럼 단위가 섞인 곱셈이 다시 나타나지 않도록 기존 `formatScaleFormula` 경로와 DOM 회귀 테스트를 유지했습니다.

기준선은 78/100 조건부였고, 수정 후 보조 점수는 89/100 조건부입니다. P0/P1 결함은 없으며, 새 클린 브라우저 탭의 error/warn은 비어 있습니다. 다만 인앱 브라우저에서 전체 Tab 키 순환을 끝까지 재현하는 조작 증거는 도구 제약으로 부분 확인이므로 최종 게이트는 `conditional`로 기록합니다.

## 전후 점수

| 영역 | 기준선 | 수정 후 | 근거 |
|---|---:|---:|---|
| 학습 목표·과제 명료성 | 12/15 | 13/15 | 화면별 미션 chip과 행동 중심 안내 추가 |
| 언어적 가독성·인지부하 | 15/20 | 18/20 | 내부 enum 제거, 데이터 기반 지도 설명, 짧은 안내 |
| 화면 구조·행동 위계 | 9/12 | 11/12 | 오답 결과에서 비교표로 바로 복귀 |
| 피드백·오류 회복 | 9/13 | 11/13 | `경로 다시 비교`, 점수 의미 설명, 기존 단계형 계산 힌트 유지 |
| 시각적 가독성 | 8/10 | 9/10 | 입력 카드 밀도와 포커스 표시 개선 |
| 키보드·의미·기본 접근성 | 7/10 | 8/10 | heading/input 포커스, tabpanel, `aria-pressed`, userEvent 회귀 |
| 반응형 학습 흐름 | 8/10 | 9/10 | 320/375/1280px 가로 넘침 없음, 입력 위치 상향 |
| 런타임 안정성 | 5/5 | 5/5 | 클린 탭 최종 error/warn 없음 |
| 맥락적 시각자료·자산 안전 | 5/5 | 5/5 | 기능적 inline SVG 지도 유지, 새 생성 이미지 불필요 |
| **합계** | **78/100** | **89/100** | **conditional** |

## 구현 내용

### 학습 흐름과 문구

- 잘못된 경로 결과에 `경로 다시 비교` CTA를 추가해 입력값·비교 상태를 잃지 않고 재시도하게 했습니다.
- 점수 카드에 `경로는 맞았어요. 근거 문장까지 완성하면 4/4예요.`를 추가해 완료 도장과 근거 설명 점수의 관계를 명확히 했습니다.
- 훈련·측정 안내를 `칸 수 세기 → 축척으로 계산 → m 단위 입력`의 짧은 세 행동으로 정리했습니다.
- 계산 오답 피드백을 `지도 칸 수에 1cm당 실제 거리(m)를 곱해 보세요. 다시 계산해 보세요.`로 바꿨습니다.
- `2026-08-31` 개선 내역을 앱의 `업데이트 내역` 모달에 추가했습니다.

### 의미·접근성

- 지도 대체 설명이 `startId`·`destinationId`에서 실제 노드 라벨을 읽도록 바꿔 미션 4의 `출발 → 도착`도 정확히 설명합니다.
- 미션 5 탭을 `role=tab`과 `role=tabpanel`로 연결하고, `배달원이 고를 경로 비교표`·`어린이가 고를 경로 비교표`로 표시합니다.
- 경로 선택 버튼에 `aria-pressed`를 추가했습니다.
- 단계 진입 시 heading을 포커스하고, 다음 구간 진입 시 거리 입력으로 포커스를 이동하는 공용 훅을 추가했습니다.
- 기존 `gi-pulse` 강조와 reduced-motion 규칙을 유지했습니다.

### 구성·디자인 시스템

- 기존 910줄 CSS를 primitive → semantic → component 토큰 레이어와 기본 셸·학습 흐름·반응형 파일로 분리했습니다.
- 모든 분리된 CSS 파일은 500줄 미만입니다.
- 320px에서 안내 카드 간격과 문구를 줄여 첫 입력 top이 기준선 776px에서 약 624px로 올라왔습니다.

## 수정 파일

- [학습 앱 라우팅·회복 연결](</Volumes/ External Drive 256G/Dev2/cursor/scale-map-route-finder/src/features/scale-map-route-finder/ScaleMapRouteFinderApp.tsx>)
- [경로 비교표·탭 패널](</Volumes/ External Drive 256G/Dev2/cursor/scale-map-route-finder/src/features/scale-map-route-finder/RouteCompareTable.tsx>)
- [지도 라벨·대체 설명](</Volumes/ External Drive 256G/Dev2/cursor/scale-map-route-finder/src/features/scale-map-route-finder/MapCanvas.tsx>)
- [화면 전환 포커스 훅](</Volumes/ External Drive 256G/Dev2/cursor/scale-map-route-finder/src/features/scale-map-route-finder/useFocusOnMount.ts>)
- [훈련·구간 측정 안내와 포커스](</Volumes/ External Drive 256G/Dev2/cursor/scale-map-route-finder/src/features/scale-map-route-finder/TrainingScreen.tsx>) · [구간 측정](</Volumes/ External Drive 256G/Dev2/cursor/scale-map-route-finder/src/features/scale-map-route-finder/SegmentMeasurePanel.tsx>)
- [결과 카드·점수 설명·재시도](</Volumes/ External Drive 256G/Dev2/cursor/scale-map-route-finder/src/features/scale-map-route-finder/ResultCard.tsx>)
- [앱 업데이트 내역](</Volumes/ External Drive 256G/Dev2/cursor/scale-map-route-finder/src/data/changelog.ts>)
- [토큰](</Volumes/ External Drive 256G/Dev2/cursor/scale-map-route-finder/src/styles/scale-map-route-finder.tokens.css>) · [기본 스타일](</Volumes/ External Drive 256G/Dev2/cursor/scale-map-route-finder/src/styles/scale-map-route-finder-base.css>) · [학습 흐름 스타일](</Volumes/ External Drive 256G/Dev2/cursor/scale-map-route-finder/src/styles/scale-map-route-finder-flow.css>) · [반응형 스타일](</Volumes/ External Drive 256G/Dev2/cursor/scale-map-route-finder/src/styles/scale-map-route-finder-responsive.css>)
- [DOM·학습 흐름 회귀 테스트](</Volumes/ External Drive 256G/Dev2/cursor/scale-map-route-finder/src/ScaleMapRouteFinderApp.test.tsx>)

## 검증 증거

### 자동 검사

- `npm run typecheck` — 통과
- `npm test` — 11개 파일, 51개 테스트 통과
- `npm run build` — Vite 프로덕션 빌드 통과
- `git diff --check` — 통과
- 각 CSS 파일 줄 수: 4 / 77 / 439 / 346 / 142, 모두 500줄 미만

### 브라우저 시나리오

- 미션 0: 200 → 400 → 700 정답 입력, 결과 카드 진입과 결과 heading 포커스 확인
- 미션 1: 300, 200, 600, 400, 400 입력 후 오답 경로 선택, `경로 다시 비교`로 복귀, 500m/600m/800m 비교값과 선택 상태 유지 확인
- 미션 2: 200, 200, 600 입력 후 가장 빠른 경로 완료 및 시간 조건 확인
- 미션 3: 공사 경로 제외, 횡단보도 조건·안전 경로 완료 확인
- 미션 4: 지도 A/B에 400m 입력, `축척이 다르지만 실제 거리는 같아요!` 및 결과 완료 확인
- 미션 5: 배달원·어린이 경로 선택, ArrowRight로 탭 전환, `tabpanel` 연결 및 결과 완료 확인
- 지도 설명: 미션 4가 `가상 지도 별빛 마을, 출발에서 도착까지`, 설명이 `출발에서 도착까지 이어지는...`으로 표시되고 `집, 도착를`가 없음

### 반응형·런타임

| viewport | document width | 가로 넘침 | 최소 버튼 높이 |
|---|---:|---|---:|
| 320×800 | 305px | 없음 | 44px |
| 375×812 | 360px | 없음 | 44px |
| 1280×900 | 1265px (홈) | 없음 | 44px |

1280px 측정 화면은 `472px 472px` 2열 레이아웃으로 확인했습니다. 최종 수정 후 새 클린 탭의 브라우저 콘솔 `error/warn`은 `[]`였습니다. 파일 분리 순간의 기존 탭 HMR 재로드 로그는 최종 재로드에서 재현되지 않은 일시 로그로 분리해 기록합니다.

## 학습자 검증 takeaway

축척은 `지도 1cm가 실제로 얼마인지`를 정하는 약속입니다. 학생은 모형 자의 칸 수를 세고, 칸 수에 `1cm당 실제 거리`를 곱해 실제 거리(m)를 구한 뒤, 거리·시간·안전 조건과 사람의 목적을 비교해 경로를 고릅니다.

## 잔여 항목과 범위 경계

- 인앱 브라우저의 전체 Tab 순회 수동 조작은 도구 한계로 부분 확인했습니다. 대신 React Testing Library `userEvent`로 단계 heading/input 포커스와 미션 5 ArrowRight 탭 전환을 자동 검증했습니다.
- VoiceOver 구현·검증은 요청 범위와 프로젝트 규칙에 따라 제외했습니다.
- 현재 지도는 수치·경로·조건을 직접 보여 주는 기능적 SVG이므로 생성 이미지는 추가하지 않았습니다.
- 새 시뮬레이션 엔진이나 데이터 시각화 패키지는 학습 목표에 필요하지 않아 추가하지 않았습니다.
- 이 보고서는 구현 직후 작성된 로컬 검증 보고서이며, 작성 당시 커밋·푸시·배포는 별도 릴리스 단계로 남겨 두었습니다. 최종 공개 반영 여부는 릴리스 단계의 터미널·CI·공개 경로 증거로 확인합니다.

## 관련 문서

- [개선 계획](</Volumes/ External Drive 256G/Dev2/cursor/scale-map-route-finder/work/elementary-webapp-ux-plan.md>)
- [기준선 감사](</Volumes/ External Drive 256G/Dev2/cursor/scale-map-route-finder/work/elementary-webapp-ux-audit.md>)
- [문구 감사](</Volumes/ External Drive 256G/Dev2/cursor/scale-map-route-finder/work/elementary-webapp-ux-language-audit.md>)
- [시뮬레이션 결정](</Volumes/ External Drive 256G/Dev2/cursor/scale-map-route-finder/work/elementary-webapp-ux-simulation-decision.md>)
