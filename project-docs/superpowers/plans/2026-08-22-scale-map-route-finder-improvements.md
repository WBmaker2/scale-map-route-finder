# 별빛 마을 축척 길찾기 개선 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 학생이 화면의 지시와 채점 기준을 혼동하지 않고, 키보드·모바일에서도 안전하게 미션을 완료하며, GitHub Pages에는 학습 앱 산출물만 공개되도록 기존 MVP를 개선합니다.

**Architecture:** 계산·판정·점수는 `src/utils/`의 순수 함수로 분리하고, React 화면은 홈·훈련·미션 단계·결과 카드로 나눕니다. `ScaleMapRouteFinderApp`은 상태와 단계 전환만 관리하며, `missionScoring.ts`가 계산·조건·경로·근거 작성의 부분 점수를 계산합니다. Pages 배포는 추적된 내부 문서를 보존하는 방식 대신 깨끗한 `docs/` 산출물만 생성합니다.

**Tech Stack:** Vite 5, React 18, TypeScript strict, Vitest, Testing Library, CSS, GitHub Actions.

**Spec:** `project-docs/superpowers/specs/2026-07-27-scale-map-route-finder-design.md`, `2026-07-27-scale-map-route-finder-mvp.md`

## Global Constraints

- 서버·로그인·실시간 지도 API는 추가하지 않습니다.
- 실제 주소·학생 이동 정보 없이 가상 지도만 사용합니다.
- 중요한 학습 단계 버튼은 `gi-pulse` 효과를 사용하고 `prefers-reduced-motion`에서는 정적 상태를 사용합니다.
- 모든 조작 가능한 요소는 최소 44px 터치 영역을 갖습니다.
- 단일 TS/TSX 파일은 500줄 이하로 유지합니다.
- 미션 2는 “제한 시간 이내 + 가장 빠른 경로” 기준을 화면과 채점에서 동일하게 사용합니다.
- 부분 점수는 계산·조건·경로 선택·근거 문장 작성으로 분리해 결과 화면에 표시합니다.
- 초기 구현 단계에서는 커밋·푸시·배포를 제외하며, 후속 사용자 요청이 있을 때만 별도 릴리스 절차로 실행합니다.

---

## File Map

| Path | Responsibility |
|---|---|
| `src/utils/routeEvaluation.ts` | 경로 시간·안전·목표 기준 상태 계산 |
| `src/utils/missionScoring.ts` | 학생 입력과 선택의 부분 점수 계산 |
| `src/utils/missionScoring.test.ts` | 미션별 점수 계약 테스트 |
| `src/data/mapCases.ts` | 미션 문구·경로·정수 시간 콘텐츠 수정 |
| `src/data/missionData.test.ts` | ID·경로·축척 데이터 불변식 테스트 |
| `src/utils/missionProgress.ts` | 완료 목록 정제·초기화 |
| `src/utils/missionProgress.test.ts` | 진행 저장·초기화 테스트 |
| `src/features/.../HomeScreen.tsx` | 홈·미션 목록·진행 초기화 |
| `src/features/.../TrainingScreen.tsx` | 미션 0 훈련 화면 |
| `src/features/.../MissionStepProgress.tsx` | 단계 진행 표시 |
| `src/features/.../ScaleMapRouteFinderApp.tsx` | 앱 상태·단계 전환만 관리 |
| `src/features/.../RouteCompareTable.tsx` | 후보별 거리·시간·조건·제외 사유 표시 |
| `src/features/.../ResultCard.tsx` | 부분 점수·피드백·복사 상태 |
| `src/features/.../ReasonBuilder.tsx` | 근거 문장 작성 상태 |
| `src/features/.../UpdateLogModal.tsx` | Esc·포커스 트랩·모달 접근성 |
| `src/features/.../MapCanvas.tsx` | 지도 범례·텍스트 대체·강조 상태 |
| `src/features/.../DistanceInput.tsx` | 양수 정수 거리 입력 |
| `src/styles/scale-map-route-finder.css` | 반응형·포커스·모션·터치 스타일 |
| `src/features/.../ScaleMapRouteFinderApp.test.tsx` | 핵심 학생 흐름·모달 UI 테스트 |
| `src/test/setup.ts` | Testing Library 전역 설정 |
| `package.json`, `vite.config.ts` | UI 테스트·lint/typecheck 명령 |
| `.github/workflows/deploy-pages.yml` | 타입 검사와 깨끗한 Pages 산출물 |
| `README.md`, `DESIGN.md`, `TESTING.md` | 개발·수업·디자인·검증 문서 |
| `project-docs/` | 공개 Pages에서 제외할 계획·스펙 문서 |

