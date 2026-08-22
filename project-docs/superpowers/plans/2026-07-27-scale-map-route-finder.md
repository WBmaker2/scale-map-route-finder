# 별빛 마을 축척 길찾기 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **UI design:** When building visual screens, follow @open-design-web-prototype (탐험형 톤, 초등 5~6, 전자칠판·태블릿). Do not invent a different visual system mid-implementation.
>
> **Commits:** Only create git commits when the user explicitly asks. Skip commit steps unless requested.

**Goal:** 서버 없이 Vite+React+TS로 미션 0~5를 실행하는 교육용 웹앱 — 축척 확인 → 측정 → 환산 → 조건 → 목적별 경로 선택 → 결과 카드.

**Architecture:** 미션 마법사. `data/`에 정적 미션, `lib/`에 순수 계산·판정, `features/scale-map-route-finder/`에 UI+훅. 미션 1·2·3·5는 동일 단계, 미션 0·4는 축소/이중 축척 분기.

**Tech Stack:** Vite, React 18+, TypeScript, Vitest, CSS (별도 CSS 파일, 유틸 프레임워크 불필요)

**Spec:** `project-docs/superpowers/specs/2026-07-27-scale-map-route-finder-design.md`

---

## File Structure

| Path | Responsibility |
|---|---|
| `package.json`, `vite.config.ts`, `tsconfig*.json`, `index.html` | 스캐폴드·Vitest |
| `src/main.tsx`, `src/App.tsx` | 엔트리 |
| `src/types/routeCase.ts` | Scale, MapNode, RouteSegment, Route, RouteCase |
| `src/lib/scaleCalculation.ts` | m 환산, 거리·합산, 표시 반올림 |
| `src/lib/routeEvaluation.ts` | 시간, blocked, 안전, 최단/최속, 채점 |
| `src/lib/accessibilityLabels.ts` | 낭독용 라벨 문자열 |
| `src/data/types` re-export via mapCases | |
| `src/data/scaleLessons.ts` | 미션 0 연습 문항 |
| `src/data/mapCases.ts` | 미션 1~5 RouteCase |
| `src/data/feedbackRules.ts` | MVP §11 피드백·문장 틀 |
| `src/data/changelog.ts` | 업데이트 내역 |
| `src/features/.../useRouteInvestigation.ts` | 마법사 단계·입력·채점 상태 |
| `src/features/.../ScaleMapRouteFinderApp.tsx` | 화면 라우팅 |
| `src/features/.../MapCanvas.tsx` | SVG 가상 지도 |
| `src/features/.../ScaleGuide.tsx` | 축척 카드·게이트 |
| `src/features/.../SegmentMeasurePanel.tsx` | 눈금 확인 + 환산 입력 |
| `src/features/.../ConstraintChecklist.tsx` | 조건 체크리스트 |
| `src/features/.../RouteCompareTable.tsx` | 경로 비교·선택 |
| `src/features/.../ResultCard.tsx` | 결과·복사 |
| `src/features/.../UpdateLogModal.tsx` | 업데이트 내역 |
| `src/styles/scale-map-route-finder.css` | 탐험형 테마 |
| `src/lib/*.test.ts` | 단위 테스트 |

파일당 500줄 이하. 테스트는 구현 파일 옆 `*.test.ts`.

---

