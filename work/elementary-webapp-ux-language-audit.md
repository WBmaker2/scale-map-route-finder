# 학습자 문구 감사 장부

- 대상 학년: 초등 5~6학년
- 기준선: `http://127.0.0.1:4175/scale-map-route-finder/`
- 자동 수집: `work/elementary-webapp-ux-language-candidates.md` (triage only)
- 정확성 원칙: 축척·단위·수치·조건은 보존하고, 행동 동사와 회복 방법을 먼저 보이게 함

| ID | screen/state | surface | before | after | difficulty signals | Intent/facts | comprehension probe | verification |
|---|---|---|---|---|---|---|---|---|
| EDU-LANG-001 | 측정·비교 지도 설명 | aria/description | `집, 도서관를 잇는 ...` / `집, 도착를 잇는 ...` | `{출발점}에서 {목적지}까지 이어지는 ...` | factual-risk, ambiguous-reference | yes / confirmed from RouteCase nodes | 용어 설명·지시 재진술: 화면 라벨과 설명이 같은지 확인 | fixed / browser-verified |
| EDU-LANG-002 | 미션 5 비교표 | caption | `delivery가 고를 경로 비교표` | `배달원이 고를 경로 비교표` | technical-or-internal, inconsistent-label | yes / confirmed from persona labels | 결과 예측: 현재 탭의 사람이 누구인지 말하기 | fixed / browser-verified |
| EDU-LANG-003 | 계산 오답 | feedback | `지도에서 잰 길이에 축척의 실제 값을 곱해야 해요.` | `지도 칸 수에 1cm당 실제 거리(m)를 곱해 보세요. 다시 계산해 보세요.` | abstract-or-formal, missing-recovery | yes / unit and formula preserved | 회복 행동: 다음 계산 방법을 실행하기 | fixed / automated/browser-verified |
| EDU-LANG-004 | 훈련/측정 안내 | instruction | `모형 자의 칸을 세어 지도 길이(cm)를 확인해요.` 등 긴 3문장 | `모형 자 칸 수를 세요.` → `칸 수 × 축척으로 계산해요.` → `답을 입력해요.` | long-or-dense, multiple-actions | yes / measurement → conversion → input preserved | 지시 재진술: 세 단계 순서 실행 | fixed / browser-verified |
| EDU-LANG-005 | 결과 점수 | feedback | 3/4와 `다시 확인`만 표시 | `경로는 맞았어요. 근거 문장까지 완성하면 4/4예요.` | missing-recovery, ambiguous-reference | yes / score meaning preserved | 결과 예측: 문장 완성 뒤 점수 변화 말하기 | fixed / browser-verified |

## 상태별 점검 범위

`entry`, `instruction`, `input`, `correct`, `incorrect`, `empty`, `completion`, `next-learning-action`은 브라우저 기준선에서 확인했습니다. `loading`, 네트워크 오류 상태는 외부 요청이 없는 정적 앱이라 해당 UI가 없으며 `N/A`로 기록합니다. 변경 후에는 수정 문구가 정상·오답·빈 입력·완료 상태에 실제로 표시되는지 같은 시작 상태에서 재검증합니다.