---

### Task 1: 학습 계약과 순수 점수 로직

**Files:**
- Create: `src/utils/missionScoring.ts`
- Create: `src/utils/missionScoring.test.ts`
- Modify: `src/utils/routeEvaluation.ts`
- Modify: `src/data/mapCases.ts`

**Interfaces:**

```ts
export type MissionScore = {
  calculation: boolean;
  conditions: boolean;
  routeChoice: boolean;
  reason: boolean;
  earned: number;
  total: number;
};

export function scoreMission(
  mission: RouteCase,
  answers: Record<string, number>,
  answersB: Record<string, number>,
  selectedRoute: string | null,
  selectedByGoal: Partial<Record<'delivery' | 'child', string>>,
  reasonReady: boolean,
): MissionScore;
```

- [x] **Step 1: 미션 2·4와 시간 데이터의 실패 테스트 작성**

`missionData.test.ts`에서 미션 2 안내 문구가 시간 제한과 최속 기준을 모두 포함하는지, 미션 1·3·5의 경로 시간 계산 결과가 정수인지 검사합니다.

- [x] **Step 2: 점수 테스트 작성 후 실패 확인**

`missionScoring.test.ts`에서 다음을 검사합니다.

```ts
expect(scoreMission(m2, { l1: 200, l2: 200, l3: 600 }, {}, 'lib-a', {}, true)).toMatchObject({
  calculation: true,
  conditions: true,
  routeChoice: false,
});
expect(scoreMission(m2, { l1: 200, l2: 200, l3: 600 }, {}, 'lib-b', {}, false).routeChoice).toBe(true);
```

- [x] **Step 3: 최소 점수 계산 구현**

계산값은 모든 측정 구간의 기대값과 일치해야 하며, 조건은 차단·시간·필수 안전 태그를 검사합니다. 미션 5는 배달원과 어린이 선택을 각각 평가하고, 근거 문장은 두 문장 모두 완성된 경우에만 true로 계산합니다.

- [x] **Step 4: 미션 콘텐츠 수정**

미션 2 문구를 “15분 안에 도착하면서 가장 빠른 경로”로 바꾸고, 미션 1에 세 번째 후보 경로를 추가합니다. 미션 4 설명은 “지도 길이는 다르지만 실제 거리는 같은 두 지도”로 바꾸며, 미션 1·3·5의 속도를 조정해 화면 시간이 정수가 되게 합니다.

- [x] **Step 5: 점수·데이터 테스트 통과 확인**

Run: `npm test -- src/utils/missionScoring.test.ts src/data/missionData.test.ts src/utils/routeEvaluation.test.ts`

Expected: PASS.

---

### Task 2: 공개 산출물 정리와 프로젝트 문서

**Files:**
- Completed: 내부 계획·스펙 문서는 `project-docs/superpowers/`에 보존
- Delete: `docs/`에 남아 있던 내부 상태 메타데이터 파일 2개
- Modify: `2026-07-27-scale-map-route-finder-mvp.md`, `project-docs/superpowers/plans/2026-07-27-scale-map-route-finder.md`
- Modify: `.github/workflows/deploy-pages.yml`
- Create: `README.md`, `DESIGN.md`, `TESTING.md`

- [x] **Step 1: 내부 문서 이동·링크 수정**

계획서와 스펙은 `project-docs/`에 보존하고, Pages 루트인 `docs/`에는 사이트 산출물만 남깁니다.

- [x] **Step 2: 배포 workflow를 깨끗한 docs 생성 방식으로 수정**

빌드 전 `docs/`를 비우고 `dist/`만 복사하며, `npm run typecheck`를 테스트와 빌드 사이에 실행합니다.

- [x] **Step 3: 문서 작성**