### Task 1: Vite + React + TS + Vitest 스캐폴드

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/vite-env.d.ts`

- [ ] **Step 1: 프로젝트 생성**

```bash
cd /Users/kimhongnyeon/Dev/cursor/scale-map-route-finder
npm create vite@latest . -- --template react-ts
```

이미 `docs/`·MVP md가 있으면 템플릿이 덮어쓰지 않게 확인. 충돌 시 수동으로 `package.json` 등을 추가.

- [ ] **Step 2: Vitest 설정**

`vite.config.ts`:

```ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
```

```bash
npm install
npm install -D vitest
```

`package.json` scripts에 `"test": "vitest run"`, `"test:watch": "vitest"` 추가.

- [ ] **Step 3: 스모크 실행**

```bash
npm run build
npm test
```

Expected: 빌드 성공, 테스트 0건이거나 통과.

- [ ] **Step 4: Commit (사용자 요청 시에만)**

```bash
git add package.json vite.config.ts tsconfig*.json index.html src
git commit -m "chore: scaffold Vite React TypeScript with Vitest"
```

---

### Task 2: 공유 타입

**Files:**
- Create: `src/types/routeCase.ts`

- [ ] **Step 1: 스펙 §4 타입 작성**

```ts
export type Scale = {
  mapUnit: 'cm';
  realValue: number;
  realUnit: 'm' | 'km';
  label: string;
  ratioDenominator?: number;
};

export type MapNode = {
  id: string;
  label: string;
  x: number;
  y: number;
  type: 'start' | 'destination' | 'crossing' | 'landmark';
};

export type RouteSegment = {
  id: string;
  from: string;
  to: string;
  mapLengthCm: number;
  alternateMapLengthCm?: number;
  surface: 'road' | 'slope' | 'park' | 'crosswalk';
  speedMPerMin: number;
  safetyTags: string[];
  blocked?: boolean;
};

export type Route = {
  id: string;
  label: string;
  segmentIds: string[];
};

export type GoalId =
  | 'shortest'
  | 'fastest'
  | 'safe'
  | 'delivery'
  | 'child'
  | 'scale-match';

export type RouteCase = {
  id: string;
  title: string;
  scale: Scale;
  alternateScale?: Scale;
  nodes: MapNode[];
  segments: RouteSegment[];
  routes: Route[];
  startId: string;
  destinationId: string;
  constraintLabels: string[];
  requiredSafetyTags: string[];
  forbiddenTags?: string[];
  timeLimitMinutes?: number;
  acceptedRouteIdsByGoal: Partial<Record<GoalId, string[]>>;
  goalId: GoalId;
};
```

- [ ] **Step 2: Commit (요청 시)**

---

### Task 3: scaleCalculation (TDD)

**Files:**
- Create: `src/lib/scaleCalculation.ts`
- Test: `src/lib/scaleCalculation.test.ts`

- [ ] **Step 1: 실패 테스트 작성**

```ts
import { describe, expect, it } from 'vitest';
import {
  scaleToMetersPerCm,
  mapToRealDistanceM,
  sumDistancesM,
  formatDistanceM,
} from './scaleCalculation';
import type { Scale } from '../types/routeCase';

const scale100m: Scale = {
  mapUnit: 'cm',
  realValue: 100,
  realUnit: 'm',
  label: '1cm = 100m (1:10,000)',
  ratioDenominator: 10000,
};

describe('scaleCalculation', () => {
  it('converts scale realValue to meters per map cm', () => {
    expect(scaleToMetersPerCm(scale100m)).toBe(100);
    expect(
      scaleToMetersPerCm({
        mapUnit: 'cm',
        realValue: 1,
        realUnit: 'km',
        label: '1cm = 1km',
      }),
    ).toBe(1000);
  });

  it('maps map cm to real meters without intermediate rounding', () => {
    expect(mapToRealDistanceM(3, scale100m)).toBe(300);
  });

  it('sums segment distances', () => {
    expect(sumDistancesM([100, 200, 50])).toBe(350);
  });

  it('formats display only at the end', () => {
    expect(formatDistanceM(1500)).toBe('1.5km');
    expect(formatDistanceM(300)).toBe('300m');
  });
});
```

- [ ] **Step 2: 테스트 실패 확인**

```bash
npm test -- src/lib/scaleCalculation.test.ts
```

Expected: FAIL (module not found)

- [ ] **Step 3: 구현**

```ts
import type { Scale } from '../types/routeCase';

export function scaleToMetersPerCm(scale: Scale): number {
  return scale.realUnit === 'km' ? scale.realValue * 1000 : scale.realValue;
}

