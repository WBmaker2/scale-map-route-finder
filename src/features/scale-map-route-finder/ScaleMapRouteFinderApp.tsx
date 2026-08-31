import { useMemo, useState } from 'react';
import { missions } from '../../data/mapCases';
import {
  clearCompletedMissions,
  loadCompletedMissions,
  markMissionComplete,
} from '../../utils/missionProgress';
import HomeScreen from './HomeScreen';
import ResultCard, { ScaleComparePanel } from './ResultCard';
import RouteCompareTable from './RouteCompareTable';
import ScaleGuide from './ScaleGuide';
import SegmentMeasurePanel, { type HintMode } from './SegmentMeasurePanel';
import TrainingScreen from './TrainingScreen';

type Step =
  | 'home'
  | 'training'
  | 'scale'
  | 'measure'
  | 'map-b'
  | 'scale-compare'
  | 'compare'
  | 'result';

type Persona = 'delivery' | 'child';

export default function ScaleMapRouteFinderApp() {
  const [step, setStep] = useState<Step>('home');
  const [missionId, setMissionId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [answersB, setAnswersB] = useState<Record<string, number>>({});
  const [selectedRoute, setSelectedRoute] = useState<string | null>(null);
  const [selectedByGoal, setSelectedByGoal] = useState<
    Partial<Record<Persona, string>>
  >({});
  const [activePersona, setActivePersona] = useState<Persona>('delivery');
  const [hintMode, setHintMode] = useState<HintMode>('guide');
  const [completed, setCompleted] = useState<string[]>(() =>
    typeof window !== 'undefined' ? loadCompletedMissions() : [],
  );

  const mission = useMemo(
    () => missions.find((item) => item.id === missionId) ?? null,
    [missionId],
  );

  const goHome = () => {
    setStep('home');
    setMissionId(null);
    setCompleted(loadCompletedMissions());
  };

  const resetProgress = () => {
    clearCompletedMissions();
    setCompleted([]);
  };

  const setAnswer =
    (setter: typeof setAnswers) => (segmentId: string, value: number | null) => {
      setter((previous) => {
        if (value == null || Number.isNaN(value)) {
          const next = { ...previous };
          delete next[segmentId];
          return next;
        }
        return { ...previous, [segmentId]: value };
      });
    };

  const startMission = (id: string) => {
    setMissionId(id);
    setAnswers({});
    setAnswersB({});
    setSelectedRoute(null);
    setSelectedByGoal({});
    setActivePersona('delivery');
    setHintMode('guide');
    setStep('scale');
  };

  const startTraining = () => {
    setMissionId('mission-0');
    setHintMode('guide');
    setStep('training');
  };

  if (step === 'home') {
    return (
      <HomeScreen
        completed={completed}
        onStartMission={startMission}
        onStartTraining={startTraining}
        onResetProgress={resetProgress}
      />
    );
  }

  if (step === 'training') {
    return <TrainingScreen onHome={goHome} onComplete={() => setStep('result')} />;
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
          setSelectedByGoal((previous) => ({ ...previous, [goal]: routeId }))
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
      answersB={answersB}
      onHome={goHome}
      onRetry={() => setStep('compare')}
      onNextMission={startMission}
      onComplete={(id) => setCompleted(markMissionComplete(id))}
    />
  );
}
