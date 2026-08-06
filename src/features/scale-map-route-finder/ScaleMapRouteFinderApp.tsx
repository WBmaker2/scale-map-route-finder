import { useMemo, useState } from 'react';
import { changelog } from '../../data/changelog';
import { missions } from '../../data/mapCases';
import { scaleLessons } from '../../data/scaleLessons';
import { SCALE_100M } from '../../data/feedbackRules';
import { scaleToMetersPerCm } from '../../utils/scaleCalculation';
import {
  loadCompletedMissions,
  markMissionComplete,
} from '../../utils/missionProgress';
import { stepwiseWrongFeedback } from '../../utils/wrongFeedback';
import ScaleGuide from './ScaleGuide';
import SegmentMeasurePanel, { type HintMode } from './SegmentMeasurePanel';
import RouteCompareTable from './RouteCompareTable';
import ResultCard, { ScaleComparePanel } from './ResultCard';
import UpdateLogModal from './UpdateLogModal';
import ModelRuler from './ModelRuler';
import DistanceInput from './DistanceInput';

type Step =
  | 'home'
  | 'training'
  | 'scale'
  | 'measure'
  | 'map-b'
  | 'scale-compare'
  | 'compare'
  | 'result';

const MISSION_ICONS: Record<string, string> = {
  'mission-0': '📏',
  'mission-1': '🏫',
  'mission-2': '⏱️',
  'mission-3': '🦺',
  'mission-4': '🗺️',
  'mission-5': '👥',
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

export default function ScaleMapRouteFinderApp() {
  const [step, setStep] = useState<Step>('home');
  const [missionId, setMissionId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [answersB, setAnswersB] = useState<Record<string, number>>({});
  const [lessonAnswers, setLessonAnswers] = useState<Record<string, number>>({});
  const [selectedRoute, setSelectedRoute] = useState<string | null>(null);
  const [selectedByGoal, setSelectedByGoal] = useState<
    Partial<Record<'delivery' | 'child', string>>
  >({});
  const [activePersona, setActivePersona] = useState<'delivery' | 'child'>(
    'delivery',
  );
  const [showLog, setShowLog] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [lessonIndex, setLessonIndex] = useState(0);
  const [hintMode, setHintMode] = useState<HintMode>('guide');
  const [lessonAttempts, setLessonAttempts] = useState(0);
  const [completed, setCompleted] = useState<string[]>(() =>
    typeof window !== 'undefined' ? loadCompletedMissions() : [],
  );

  const mission = useMemo(
    () => missions.find((m) => m.id === missionId) ?? null,
    [missionId],
  );

  const goHome = () => {
    setStep('home');
    setMissionId(null);
    setCompleted(loadCompletedMissions());
  };

  const setAnswer =
    (setter: typeof setAnswers) => (sid: string, value: number | null) => {
      setter((a) => {
        if (value == null || Number.isNaN(value)) {
          const next = { ...a };
          delete next[sid];
          return next;
        }
        return { ...a, [sid]: value };
      });
    };

  const startMission = (id: string) => {
    setMissionId(id);
    setAnswers({});
    setAnswersB({});
    setSelectedRoute(null);
    setSelectedByGoal({});
    setHintMode('guide');
    setStep('scale');
  };

  const startTraining = () => {
    setMissionId('mission-0');
    setLessonAnswers({});
    setLessonIndex(0);
    setLessonAttempts(0);
    setHintMode('guide');
    setStep('training');
  };

  if (step === 'home') {
    return (
      <div className="app home-app">
        <header className="hero">
          <p className="badge">가상 지도 · 수업용</p>
          <h1>별빛 마을 축척 길찾기</h1>
          <VillageArt />
          <p className="hero-lead">
            축척을 확인하고, 지도 거리를 실제 거리로 바꾼 뒤 목적에 맞는 길을
            찾아요.
          </p>
          <button type="button" className="btn-cta" onClick={startTraining}>
            탐험 시작하기
          </button>
          <div className="notice-fold">
            <button
              type="button"
              className="btn-link"
              onClick={() => setNoticeOpen((o) => !o)}
              aria-expanded={noticeOpen}
            >
              ⚠ 수업용 안내 {noticeOpen ? '접기' : '자세히'}
            </button>
            {noticeOpen && (
              <p className="notice">
                안전 경로는 수업용 조건이며 실제 이동 안전을 대체하지 않습니다.
                시간·속도는 연습용 가상 값입니다.
              </p>
            )}
          </div>
        </header>

        <section className="mission-list" aria-label="미션 목록">
          <p className="progress-bar-label" role="status">
            미션 진행{' '}
            <strong>
              {completed.length}/{1 + missions.length}
            </strong>{' '}
            완료
          </p>
          <div
            className="progress-track"
            aria-hidden
          >
            <div
              className="progress-fill"
              style={{
                width: `${(completed.length / (1 + missions.length)) * 100}%`,
              }}
            />
          </div>
          <button
            type="button"
            className={`mission-card${completed.includes('mission-0') ? ' done' : ''}`}
            onClick={startTraining}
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
            {completed.includes('mission-0') && (
              <span className="done-badge">✓ 완료</span>
            )}
            <h2>축척 자 훈련</h2>
            <p>1cm = 100m로 지도 길이를 실제 거리로 바꿔 보세요.</p>
          </button>
          {missions.map((m, i) => {
            const done = completed.includes(m.id);
            return (
              <button
                key={m.id}
                type="button"
                className={`mission-card${done ? ' done' : ''}`}
                onClick={() => startMission(m.id)}
                aria-label={
                  done
                    ? `미션 ${i + 1} ${m.title}, 완료됨`
                    : `미션 ${i + 1} ${m.title}`
                }
              >
                <span className="mission-icon" aria-hidden>
                  {done ? '✓' : (MISSION_ICONS[m.id] ?? '⭐')}
                </span>
                <span className="mission-num">미션 {i + 1}</span>
                {done && <span className="done-badge">✓ 완료</span>}
                <h2>{m.title}</h2>
                <p>{m.description}</p>
              </button>
            );
          })}
        </section>

        <footer className="app-footer">
          <button
            type="button"
            className="btn-link"
            onClick={() => setShowLog(true)}
          >
            업데이트 내역
          </button>
        </footer>
        {showLog && (
          <UpdateLogModal entries={changelog} onClose={() => setShowLog(false)} />
        )}
      </div>
    );
  }

  if (step === 'training') {
    const metersPerCm = scaleToMetersPerCm(SCALE_100M);
    const lesson = scaleLessons[lessonIndex];
    const allOk = scaleLessons.every(
      (l) => lessonAnswers[l.id] === l.expectedRealM,
    );
    const has = Object.prototype.hasOwnProperty.call(lessonAnswers, lesson.id);
    const input = has ? lessonAnswers[lesson.id] : '';
    const ok = has && input === lesson.expectedRealM;
    const guide = hintMode === 'guide';

    return (
      <div className="app panel">
        <div className="panel-top">
          <div>
            <p className="mission-chip">
              미션 0 · 연습 {lessonIndex + 1}/{scaleLessons.length}
            </p>
            <h2>축척 자 훈련</h2>
          </div>
          <button type="button" className="btn-secondary" onClick={goHome}>
            처음으로
          </button>
        </div>
        <div className="hint-toggle" role="group" aria-label="힌트 모드">
          <button
            type="button"
            className={guide ? 'tab active' : 'tab'}
            onClick={() => setHintMode('guide')}
          >
            안내 모드
          </button>
          <button
            type="button"
            className={!guide ? 'tab active' : 'tab'}
            onClick={() => setHintMode('challenge')}
          >
            도전 모드
          </button>
        </div>
        <div className="how-to">
          <p>
            <strong>하는 방법</strong>
          </p>
          <ol>
            <li>모형 자의 칸을 세어 지도 길이(cm)를 확인해요.</li>
            <li>축척을 곱해 실제 거리(m)를 구해요.</li>
            <li>아래 칸에 실제 거리(m)를 입력해요.</li>
          </ol>
          <p className="scale-chip">{SCALE_100M.label}</p>
        </div>
        <div className="segment-row">
          <ModelRuler lengthCm={lesson.mapLengthCm} revealLength={guide} />
          {guide ? (
            <p className="calc-hint">
              계산식: {lesson.mapLengthCm}cm × {metersPerCm}m = ? m
            </p>
          ) : (
            <p className="calc-hint muted-hint">
              힌트: 칸 수 × {metersPerCm} = 실제 거리(m)
            </p>
          )}
          <DistanceInput
            id={`lesson-${lesson.id}`}
            label="실제 거리(m)"
            value={input === '' ? '' : Number(input)}
            onChange={(v) => {
              if (Number.isNaN(v)) {
                setLessonAnswers((a) => {
                  const n = { ...a };
                  delete n[lesson.id];
                  return n;
                });
                return;
              }
              setLessonAnswers((a) => ({ ...a, [lesson.id]: v }));
              if (v !== lesson.expectedRealM) {
                setLessonAttempts((n) => n + 1);
              }
            }}
          />
          {has && !ok && (
            <p className="feedback">
              {stepwiseWrongFeedback(
                lessonAttempts,
                metersPerCm,
                lesson.mapLengthCm,
                guide || lessonAttempts >= 3,
              )}
            </p>
          )}
          {ok && (
            <p className="success">
              맞아요! {lesson.mapLengthCm} × {metersPerCm} ={' '}
              {lesson.expectedRealM}m
            </p>
          )}
        </div>
        <div className="step-nav">
          <button
            type="button"
            className="btn-secondary"
            disabled={lessonIndex === 0}
            onClick={() => setLessonIndex((i) => i - 1)}
          >
            이전
          </button>
          {lessonIndex < scaleLessons.length - 1 ? (
            <button
              type="button"
              disabled={!ok}
              onClick={() => {
                setLessonIndex((i) => i + 1);
                setLessonAttempts(0);
              }}
            >
              다음 연습
            </button>
          ) : (
            <button
              type="button"
              disabled={!allOk}
              onClick={() => setStep('result')}
            >
              훈련 완료
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!mission) {
    if (step === 'result' && missionId === 'mission-0') {
      return (
        <ResultCard
          mission={null}
          trainingComplete
          selectedRoute={null}
          selectedByGoal={{}}
          onHome={goHome}
          onNextMission={startMission}
          onComplete={(id) => setCompleted(markMissionComplete(id))}
        />
      );
    }
    return null;
  }

  if (step === 'scale') {
    return (
      <ScaleGuide
        mission={mission}
        onConfirm={() => setStep('measure')}
        onHome={goHome}
      />
    );
  }

  if (step === 'measure') {
    return (
      <SegmentMeasurePanel
        mission={mission}
        title={
          mission.missionType === 'dual-scale'
            ? '지도 A 측정 · 환산'
            : '구간 측정 · 환산'
        }
        answers={answers}
        onAnswerChange={setAnswer(setAnswers)}
        highlightRouteId={selectedRoute}
        nextLabel={
          mission.missionType === 'dual-scale' ? '다음: 지도 B' : '다음: 경로 비교'
        }
        onNext={() =>
          setStep(mission.missionType === 'dual-scale' ? 'map-b' : 'compare')
        }
        onHome={goHome}
        goalReminder={mission.constraintLabels[0]}
        hintMode={hintMode}
        onHintModeChange={setHintMode}
      />
    );
  }

  if (step === 'map-b' && mission.alternateScale) {
    return (
      <SegmentMeasurePanel
        mission={mission}
        title="지도 B 측정 · 환산"
        answers={answersB}
        onAnswerChange={setAnswer(setAnswersB)}
        useAlternateScale
        nextLabel="두 지도 비교"
        onNext={() => setStep('scale-compare')}
        onHome={goHome}
        goalReminder={mission.constraintLabels[0]}
        hintMode={hintMode}
        onHintModeChange={setHintMode}
      />
    );
  }

  if (step === 'scale-compare') {
    return (
      <ScaleComparePanel
        mission={mission}
        answers={answers}
        answersB={answersB}
        onResult={() => setStep('result')}
        onHome={goHome}
      />
    );
  }

  if (step === 'compare') {
    return (
      <RouteCompareTable
        mission={mission}
        answers={answers}
        selectedRoute={selectedRoute}
        onSelectRoute={setSelectedRoute}
        selectedByGoal={selectedByGoal}
        onSelectByGoal={(goal, routeId) =>
          setSelectedByGoal((g) => ({ ...g, [goal]: routeId }))
        }
        activePersona={activePersona}
        onPersonaChange={setActivePersona}
        onSubmit={() => setStep('result')}
        onHome={goHome}
      />
    );
  }

  return (
    <ResultCard
      mission={mission}
      selectedRoute={selectedRoute}
      selectedByGoal={selectedByGoal}
      answers={answers}
      onHome={goHome}
      onNextMission={startMission}
      onComplete={(id) => setCompleted(markMissionComplete(id))}
    />
  );
}