export function mapToRealDistanceM(mapLengthCm: number, scale: Scale): number {
  return mapLengthCm * scaleToMetersPerCm(scale);
}

export function sumDistancesM(distances: number[]): number {
  return distances.reduce((total, d) => total + d, 0);
}

/** Display only — do not use inside comparisons */
export function formatDistanceM(meters: number): string {
  if (meters >= 1000 && meters % 1000 === 0) return `${meters / 1000}km`;
  if (meters >= 1000) return `${meters / 1000}km`;
  return `${meters}m`;
}

export function alternateMapLengthCm(
  mapLengthCm: number,
  scale: Scale,
  alternateScale: Scale,
  explicit?: number,
): number {
  if (explicit != null) return explicit;
  return (
    mapLengthCm *
    (scaleToMetersPerCm(scale) / scaleToMetersPerCm(alternateScale))
  );
}
```

- [ ] **Step 4: 테스트 통과 확인**

```bash
npm test -- src/lib/scaleCalculation.test.ts
```

Expected: PASS

---

### Task 4: routeEvaluation (TDD)

**Files:**
- Create: `src/lib/routeEvaluation.ts`
- Test: `src/lib/routeEvaluation.test.ts`

- [ ] **Step 1: 실패 테스트 — 픽스처로 최단≠최속≠안전**

테스트에 인라인 `RouteCase` 픽스처를 두고:

1. blocked 구간 포함 경로 → 후보 제외
2. 총 거리 최소 → `shortest`
3. 총 시간 최소 → `fastest` (거리는 더 길 수 있음)
4. `requiredSafetyTags` 합집합 + `forbiddenTags`/`blocked` → `safe`
5. `timeLimitMinutes` 초과 경로 → 시간 조건 실패
6. `isAcceptedRoute(case, goalId, routeId)` → `acceptedRouteIdsByGoal` 조회
7. 미션 4: 두 축척 환산 결과가 같으면 `scale-match` 통과

- [ ] **Step 2: 실패 확인 → 구현 → 통과**

구현 API 제안:

```ts
export function getRouteSegments(routeCase: RouteCase, routeId: string): RouteSegment[];
export function routeDistanceM(routeCase: RouteCase, routeId: string): number;
export function routeTimeMinutes(routeCase: RouteCase, routeId: string): number;
export function isRouteBlocked(routeCase: RouteCase, routeId: string): boolean;
export function isRouteSafe(routeCase: RouteCase, routeId: string): boolean;
export function meetsTimeLimit(routeCase: RouteCase, routeId: string): boolean;
export function candidateRouteIds(routeCase: RouteCase): string[];
export function findShortestRouteId(routeCase: RouteCase): string | null;
export function findFastestRouteId(routeCase: RouteCase): string | null;
export function isAcceptedRoute(routeCase: RouteCase, goalId: GoalId, routeId: string): boolean;
export function scaleMatchEqual(routeCase: RouteCase, segmentId: string): boolean;
```

```bash
npm test -- src/lib/routeEvaluation.test.ts
```

Expected: PASS

---

### Task 5: accessibilityLabels + feedbackRules

**Files:**
- Create: `src/lib/accessibilityLabels.ts`, `src/lib/accessibilityLabels.test.ts`
- Create: `src/data/feedbackRules.ts`

- [ ] **Step 1: 라벨 헬퍼 테스트·구현**

```ts
export function routeMeasureLabel(
  routeLabel: string,
  mapCm: number,
  realM: number,
): string {
  return `${routeLabel}, 지도 ${mapCm}cm, 실제 ${realM}m`;
}
```

- [ ] **Step 2: feedbackRules — MVP §11 키→문구 맵**

```ts
export const feedbackMessages = {
  scaleUnchecked: '지도의 1cm가 실제로 얼마인지 먼저 확인해 보세요.',
  mapVsReal: '지도에서 잰 길이에 축척의 실제 값을 곱해야 해요.',
  missingUnit: '계산 결과가 몇 m인지 몇 km인지 단위를 붙여 보세요.',
  missingSegment: '출발점에서 목적지까지 지나간 모든 구간을 더했나요?',
  shortestVsFastest: '이 미션은 거리와 도착 시간 중 무엇을 먼저 보라고 했나요?',
  safetyMissed: '짧아도 금지 구간을 지나면 조건을 만족하지 않아요.',
  success: '축척, 계산, 조건을 모두 이용해 경로를 선택했어요.',
} as const;

