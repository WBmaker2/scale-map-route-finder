# 별빛 마을 축척 길찾기 — 설계 스펙

| 항목 | 내용 |
|---|---|
| 상태 | 승인됨 (브레인스토밍 완료) |
| 작성일 | 2026-07-27 |
| 근거 문서 | `2026-07-27-scale-map-route-finder-mvp.md` |
| 대상 | 초등 5~6학년 수학·사회 |
| 핵심 학습 | 축척 해석, 실제 거리 계산, 목적별 경로 비교 |

## 1. 목표

학생은 가상 마을 지도에서 지도 거리를 재고 축척으로 실제 거리를 구한 뒤, 최단·최속·안전 조건을 비교해 목적에 맞는 경로를 근거와 함께 선택한다.

기존 지도 앱(장소 핀, 문화유산, 수송 설계 등)과 구분한다. 고유 단위는 `(지도 길이(cm) ÷ 1cm) × 1cm당 실제 거리(m) = 실제 거리(m)`와 `거리·시간·안전 조건을 함께 고려한 경로 선택`이다.

## 2. 확정된 결정

| 결정 | 선택 |
|---|---|
| 미션 범위 | 미션 0~5 전부 1차 구현 |
| 축척 표기 | 문장 축척 + 숫자 축척 병기 |
| 기술 스택 | Vite + React + TypeScript |
| UI 톤 | 별빛 마을 탐험형 |
| 화면 패턴 | 미션 마법사 (단계형 학습 흐름) |
| 서버·저장 | 없음. 새로고침 시 초기화. 결과 텍스트 복사만 선택 제공 |
| 외부 API | 없음. 가상 지도만 사용 |

## 3. 아키텍처

```text
시작 → 미션 선택 → 축척 확인(게이트) → 구간 측정
  → 실제 거리 계산 → 조건 확인 → 경로 선택 → 결과 카드
```

미션 0은 축척 자 훈련만 수행하고 경로 선택을 생략한다. 미션 1·2·3·5는 동일 마법사 흐름을 공유하고 데이터·목적만 교체한다.

미션 4만 예외: 축척 확인 → **지도 A 측정·환산** → **지도 B 측정·환산** → 두 결과 비교 → 결과 카드. 경로 목적 선택 단계는 없고, “실제 거리가 같은가?”를 확인한다.

### 디렉터리

```text
src/
  data/
    mapCases.ts
    routeSegments.ts
    scaleLessons.ts
    feedbackRules.ts
  features/scale-map-route-finder/
    ScaleMapRouteFinderApp.tsx
    MapCanvas.tsx
    ScaleGuide.tsx
    SegmentMeasurePanel.tsx
    RouteCompareTable.tsx
    ConstraintChecklist.tsx
    ResultCard.tsx
    useRouteInvestigation.ts
  lib/
    scaleCalculation.ts
    routeEvaluation.ts
    accessibilityLabels.ts
  styles/
    scale-map-route-finder.css
```

단일 코드 파일은 500줄을 넘지 않는다. 지도 렌더링, 거리 계산, 경로 판정 데이터를 분리한다.

## 4. 데이터 모델

```ts
type Scale = {
  mapUnit: 'cm';
  realValue: number;
  realUnit: 'm' | 'km';
  label: string; // 문장 축척 + 숫자 축척 병기 문구
  ratioDenominator?: number; // 예: 1:10000 → 10000
};

/** 내부 계산은 항상 미터(m). realUnit이 km면 realValue*1000으로 환산 후 사용 */
type MapNode = {
  id: string;
  label: string;
  x: number;
  y: number;
  type: 'start' | 'destination' | 'crossing' | 'landmark';
};

type RouteSegment = {
  id: string;
  from: string;
  to: string;
  mapLengthCm: number;
  /** 미션 4 지도 B용. 없으면 mapLengthCm × (scale.m / alternateScale.m) 역산 */
  alternateMapLengthCm?: number;
  surface: 'road' | 'slope' | 'park' | 'crosswalk';
  speedMPerMin: number;
  safetyTags: string[]; // 예: 'crosswalk', 'sidewalk', 'lit'
  blocked?: boolean;
};

/** 후보 경로: 구간 id 순서 */
type Route = {
  id: string;
  label: string; // 경로 A, 경로 B …
  segmentIds: string[];
};

type RouteCase = {
  id: string;
  title: string;
  scale: Scale;
  /** 미션 4 전용: 두 번째 축척. 있으면 이중 지도 비교 흐름 */
  alternateScale?: Scale;
  nodes: MapNode[];
  segments: RouteSegment[];
  routes: Route[];
  startId: string;
  destinationId: string;
  /** UI 체크리스트용 설명 문구 */
  constraintLabels: string[];
  /** 기계 판정용 */
  requiredSafetyTags: string[];
  forbiddenTags?: string[]; // 예: 공사 통과 금지
  timeLimitMinutes?: number;
  /** 목적별 인정 경로. 키가 persona/objective id */
  acceptedRouteIdsByGoal: Record<string, string[]>;
};
```

## 5. 계산·판정 규칙