README에는 실행법·학생 흐름·미션 기준·진행 초기화 방법을, DESIGN.md에는 색상·타이포그래피·간격·접근성·모션 규칙을, TESTING.md에는 테스트 명령과 UI 스모크 범위를 기록합니다.

- [x] **Step 4: workflow YAML과 문서 경로 검사**

Run: `find docs -maxdepth 1 -type f -name '*.json' -print`

Expected: Pages 산출물 루트에 내부 JSON 상태 파일이 없습니다.

---

### Task 3: 접근성·반응형·상태 피드백

**Files:**
- Create: `src/features/.../MissionStepProgress.tsx`
- Modify: `UpdateLogModal.tsx`, `DistanceInput.tsx`, `MapCanvas.tsx`, `RouteCompareTable.tsx`, `ResultCard.tsx`, `ScaleGuide.tsx`, `SegmentMeasurePanel.tsx`, `ScaleMapRouteFinderApp.tsx`
- Modify: `src/styles/scale-map-route-finder.css`

- [x] **Step 1: UI 테스트를 먼저 추가**

모달은 `aria-modal="true"`를 가져야 하고 Esc로 닫혀야 하며, 미션 2의 제한 시간 내 비최속 선택은 구체적인 피드백을 보여야 합니다.

- [x] **Step 2: 모달 키보드 접근성 구현**

열릴 때 첫 번째 닫기 버튼으로 포커스를 이동하고 Tab을 모달 내부에서 순환시킵니다. Esc에서 닫고 원래 열기 버튼으로 포커스를 되돌립니다.

- [x] **Step 3: 단계 진행·실시간 피드백 구현**

현재 단계와 전체 단계 수를 표시하고, 정답·오답·복사 결과는 `role="status"`와 `aria-live="polite"`로 알립니다.

- [x] **Step 4: 입력·지도·표 개선**

거리 입력은 `min="0"`, `step="1"`을 사용합니다. 지도에는 항상 현재 측정 길이 범례를 표시하고, 비교표에는 모든 후보의 조건과 제외 사유를 추가합니다. 모바일에서는 비교표를 경로 카드처럼 읽을 수 있게 표시합니다.

- [x] **Step 5: 모션·포커스·터치 스타일 구현**

`gi-pulse`, 공통 `:focus-visible`, 44px 링크 버튼, reduced-motion 미디어 쿼리를 추가합니다.

- [x] **Step 6: UI 테스트 통과 확인**

Run: `npm test -- src/features/scale-map-route-finder/ScaleMapRouteFinderApp.test.tsx`

Expected: PASS.

---

### Task 4: 상태 구조·데이터 검증·테스트·CI

**Files:**
- Create: `src/features/.../HomeScreen.tsx`, `TrainingScreen.tsx`
- Create: `src/data/missionData.test.ts`, `src/utils/missionProgress.test.ts`, `src/test/setup.ts`, `src/features/.../ScaleMapRouteFinderApp.test.tsx`
- Modify: `ScaleMapRouteFinderApp.tsx`, `missionProgress.ts`, `package.json`, `vite.config.ts`, `tsconfig.app.json`, `.github/workflows/deploy-pages.yml`

- [x] **Step 1: 진행 저장 테스트 작성 후 실패 확인**

알 수 없는 미션 ID와 중복 ID를 제거하고, `clearCompletedMissions()`가 저장값과 홈 표시를 초기화하는지 검사합니다.

- [x] **Step 2: 진행 저장 정제·초기화 구현**

허용 ID는 `mission-0`부터 `mission-5`까지로 제한하고 localStorage 오류는 안전하게 빈 목록으로 처리합니다.

- [x] **Step 3: 홈·훈련 화면 분리**

`ScaleMapRouteFinderApp.tsx`는 상태와 단계별 컴포넌트 선택만 담당하고 500줄 이하로 줄입니다.

- [x] **Step 4: Testing Library 설정과 핵심 UI 테스트 구현**

미션 2 흐름, 모달 Esc, 진행 초기화를 실제 DOM 이벤트로 검사합니다.

- [x] **Step 5: 타입·테스트·빌드 CI 연결**

`typecheck`, `test`, `build`를 Pull Request와 main push에서 실행하도록 workflow를 보강합니다.

- [x] **Step 6: 전체 테스트 통과 확인**