export const reasonTemplates = [
  '지도에서 ___cm이므로 실제 거리는 ___m입니다.',
  '전체 거리는 ___ + ___ + ___ = ___m입니다.',
  '이 경로는 ___분 안에 도착하고 ___ 조건을 만족합니다.',
  '가장 짧은 길은 ___이지만, ___ 목적에는 ___ 경로가 더 알맞습니다.',
  '___에게는 ___ 경로가 알맞습니다. 왜냐하면 ___ 조건을 만족하기 때문입니다.',
] as const;
```

---

### Task 6: 미션 0 데이터 (`scaleLessons.ts`)

**Files:**
- Create: `src/data/scaleLessons.ts`
- Test: `src/data/missionMath.test.ts` (콘텐츠 수동 합계 검증)

- [ ] **Step 1: 연습 문항 3개 (2cm, 4cm, 7cm), 축척 1cm=100m**

각 문항: `{ id, mapLengthCm, expectedRealM, scale }`

- [ ] **Step 2: 테스트로 expectedRealM === mapToRealDistanceM(...) 검증**

---

### Task 7: 미션 1~5 데이터 (`mapCases.ts`)

**Files:**
- Create: `src/data/mapCases.ts`
- Extend: `src/data/missionMath.test.ts`

**콘텐츠 규칙 (검수 필수):**
- 가상 지명만 (집, 학교, 도서관, 공원 교차로 등). 실제 동네명 금지
- 모든 구간 시간은 정수 분
- 미션 1: 경로 3개, 최단 ≠ 화면상 “곧아 보이는” 경로가 되게 구성
- 미션 2: `timeLimitMinutes: 15`, 최단 ≠ 최속
- 미션 3: 공사 `blocked` 또는 forbidden, 횡단보도 태그, `timeLimitMinutes: 20`, 최단이 안전 조건 실패
- 미션 4: 단일 구간, `scale` 1cm=100m, `alternateScale` 1cm=200m, `alternateMapLengthCm` 명시, 실제 m 완전 일치, `goalId: 'scale-match'`
- 미션 5: `goalId`는 비교용으로 `delivery`를 기본 표기해도 되고, 채점은 반드시 `acceptedRouteIdsByGoal.delivery` / `.child` **각각** 사용. 콘텐츠상 두 정답 경로가 다를 수 있게 구성

- [ ] **Step 1: `mapCases: RouteCase[]` export + `getMission(id)`**

- [ ] **Step 2: 콘텐츠 테스트**

각 미션에 대해 `findShortestRouteId` / `findFastestRouteId` / `isRouteSafe` / `scaleMatchEqual`이 스펙 의도와 일치하는지 assert.

```bash
npm test -- src/data/missionMath.test.ts
```

Expected: PASS

---

### Task 8: changelog 데이터

**Files:**
- Create: `src/data/changelog.ts`

```ts
export const changelog = [
  { date: '2026-07-27', text: '최초 MVP 설계: 축척·거리·조건별 경로 비교' },
  { date: '구현일', text: '축척 자 훈련과 5개 경로 미션 추가' },
];
```

구현 완료 시 실제 날짜로 `구현일` 항목 갱신.

---

### Task 9: useRouteInvestigation 훅

**Files:**
- Create: `src/features/scale-map-route-finder/useRouteInvestigation.ts`
- Test: `src/features/scale-map-route-finder/useRouteInvestigation.test.ts` (순수 리듀서면 테스트 용이)

- [ ] **Step 1: 단계 타입**

```ts
export type WizardStep =
  | 'home'
  | 'mission-select'
  | 'scale-gate'
  | 'measure'
  | 'calculate'
  | 'constraints'
  | 'compare'
  | 'result'
  | 'mission0-practice'
  | 'mission4-map-a'
  | 'mission4-map-b'
  | 'mission4-compare';
