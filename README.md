# 별빛 마을 축척 길찾기

초등 5~6학년 학생이 가상 지도를 읽고 `(지도 길이(cm) ÷ 1cm) × 1cm당 실제 거리(m) = 실제 거리(m)`를 계산한 뒤, 거리·시간·안전 조건에 맞는 경로를 비교하는 수업용 웹앱입니다.

## 실행

```bash
npm ci
npm run dev
```

개발 서버를 연 뒤 `/scale-map-route-finder/` 경로에서 확인합니다. 프로덕션 번들은 다음 명령으로 만듭니다.

```bash
npm run typecheck
npm test
npm run build
```

## 학습 흐름

```text
축척 연습 → 축척 확인 → 구간 측정·환산 → 경로 비교 → 결과 카드
```

결과 카드는 축척 계산, 조건 확인, 경로 선택, 근거 설명을 각각 부분 점수로 보여 줍니다. 미션 2는 “15분 안”과 “가장 빠른 경로”를 분리해, 제한 시간을 지켰지만 더 빠른 경로를 놓친 경우도 설명합니다.

## 프로젝트 범위

- 실제 주소, 학생 이름, 위치 정보, 외부 지도 API를 사용하지 않습니다.
- 완료 기록은 현재 브라우저의 `localStorage`에만 저장하며 홈 화면에서 초기화할 수 있습니다.
- 안전·속도 값은 가상 수업 자료입니다. 실제 이동 안전 안내나 내비게이션을 대신하지 않습니다.
- 화면의 `업데이트 내역` 버튼에 앱 개발·개선 기록을 표시합니다.

## 문서

- [개선 계획](<project-docs/superpowers/plans/2026-08-22-scale-map-route-finder-improvements.md>)
- [기존 MVP 계획](<project-docs/superpowers/plans/2026-07-27-scale-map-route-finder.md>)
- [설계 계약](<project-docs/superpowers/specs/2026-07-27-scale-map-route-finder-design.md>)
- [구현 설계](<DESIGN.md>)
- [테스트·검증 안내](<TESTING.md>)

## 배포

GitHub Actions가 `main` 변경을 검증한 뒤 `dist/`만 GitHub Pages 산출물로 복사합니다. `docs/`에는 공개 정적 사이트만 남기고 내부 계획·스펙은 `project-docs/`에 보존합니다.
