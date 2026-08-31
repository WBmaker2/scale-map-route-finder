import { useState } from 'react';
import { changelog } from '../../data/changelog';
import { missions } from '../../data/mapCases';
import UpdateLogModal from './UpdateLogModal';
import useFocusOnMount from './useFocusOnMount';

const MISSION_ICONS: Record<string, string> = {
  'mission-0': '📏',
  'mission-1': '🏫',
  'mission-2': '⏱️',
  'mission-3': '🦺',
  'mission-4': '🗺️',
  'mission-5': '👥',
};

type HomeScreenProps = {
  completed: string[];
  onStartMission: (missionId: string) => void;
  onStartTraining: () => void;
  onResetProgress: () => void;
};

function VillageArt() {
  return (
    <svg
      className="village-art"
      viewBox="0 0 320 140"
      role="img"
      aria-label="별빛 마을 일러스트"
    >
      <defs>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1a2744" />
          <stop offset="100%" stopColor="#3d5a8a" />
        </linearGradient>
      </defs>
      <rect width="320" height="140" fill="url(#skyGrad)" rx="12" />
      <circle cx="48" cy="36" r="3" fill="#ffe9a8" />
      <circle cx="90" cy="22" r="2" fill="#ffe9a8" />
      <circle cx="260" cy="30" r="2.5" fill="#ffe9a8" />
      <circle cx="290" cy="48" r="2" fill="#ffe9a8" />
      <ellipse cx="160" cy="120" rx="140" ry="28" fill="#3d6b4f" />
      <rect x="40" y="78" width="44" height="36" fill="#fcd34d" stroke="#1e2a3a" />
      <polygon points="40,78 62,55 84,78" fill="#b45309" />
      <rect x="130" y="70" width="50" height="44" fill="#86efac" stroke="#1e2a3a" />
      <polygon points="130,70 155,48 180,70" fill="#15803d" />
      <rect x="220" y="82" width="48" height="32" fill="#c4b5fd" stroke="#1e2a3a" />
      <polygon points="220,82 244,60 268,82" fill="#6d28d9" />
      <path
        d="M62 110 Q120 95 155 100 T244 108"
        fill="none"
        stroke="#f8f4e8"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <circle cx="100" cy="102" r="5" fill="#5c8fd6" />
      <text x="12" y="128" fontSize="11" fill="#ffe9a8">
        집 → 학교 탐험
      </text>
    </svg>
  );
}

export default function HomeScreen({
  completed,
  onStartMission,
  onStartTraining,
  onResetProgress,
}: HomeScreenProps) {
  const headingRef = useFocusOnMount<HTMLHeadingElement>();
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [showLog, setShowLog] = useState(false);
  const totalMissions = 1 + missions.length;

  return (
    <div className="app home-app">
      <header className="hero">
        <p className="badge">가상 지도 · 수업용</p>
        <h1 ref={headingRef} className="screen-heading" tabIndex={-1}>
          별빛 마을 축척 길찾기
        </h1>
        <VillageArt />
        <p className="hero-lead">
          축척을 확인하고, 지도 거리를 실제 거리로 바꾼 뒤 목적에 맞는 길을
          찾아요.
        </p>
        <button type="button" className="btn-cta gi-pulse" onClick={onStartTraining}>
          탐험 시작하기
        </button>
        <div className="notice-fold">
          <button
            type="button"
            className="btn-link"
            onClick={() => setNoticeOpen((open) => !open)}
            aria-expanded={noticeOpen}
            aria-controls="classroom-notice"
          >
            ⚠ 수업용 안내 {noticeOpen ? '접기' : '자세히'}
          </button>
          {noticeOpen && (
            <p className="notice" id="classroom-notice">
              안전 경로는 수업용 조건이며 실제 이동 안전을 대체하지 않습니다.
              시간·속도는 연습용 가상 값입니다.
            </p>
          )}
        </div>
      </header>

      <section className="mission-list" aria-label="미션 목록">
        <p className="progress-bar-label" role="status" aria-live="polite">
          미션 진행 <strong>{completed.length}/{totalMissions}</strong> 완료
        </p>
        <div
          className="progress-track"
          role="progressbar"
          aria-label="전체 미션 진행률"
          aria-valuemin={0}
          aria-valuemax={totalMissions}
          aria-valuenow={completed.length}
        >
          <div
            className="progress-fill"
            style={{ width: `${(completed.length / totalMissions) * 100}%` }}
          />
        </div>
        <button
          type="button"
          className={`mission-card${completed.includes('mission-0') ? ' done' : ''}`}
          onClick={onStartTraining}
          aria-label={
            completed.includes('mission-0')
              ? '미션 0 축척 자 훈련, 완료됨'
              : '미션 0 축척 자 훈련'
          }
        >
          <span className="mission-icon" aria-hidden>
            {completed.includes('mission-0') ? '✓' : MISSION_ICONS['mission-0']}
          </span>
          <span className="mission-num">미션 0</span>
          {completed.includes('mission-0') && <span className="done-badge">✓ 완료</span>}
          <h2>축척 자 훈련</h2>
          <p>지도 1cm가 실제로 몇 m인지 연습해요.</p>
        </button>
        {missions.map((mission, index) => {
          const done = completed.includes(mission.id);
          return (
            <button
              type="button"
              className={`mission-card${done ? ' done' : ''}`}
              key={mission.id}
              onClick={() => onStartMission(mission.id)}
              aria-label={
                done
                  ? `미션 ${index + 1} ${mission.title}, 완료됨`
                  : `미션 ${index + 1} ${mission.title}`
              }
            >
              <span className="mission-icon" aria-hidden>
                {done ? '✓' : (MISSION_ICONS[mission.id] ?? '⭐')}
              </span>
              <span className="mission-num">미션 {index + 1}</span>
              {done && <span className="done-badge">✓ 완료</span>}
              <h2>{mission.title}</h2>
              <p>{mission.description}</p>
            </button>
          );
        })}
      </section>

      <footer className="app-footer">
        <button
          type="button"
          className="btn-link"
          onClick={() => setShowLog(true)}
          aria-haspopup="dialog"
        >
          업데이트 내역
        </button>
        <button
          type="button"
          className="btn-link danger-link"
          onClick={() => {
            if (window.confirm('이 기기의 미션 완료 기록을 모두 지울까요?')) {
              onResetProgress();
            }
          }}
        >
          진행 기록 초기화
        </button>
      </footer>
      {showLog && (
        <UpdateLogModal entries={changelog} onClose={() => setShowLog(false)} />
      )}
    </div>
  );
}
