import { useMemo, useState } from 'react';
import { changelog } from '../../data/changelog';
import { missions } from '../../data/mapCases';
import { scaleLessons } from '../../data/scaleLessons';
import { SCALE_100M } from '../../data/feedbackRules';
import { scaleToMetersPerCm } from '../../utils/scaleCalculation';
import ScaleGuide from './ScaleGuide';
import SegmentMeasurePanel from './SegmentMeasurePanel';
import RouteCompareTable from './RouteCompareTable';
import ResultCard, { ScaleComparePanel } from './ResultCard';
import UpdateLogModal from './UpdateLogModal';
import ModelRuler from './ModelRuler';

type Step =
  | 'home'
  | 'training'
  | 'scale'
  | 'measure'
  | 'map-b'
  | 'scale-compare'
  | 'compare'
  | 'result';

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
  const [lessonIndex, setLessonIndex] = useState(0);

  const mission = useMemo(
    () => missions.find((m) => m.id === missionId) ?? null,
    [missionId],
  );

  const goHome = () => setStep('home');

  if (step === 'home') {
    return (
      <div className="app">
        <header className="hero">
          <p className="badge">가상 지도 · 수업용</p>
          <h1>별빛 마을 축척 길찾기</h1>
          <p>
            축척을 확인하고, 지도 거리를 실제 거리로 바꾼 뒤 목적에 맞는 경로를
            선택해 보세요.
          </p>
          <p className="notice">
            안전 경로는 수업용 조건이며 실제 이동 안전을 대체하지 않습니다.
            시간·속도는 연습용 가상 값입니다.
          </p>
          <button type="button" onClick={() => setShowLog(true)}>
            업데이트 내역
          </button>
        </header>
        <button
          type="button"
          className="mission-card"
          onClick={() => {
            setMissionId('mission-0');
            setLessonAnswers({});
            setLessonIndex(0);
            setStep('training');
          }}
        >
          <h2>미션 0: 축척 자 훈련</h2>
          <p>1cm = 100m로 지도 길이를 실제 거리로 바꿔 보세요.</p>
        </button>
        <section className="mission-list">
          {missions.map((m) => (
            <button
              key={m.id}
              type="button"
              className="mission-card"
              onClick={() => {
                setMissionId(m.id);
                setStep('scale');
                setAnswers({});
                setAnswersB({});
                setSelectedRoute(null);
                setSelectedByGoal({});
              }}
            >
              <h2>{m.title}</h2>
              <p>{m.description}</p>
            </button>
          ))}
        </section>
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
    const input = lessonAnswers[lesson.id];
    const ok = input === lesson.expectedRealM;

    return (
      <div className="app panel">
        <h2>미션 0: 축척 자 훈련</h2>
        <div className="how-to">
          <p>
            <strong>하는 방법</strong>
          </p>
          <ol>
            <li>모형 자의 칸을 세어 지도 길이(cm)를 확인해요.</li>
            <li>
              축척을 곱해요: 지도 cm × {metersPerCm}m = 실제 거리(m)
            </li>
            <li>아래 칸에 실제 거리(m)를 입력해요.</li>
          </ol>
          <p className="scale-chip">{SCALE_100M.label}</p>
        </div>
        <div className="segment-row">
          <p className="segment-label">
            연습 {lessonIndex + 1}/{scaleLessons.length}
          </p>
          <ModelRuler lengthCm={lesson.mapLengthCm} />
          <p className="calc-hint">
            계산식: {lesson.mapLengthCm}cm × {metersPerCm}m = ? m
          </p>
          <label>
            실제 거리(m)
            <input
              type="number"
              value={input ?? ''}
              onChange={(e) =>
                setLessonAnswers((a) => ({
                  ...a,
                  [lesson.id]: Number(e.target.value),
                }))
              }
            />
          </label>
          {input != null && !ok && (
            <p className="feedback">
              지도에서 잰 길이에 축척의 실제 값을 곱해야 해요.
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
            disabled={lessonIndex === 0}
            onClick={() => setLessonIndex((i) => i - 1)}
          >
            이전
          </button>
          {lessonIndex < scaleLessons.length - 1 ? (
            <button
              type="button"
              disabled={!ok}
              onClick={() => setLessonIndex((i) => i + 1)}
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
        <button type="button" onClick={goHome}>
          처음으로
        </button>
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
        onAnswerChange={(sid, value) =>
          setAnswers((a) => ({ ...a, [sid]: value }))
        }
        highlightRouteId={selectedRoute}
        nextLabel={
          mission.missionType === 'dual-scale' ? '다음: 지도 B' : '다음: 경로 비교'
        }
        onNext={() =>
          setStep(mission.missionType === 'dual-scale' ? 'map-b' : 'compare')
        }
      />
    );
  }

  if (step === 'map-b' && mission.alternateScale) {
    return (
      <SegmentMeasurePanel
        mission={mission}
        title="지도 B 측정 · 환산"
        answers={answersB}
        onAnswerChange={(sid, value) =>
          setAnswersB((a) => ({ ...a, [sid]: value }))
        }
        useAlternateScale
        nextLabel="두 지도 비교"
        onNext={() => setStep('scale-compare')}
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
      />
    );
  }

  if (step === 'compare') {
    return (
      <RouteCompareTable
        mission={mission}
        selectedRoute={selectedRoute}
        onSelectRoute={setSelectedRoute}
        selectedByGoal={selectedByGoal}
        onSelectByGoal={(goal, routeId) =>
          setSelectedByGoal((g) => ({ ...g, [goal]: routeId }))
        }
        activePersona={activePersona}
        onPersonaChange={setActivePersona}
        onSubmit={() => setStep('result')}
      />
    );
  }

  return (
    <ResultCard
      mission={mission}
      selectedRoute={selectedRoute}
      selectedByGoal={selectedByGoal}
      onHome={goHome}
    />
  );
}