- 실제 거리(m) = (지도 길이(cm) ÷ 1cm) × (축척 realValue를 m로 환산한 값)
- 구간 시간(분) = 실제 거리(m) ÷ 구간 속도(m/분)
- 경로 총 거리·시간은 `segmentIds` 순서의 구간 합
- 미션 데이터는 정수 분 결과가 나오도록 구성한다
- 중간 계산은 반올림하지 않고, 화면 표시만 반올림한다
- 경로에 `blocked` 구간이 하나라도 있으면 후보에서 제외한다
- 안전 경로: 경로에 속한 **모든 구간의 `safetyTags` 합집합**이 `requiredSafetyTags`를 모두 포함하고, `forbiddenTags`와 겹치지 않으며, blocked 구간이 없다
- 제한 시간: `timeLimitMinutes`가 있으면 총 예상 시간 ≤ 제한
- 목적에 따라 `acceptedRouteIdsByGoal[goalId]`에 있는 경로만 정답으로 인정 (미션 5는 목적별 복수)
- goalId 규약: `shortest` | `fastest` | `safe` | `delivery` | `child` | `scale-match`
- 미션 4: 지도 A는 `mapLengthCm`+`scale`, 지도 B는 `alternateMapLengthCm`(없으면 `mapLengthCm × (scale을 m로 환산한 값 / alternateScale을 m로 환산한 값)`)+`alternateScale`로 각각 환산. 두 실제 거리(m)는 **완전 일치**해야 정답. 콘텐츠는 정수 m·단일 구간(또는 단일 경로)으로 맞춤

문장 축척과 숫자 축척은 같은 실제 거리를 나타내며, 화면에 대응 관계를 안내한다.

피드백·근거 문장 틀은 MVP §11을 따른다 (`feedbackRules.ts`).

## 6. 미션

| ID | 제목 | 학생 목표 |
|---|---|---|
| 0 | 축척 자 훈련 | 모형 자로 재고 실제 거리로 환산 |
| 1 | 학교까지 가장 짧은 길 | 구간 합산 후 최단 경로 선택 |
| 2 | 제한 시간 안에 도서관 | 거리와 시간을 구분해 최속 경로 선택 |
| 3 | 안전한 등굣길 | 공사·횡단보도·시간 조건을 만족하는 경로 |
| 4 | 축척이 다른 두 지도 | `alternateScale`로 두 지도 측정 후 실제 거리 동일성 확인 |
| 5 | 목적이 다른 두 사람 | `acceptedRouteIdsByGoal`로 배달원·어린이 각각 채점 |

채점은 계산값·단위·조건 확인·근거 문장을 분리해 부분 인정한다.

## 7. UI·UX

- 탐험형 가상 지도: 집·학교·도서관·공원·공사·횡단보도 아이콘+문자 라벨
- `가상 지도` 표식과 수업용 조건 고지 문구 표시
- 측정: 자유 드래그 금지. 경로/구간 선택 → 모형 눈금칸으로 **정답 지도 길이(cm)를 보여 주고 학생이 확인** → 실제 거리 계산값을 **학생이 입력**하면 채점. (눈금 자체는 가이드, 환산·합산 입력이 채점 대상)
- 확대·축소와 계산값을 분리. 모형 눈금칸 값은 고정
- 소형 화면: 구간 선택 → 눈금 확인 → 계산 입력 → 다음의 단계형
- 최단·최속·안전은 배지+텍스트로 표시 (색만으로 구분하지 않음)
- 결과 카드: 구간 계산식, 조건, 근거 문장 조립(MVP §11), 텍스트 복사
- 업데이트 내역 버튼 포함

## 8. 접근성

- 터치 영역 44px 이상
- 키보드만으로 출발·도착·경로·구간 선택 가능
- 화면 낭독 라벨 예: `경로 A, 지도 4cm, 실제 400m`
- 모션 줄이기 지원
- 오류 문구는 절차 중심 (`축척과 단위를 다시 확인해 보세요`)

## 9. 안전·윤리

- 실제 주소·등하교 경로·학생 이동 정보를 사용하지 않는다
- 지도는 실제 지역을 본뜨지 않은 가상 공간이다
- 앱의 안전 경로는 수업용 조건이며 실제 이동 안전을 대체하지 않는다고 표시한다
- 제한 시간과 속도는 계산 연습용 가상 값이다

## 10. 범위 밖

- 서버, 로그인, 실시간 지도 API
- 장소 핀 등록, CSV/JSON/PDF 내보내기
- 커밋·푸시·배포 (사용자가 별도 요청할 때만)

## 11. 검증

1. 계산 단위: 축척 환산, 합계, 단위 변환, 반올림 분리
2. 경로 판정: blocked 제외, 시간·안전 조건, 최단≠최속≠안전 가능
3. 콘텐츠: 눈금·구간·합계 수동 대조, 실제 장소 연상 요소 없음
4. UI 스모크: 전체 마법사 흐름, 되돌리기, 업데이트 내역, 키보드·소형 화면

## 12. 완료 조건

- 서버 없이 미션 0~5 실행
- 경로 선택 전 축척·단위 확인 게이트
- 최단·최속·안전 비교 가능
- 가상 지도만 사용, 접근성 라벨·업데이트 내역 포함
- 단일 파일 500줄 이하
- 기존 지도 앱과의 차별화 유지

## 13. 구현 순서

1. Vite + React + TS 스캐폴드
2. 별빛 마을 지도·축척·경로 데이터 검수
3. 거리·단위·시간·조건 판정 로직
4. 미션 0 (축척 자 훈련)
5. 공용 마법사 흐름 (측정·합산·비교)
6. 미션 1~5 데이터 연결
7. 결과 카드·근거 문장
8. 접근성·모바일·업데이트 내역
9. 단위·콘텐츠·UI 검증
10. 요청 시에만 커밋·배포
