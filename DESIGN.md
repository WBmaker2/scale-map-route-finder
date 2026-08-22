# 구현 설계

## 구조

```text
src/
├── data/                         고정된 미션·축척·피드백 콘텐츠
├── types/                        지도·경로·축척 타입
├── utils/                        계산·판정·채점 순수 함수
└── features/scale-map-route-finder/
    ├── HomeScreen.tsx            미션 목록·진행 기록·업데이트 내역
    ├── TrainingScreen.tsx        미션 0 축척 자 훈련
    ├── ScaleMapRouteFinderApp.tsx 단계 상태와 화면 전환
    ├── SegmentMeasurePanel.tsx   구간 측정·환산
    ├── RouteCompareTable.tsx     지도·비교표·조건 상태
    └── ResultCard.tsx             결과·부분 점수·근거·복사
```

`ScaleMapRouteFinderApp`은 상태와 단계 전환만 관리합니다. 화면별 표현은 분리된 컴포넌트가 담당하고, 계산·판정은 React 상태와 분리된 순수 함수로 테스트합니다.

## 학습 계약

| 단계 | 학생 행동 | 통과 기준 |
|---|---|---|
| 축척 연습 | 모형 자의 칸 수를 실제 거리로 환산 | 세 연습값 모두 정확 |
| 축척 확인 | 문장 축척과 숫자 축척 읽기 | 축척 확인 버튼 활성화 |
| 거리 측정 | 후보 경로에 포함된 구간 입력 | 모든 측정값 정확 |
| 경로 비교 | 거리·시간·안전 열을 함께 읽기 | 목적별 경로 선택 |
| 결과 설명 | 문장 틀의 빈칸 완성 | 근거 설명 부분 점수 획득 |

## 점수 모델

`src/utils/missionScoring.ts`의 `scoreMission`은 다음 네 항목을 독립적으로 계산합니다.

1. `calculation`: 모든 후보 구간의 축척 환산값이 정확한가
2. `conditions`: 시간·차단·안전 조건을 선택 경로가 만족하는가
3. `routeChoice`: 미션의 목적에 맞는 경로를 선택했는가
4. `reason`: 결과 근거 문장을 완성했는가

미션 5는 배달원과 어린이의 선택을 모두 확인하고, 미션 4는 지도 A·B의 입력을 각각 검사합니다.

## 접근성·반응형

- 진행 단계는 `aria-current="step"`로 표시합니다.
- 피드백과 성공 메시지는 `role="status"`와 `aria-live="polite"`를 사용합니다.
- 업데이트 모달은 `aria-modal`, Escape 닫기, 포커스 복귀, Tab 순환을 지원합니다.
- 중요한 학생 행동 버튼에는 `gi-pulse` 강조 효과를 적용하며, `prefers-reduced-motion` 사용자의 애니메이션은 줄입니다.
- 소형 화면의 비교표는 행을 카드처럼 재배치하고 `data-label`로 열 이름을 반복해 읽을 수 있게 합니다.

## 저장·보안 경계

서버와 인증은 구현하지 않습니다. 완료 미션 ID만 브라우저 `localStorage`에 저장하고, 알 수 없는 ID·중복 ID는 로드할 때 제거합니다. 따라서 같은 기기·같은 브라우저 안에서만 진행 기록이 유지됩니다.
