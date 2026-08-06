import { useEffect, useState } from 'react';
import type { RouteCase } from '../../types/routeCase';
import { mapToRealDistanceM, scaleMatchEqual } from '../../utils/routeEvaluation';
import { feedbackMessages } from '../../data/feedbackRules';
import { missions } from '../../data/mapCases';
import {
  nextMissionId,
  studentRouteDistanceM,
  studentRouteTimeMinutes,
} from '../../utils/studentAnswers';
import { markMissionComplete } from '../../utils/missionProgress';
import ReasonBuilder from './ReasonBuilder';

type Persona = 'delivery' | 'child';

type ResultCardProps = {
  mission: RouteCase | null;
  trainingComplete?: boolean;
  selectedRoute: string | null;
  selectedByGoal: Partial<Record<Persona, string>>;
  answers?: Record<string, number>;
  onHome: () => void;
  onNextMission?: (missionId: string) => void;
  onComplete?: (missionId: string) => void;
};

export default function ResultCard({
  mission,
  trainingComplete,
  selectedRoute,
  selectedByGoal,
  answers = {},
  onHome,
  onNextMission,
  onComplete,
}: ResultCardProps) {
  const [reason, setReason] = useState('');
  const [reasonDelivery, setReasonDelivery] = useState('');
  const [reasonChild, setReasonChild] = useState('');

  useEffect(() => {
    const id = trainingComplete ? 'mission-0' : mission?.id;
    if (!id) return;
    markMissionComplete(id);
    onComplete?.(id);
    // onComplete는 렌더마다 바뀔 수 있어 id만 의존
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trainingComplete, mission?.id]);

  if (trainingComplete || !mission) {
    const next = nextMissionId('mission-0');
    const nextTitle = missions.find((m) => m.id === next)?.title;
    return (
      <div className="app panel">
        <h2>결과 카드</h2>
        <p className="success">축척 자 훈련을 완료했어요!</p>
        <p>잘한 점: 모형 자 칸을 세고 축척을 곱해 실제 거리를 구했어요.</p>
        <p className="notice">{feedbackMessages.success}</p>
        {next && onNextMission && (
          <button type="button" onClick={() => onNextMission(next)}>
            다음 미션: {nextTitle}
          </button>
        )}
        <button type="button" className="btn-secondary" onClick={onHome}>
          처음으로
        </button>
      </div>
    );
  }

  const accepted =
    mission.missionType === 'dual-persona'
      ? (mission.acceptedRouteIdsByGoal.delivery?.includes(
          selectedByGoal.delivery ?? '',
        ) &&
          mission.acceptedRouteIdsByGoal.child?.includes(
            selectedByGoal.child ?? '',
          ))
      : mission.missionType === 'dual-scale'
        ? mission.segments.every((s) => scaleMatchEqual(mission, s.id))
        : (mission.acceptedRouteIdsByGoal[mission.goalId]?.includes(
            selectedRoute ?? '',
          ) ?? false);

  const routeLabel = (id: string | null | undefined) =>
    mission.routes.find((r) => r.id === id)?.label ?? '—';

  const next = nextMissionId(mission.id);
  const nextTitle = missions.find((m) => m.id === next)?.title;

  const summaryBits: string[] = [];
  if (mission.missionType === 'dual-persona') {
    summaryBits.push(`배달원 → ${routeLabel(selectedByGoal.delivery)}`);
    summaryBits.push(`어린이 → ${routeLabel(selectedByGoal.child)}`);
  } else if (mission.missionType === 'dual-scale') {
    summaryBits.push('두 지도의 실제 거리가 같음을 확인했어요.');
  } else if (selectedRoute) {
    const dist = studentRouteDistanceM(mission, selectedRoute, answers);
    const time = studentRouteTimeMinutes(mission, selectedRoute, answers);
    summaryBits.push(`선택: ${routeLabel(selectedRoute)}`);
    if (dist != null) summaryBits.push(`내가 잰 거리 합계: ${dist}m`);
    if (time != null) {
      summaryBits.push(`예상 시간: ${Math.round(time * 10) / 10}분`);
    }
  }

  const reasonReady =
    mission.missionType === 'dual-persona'
      ? Boolean(reasonDelivery && reasonChild)
      : Boolean(reason);

  const copyText = () => {
    const parts = [
      mission.title,
      ...summaryBits,
      reason || reasonDelivery || '',
      reasonChild,
      accepted ? feedbackMessages.success : '다시 비교해 보세요.',
    ].filter(Boolean);
    navigator.clipboard?.writeText(parts.join('\n'));
  };

  return (
    <div className="app panel">
      <div className="panel-top">
        <h2>결과 카드</h2>
        <button type="button" className="btn-secondary" onClick={onHome}>
          처음으로
        </button>
      </div>
      <p className={accepted ? 'success' : 'feedback'}>
        {accepted
          ? '목적에 맞는 경로를 선택했어요!'
          : '다시 거리와 조건을 비교해 보세요.'}
      </p>
      <ul className="result-summary">
        {summaryBits.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <p className="notice">{mission.constraintLabels.join(' · ')}</p>

      {mission.missionType === 'dual-persona' ? (
        <>
          <ReasonBuilder
            title="배달원 근거 문장"
            value={reasonDelivery}
            onChange={setReasonDelivery}
          />
          <ReasonBuilder
            title="어린이 근거 문장"
            value={reasonChild}
            onChange={setReasonChild}
          />
        </>
      ) : (
        <ReasonBuilder value={reason} onChange={setReason} />
      )}

      {reasonReady && accepted && (
        <p className="success">{feedbackMessages.success}</p>
      )}

      <div className="step-nav">
        {accepted && next && onNextMission && (
          <button type="button" onClick={() => onNextMission(next)}>
            다음 미션: {nextTitle}
          </button>
        )}
        <button type="button" className="btn-secondary" onClick={copyText}>
          결과 복사
        </button>
      </div>
    </div>
  );
}

export function ScaleComparePanel({
  mission,
  answers,
  answersB,
  onResult,
  onHome,
}: {
  mission: RouteCase;
  answers: Record<string, number>;
  answersB: Record<string, number>;
  onResult: () => void;
  onHome: () => void;
}) {
  const seg = mission.segments[0];
  const aM = mapToRealDistanceM(seg.mapLengthCm, mission.scale);
  const altCm =
    seg.alternateMapLengthCm ??
    seg.mapLengthCm *
      (mission.scale.realValue / mission.alternateScale!.realValue);
  const bM = mapToRealDistanceM(altCm, mission.alternateScale!);
  const studentA = answers[seg.id];
  const studentB = answersB[seg.id];
  const match =
    aM === bM && Number(studentA) === aM && Number(studentB) === bM;

  return (
    <div className="app panel">
      <div className="panel-top">
        <h2>실제 거리 비교</h2>
        <button type="button" className="btn-secondary" onClick={onHome}>
          처음으로
        </button>
      </div>
      <p className="notice">아래는 여러분이 입력한 값이에요.</p>
      <p>
        지도 A: {studentA != null ? `${studentA}m` : '입력 필요'} · 지도 B:{' '}
        {studentB != null ? `${studentB}m` : '입력 필요'}
      </p>
      <p>
        {match
          ? '축척이 다르지만 실제 거리는 같아요!'
          : '두 값을 다시 계산해 보세요.'}
      </p>
      <button type="button" disabled={!match} onClick={onResult}>
        결과 보기
      </button>
    </div>
  );
}