```

- [ ] **Step 2: 상태**

- `missionId`, `scaleConfirmed: boolean`
- `confirmedSegmentIds: string[]`
- `studentAnswers: Record<segmentId, { realM: number }>`
- `selectedRouteId` (단일 목적 미션)
- **미션 5:** `selectedRouteByGoal: Partial<Record<'delivery' | 'child', string>>` — 배달원·어린이 각각 경로 선택
- `activePersona: 'delivery' | 'child' | null` — 비교 화면에서 누구용으로 고르는지
- `selectedReasonTemplate`, `reasonSlots: string[]` (미션 5는 persona별 문장 2개)
- `partialScores: { calculation: boolean; constraints: boolean; reason: boolean }` — 부분 인정
- `feedbackKey`

- [ ] **Step 3: 전이 규칙**

- `scaleConfirmed` 없으면 measure 이후 단계 진입 불가 (**미션 4 포함**)
- 미션 0 → `mission0-practice` → result
- 미션 4 → **`scale-gate` →** `mission4-map-a` → `mission4-map-b` → `mission4-compare` → result
- 미션 5 → scale → measure → calculate → constraints → compare(persona 탭: delivery/child 각각 경로 선택) → result(두 문장 채점)
- 그 외(1·2·3) → scale → measure → calculate → constraints → compare → result
- `undo` / `resetMission`

`measure` = 눈금 확인 + 구간별 실제거리 입력 (`SegmentMeasurePanel`).  
`calculate` = 구간 합산표 확인·총합 입력 검증 (같은 패널의 합산 모드 또는 요약 뷰).
- [ ] **Step 4: 단위 테스트로 게이트·분기 검증**

---

### Task 10: ScaleGuide + UpdateLogModal + 시작 화면

**Files:**
- Create: `ScaleGuide.tsx`, `UpdateLogModal.tsx`
- Modify: `ScaleMapRouteFinderApp.tsx` (스텁부터)
- Style: `src/styles/scale-map-route-finder.css` (기본 변수)

- [ ] **Step 1: 시작 화면** — 제목 «별빛 마을 축척 길찾기», 수업용·가상 지도 고지(스펙 §9: 안전 경로는 수업용 조건이며 실제 이동을 대체하지 않음, 시간·속도는 연습용), 미션 목록, 업데이트 내역 버튼

- [ ] **Step 2: ScaleGuide** — 문장+숫자 축척, «확인했어요»로 `scaleConfirmed`

- [ ] **Step 3: UpdateLogModal** — `changelog` 목록, 열기/닫기, Esc·포커스 트랩 간단 지원

시각: 탐험형(별빛 마을). CSS 변수로 배경 그라데이션·디스플레이 폰트. 기본 Inter/시스템 스택 지양.

---

### Task 11: MapCanvas

**Files:**
- Create: `MapCanvas.tsx`

- [ ] **Step 1: SVG로 nodes·segments 렌더**

- 노드: 아이콘+라벨 (색만으로 구분 금지)
- 구간: surface별 실선/점선/빗금 + 문자 배지 (공사·경사·횡단보도)
- 선택 경로 강조
- `aria-label`에 `routeMeasureLabel` 사용
- 키보드: tab으로 구간/경로 포커스, Enter 선택
- 터치 타깃 ≥ 44px
- 상단 «가상 지도» 배지

자유 드래그 측정 없음.

---

### Task 12: SegmentMeasurePanel

**Files:**
- Create: `SegmentMeasurePanel.tsx`

- [ ] **Step 1: 모형 눈금칸** — 선택 구간의 `mapLengthCm`을 칸 수로 표시 (가이드, 채점 아님)

- [ ] **Step 2: 학생 입력** — 실제 거리(m) number input + 단위 라벨

- [ ] **Step 3: 채점** — `mapToRealDistanceM`과 비교, 피드백 메시지

- [ ] **Step 4: 소형 화면** — 한 구간씩 다음/이전

- [ ] **Step 5: 미션 4** — map A/B에서 scale / alternateScale + alternateMapLengthCm 사용

---

### Task 13: ConstraintChecklist + RouteCompareTable

**Files:**
- Create: `ConstraintChecklist.tsx`, `RouteCompareTable.tsx`

- [ ] **Step 1: 체크리스트** — `constraintLabels` 표시, 시간·안전 자동 판정 요약

- [ ] **Step 2: 비교 표** — 경로별 거리·시간·안전 배지+텍스트, 후보만 (`candidateRouteIds`)

- [ ] **Step 3: 선택** — 클릭/키보드로 경로 선택. 미션 5는 `activePersona` 탭(배달원/어린이)별로 `selectedRouteByGoal`에 저장하고 각각 `isAcceptedRoute`로 피드백. 부분 인정: 계산·조건·근거를 분리 표시

---

### Task 14: ResultCard

**Files:**
- Create: `ResultCard.tsx`

- [ ] **Step 1: 표시** — 출발/도착, 구간 cm→m, 합계, 시간, 조건, 최단/최속/안전 비교

- [ ] **Step 2: 근거 문장** — `reasonTemplates` 슬롯 채우기. 미션 5는 «___에게는 ___ 경로가 알맞습니다…»를 delivery/child 각각 표시·채점

- [ ] **Step 3: 복사** — `navigator.clipboard.writeText` (실패 시 textarea 폴백)

개인정보·주소 없음.

---

### Task 15: ScaleMapRouteFinderApp 조립

**Files:**
- Create/Modify: `ScaleMapRouteFinderApp.tsx`
- Modify: `src/App.tsx` → 앱 마운트
- Modify: `src/styles/scale-map-route-finder.css`

- [ ] **Step 1: step별 컴포넌트 스위치**

- [ ] **Step 2: 미션 0·4 분기 연결**

- [ ] **Step 3: `prefers-reduced-motion` 존중**

- [ ] **Step 4: `npm run build` 성공, 수동 스모크**

스모크 체크리스트:
- [ ] 시작 → 미션0 → 연습 → 결과
- [ ] 미션1: 축척 게이트 없이는 진행 불가
- [ ] 미션2: 최단≠최속 확인
- [ ] 미션3: 안전 조건
- [ ] 미션4: 축척 게이트 없이는 map-a 진입 불가, 두 지도 실제거리 동일
- [ ] 미션5: delivery·child 각각 경로 선택 후 두 근거 문장 채점
- [ ] 업데이트 내역 열기/닫기
- [ ] 되돌리기
- [ ] 좁은 뷰포트에서 단계형 측정

---

### Task 16: 최종 검증

- [ ] **Step 1: 전체 테스트**

```bash
npm test
npm run build
```

Expected: 전부 PASS, 빌드 OK

- [ ] **Step 2: 파일 줄 수**

```bash
find src -name '*.ts' -o -name '*.tsx' | xargs wc -l | sort -n
```

Expected: 단일 파일 ≤ 500줄

- [ ] **Step 3: 스펙 완료 조건 §12 체크리스트 대조**

- [ ] **Step 4: Commit/배포는 사용자 요청 시에만**

---

## Execution Notes

- TDD: Task 3·4·6·7·9는 테스트 먼저.
- 데이터 숫자가 어긋나면 UI보다 `missionMath.test.ts`를 먼저 고친다.
- Open Design 웹 프로토타입 톤을 Task 10~15 UI에 적용.
- 커밋 스텝은 기본 스킵; 사용자가 «커밋해줘»라고 할 때만 실행.