Run: `npm run typecheck && npm test && npm run build`

Expected: 타입 오류 0, 테스트 실패 0, 빌드 성공.

---

### Task 5: 완료 검증과 학생 경로 QA

**Files:**
- Modify only if verification finds an in-scope regression.

- [x] **Step 1: 정적 체크**

`npm run typecheck`, `npm test`, `npm run build`, `git diff --check`를 실행합니다.

- [x] **Step 2: 브라우저 학생 경로**

미션 0~5에서 홈 → 축척 → 측정 → 비교 → 결과 흐름을 수행하고, 미션 2의 비최속/최속 피드백, 미션 3 조건, 미션 5 두 목적 선택, 업데이트 모달 Esc를 확인합니다.

- [x] **Step 3: 반응형·접근성 검사**

375px와 기본 뷰포트에서 수평 스크롤, 44px 미만 조작 요소, 포커스 이동, 실시간 피드백을 확인합니다.

- [x] **Step 4: 계획 대조**

이 문서의 체크박스와 기존 설계 스펙의 완료 조건을 다시 대조하고, 검증하지 못한 항목은 완료로 표시하지 않습니다.

---

### Task 6: 단위가 붙은 수식 일관성 후속

**Files:**
- Modify: `src/utils/scaleCalculation.ts`, `src/utils/wrongFeedback.ts`, `TrainingScreen.tsx`, `ScaleGuide.tsx`, `SegmentMeasurePanel.tsx`
- Modify: `README.md`, `2026-07-27-scale-map-route-finder-mvp.md`, `project-docs/superpowers/specs/2026-07-27-scale-map-route-finder-design.md`
- Modify: `src/utils/scaleCalculation.test.ts`, `src/utils/wrongFeedback.test.ts`, `src/ScaleMapRouteFinderApp.test.tsx`

- [x] **Step 1: 수식 표현 감사**

`cm × m`처럼 서로 다른 길이 단위를 곱하는 화면·피드백 문자열을 찾고, 지도 길이는 숫자(1cm 칸의 개수)로, 환산값은 `m` 단위로 표시하는 공통 형식을 정합니다.

- [x] **Step 2: 공통 표시 함수와 화면 적용**

`formatScaleFormula()`를 사용해 훈련·축척 안내·구간 측정·오답 힌트의 계산식을 `2 × 100m = ?m`처럼 통일합니다.

- [x] **Step 3: 문서·업데이트 내역 동기화**

기획·설계 문서의 계산 규칙에 `1cm당 실제 거리`를 명시하고, 앱 업데이트 내역에 단위 개선을 기록합니다.

- [x] **Step 4: 회귀 검증**

수식 테스트, 타입 검사, 전체 테스트, 빌드, diff 공백 검사를 실행하고 잘못된 `지도 길이(cm) × 환산값(m)` 실행 문자열이 화면·피드백·생성 산출물에 남지 않았는지 확인합니다.

---

## Verification Record

- `npm run typecheck`: PASS
- `npm test`: PASS, 11 files / 47 tests
- `npm run build`: PASS
- `git diff --check`: PASS
- 단위 수식 감사: PASS, 화면·피드백·Pages 생성 번들에 잘못된 `지도 길이(cm) × 환산값(m)` 실행 문자열 없음
- 공통 수식 표시: PASS, `2 × 100m = ?m`·`3 × 100m = 300m`으로 통일
- 브라우저 학생 경로: 미션 0~5 PASS
- 모달: `aria-modal`, Escape 닫기, 원래 버튼 포커스 복귀 PASS
- 375px: body/document scroll width 360px, 비교표 카드 행, 최소 버튼 높이 44px PASS
- 브라우저 console error/warn: 없음
- 초기 개선 검증 시점의 배포: 실행하지 않음(후속 릴리스는 별도 증거로 확인)

## Execution Notes

- 구현 순서는 Task 1 → Task 2 → Task 3 → Task 4 → Task 5 → Task 6입니다.
- 설정·문서 변경은 TDD 예외로 처리하되, YAML과 문서 경로는 별도 명령으로 검증합니다.
- 모든 변경은 사용자 승인 범위 안에서만 수행하며, 후속 배포 요청은 검증·푸시·공개 URL 확인을 별도 수행합니다.
