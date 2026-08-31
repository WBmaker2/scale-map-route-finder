import { useEffect, useState } from 'react';
import type { RouteCase } from '../../types/routeCase';
import { feedbackMessages } from '../../data/feedbackRules';
import { missions } from '../../data/mapCases';
import { mapToRealDistanceM } from '../../utils/routeEvaluation';
import {
  nextMissionId,
  studentRouteDistanceM,
  studentRouteTimeMinutes,
} from '../../utils/studentAnswers';
import { markMissionComplete } from '../../utils/missionProgress';
import { routeChoiceFeedback } from '../../utils/routeFeedback';
import { scoreMission, type MissionScore } from '../../utils/missionScoring';
import ReasonBuilder from './ReasonBuilder';
import MissionStepProgress from './MissionStepProgress';
import useFocusOnMount from './useFocusOnMount';

type Persona = 'delivery' | 'child';

type ResultCardProps = {
  mission: RouteCase | null;
  trainingComplete?: boolean;
  selectedRoute: string | null;
  selectedByGoal: Partial<Record<Persona, string>>;
  answers?: Record<string, number>;
  answersB?: Record<string, number>;
  onHome: () => void;
  onRetry?: () => void;
  onNextMission?: (missionId: string) => void;
  onComplete?: (missionId: string) => void;
};

const scoreLabels: Array<keyof Pick<MissionScore, 'calculation' | 'conditions' | 'routeChoice' | 'reason'>> = [
  'calculation',
  'conditions',
  'routeChoice',
  'reason',
];

const scoreNames: Record<(typeof scoreLabels)[number], string> = {
  calculation: '축척 계산',
  conditions: '조건 확인',
  routeChoice: '경로 선택',
  reason: '근거 설명',
};

async function copyTextToClipboard(text: string) {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand('copy');
  textarea.remove();
  if (!copied) throw new Error('copy failed');
}

export default function ResultCard({
  mission,
  trainingComplete,
  selectedRoute,
  selectedByGoal,
  answers = {},
  answersB = {},
  onHome,
  onRetry,
  onNextMission,
  onComplete,
}: ResultCardProps) {
  const headingRef = useFocusOnMount<HTMLHeadingElement>();
  const [reason, setReason] = useState('');
  const [reasonDelivery, setReasonDelivery] = useState('');
  const [reasonChild, setReasonChild] = useState('');
  const [copyStatus, setCopyStatus] = useState('');

  const reasonReady = mission
    ? mission.missionType === 'dual-persona'
      ? Boolean(reasonDelivery && reasonChild)
      : Boolean(reason)
    : false;
  const score = mission
    ? scoreMission(
        mission,
        answers,
        answersB,
        selectedRoute,
        selectedByGoal,
        reasonReady,
      )
    : null;
  const accepted = trainingComplete || Boolean(score?.routeChoice);
  const completedId = trainingComplete
    ? 'mission-0'
    : accepted && mission
      ? mission.id
      : null;

  useEffect(() => {
    if (!completedId) return;
    markMissionComplete(completedId);
    onComplete?.(completedId);
    // 완료 기록은 결과 화면 진입 시 한 번만 부모 저장소와 동기화합니다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [completedId]);

  if (trainingComplete || !mission) {
    const next = nextMissionId('mission-0');
    const nextTitle = missions.find((item) => item.id === next)?.title;
    return (
      <div className="app panel">
        <MissionStepProgress current="result" />
        <div className="complete-stamp" role="status" aria-live="polite">
          <span className="complete-stamp-check" aria-hidden>
            ✓
          </span>
          <span>미션 0 완료</span>
        </div>
        <h2 ref={headingRef} className="screen-heading" tabIndex={-1}>
          결과 카드
        </h2>
        <p className="success" role="status" aria-live="polite">
          축척 자 훈련을 완료했어요!
        </p>
        <p>잘한 점: 모형 자 칸을 세고 축척을 곱해 실제 거리를 구했어요.</p>
        <p className="notice">
          홈 화면 미션 카드에 <strong>완료</strong> 표시가 남아요.
        </p>
        <p className="notice">{feedbackMessages.success}</p>
        {next && onNextMission && (
          <button type="button" className="gi-pulse" onClick={() => onNextMission(next)}>
            다음 미션: {nextTitle}
          </button>
        )}
        <button type="button" className="btn-secondary" onClick={onHome}>
          처음으로
        </button>
      </div>
    );
  }

  const routeLabel = (id: string | null | undefined) =>
    mission.routes.find((route) => route.id === id)?.label ?? '—';
  const next = nextMissionId(mission.id);
  const nextTitle = missions.find((item) => item.id === next)?.title;
  const missionNum = mission.id.replace('mission-', '');

  const summaryBits: string[] = [];
  if (mission.missionType === 'dual-persona') {
    summaryBits.push(`배달원 → ${routeLabel(selectedByGoal.delivery)}`);
    summaryBits.push(`어린이 → ${routeLabel(selectedByGoal.child)}`);
  } else if (mission.missionType === 'dual-scale') {
    const segment = mission.segments[0];
    summaryBits.push(
      `지도 A 입력: ${answers[segment.id] ?? '입력 필요'}m · 지도 B 입력: ${answersB[segment.id] ?? '입력 필요'}m`,
    );
    summaryBits.push('두 지도의 실제 거리가 같음을 확인했어요.');
  } else if (selectedRoute) {
    const distance = studentRouteDistanceM(mission, selectedRoute, answers);
    const time = studentRouteTimeMinutes(mission, selectedRoute, answers);
    summaryBits.push(`선택: ${routeLabel(selectedRoute)}`);
    if (distance != null) summaryBits.push(`내가 잰 거리 합계: ${distance}m`);
    if (time != null) summaryBits.push(`예상 시간: ${Math.round(time * 10) / 10}분`);
  }

  const feedback = routeChoiceFeedback(mission, selectedRoute, selectedByGoal);

  const copyResult = async () => {
    const parts = [
      mission.title,
      ...summaryBits,
      reason || reasonDelivery || '',
      reasonChild,
      accepted ? feedbackMessages.success : feedback ?? '다시 비교해 보세요.',
    ].filter(Boolean);
    try {
      await copyTextToClipboard(parts.join('\n'));
      setCopyStatus('결과를 복사했어요.');
    } catch {
      setCopyStatus('복사하지 못했어요. 결과를 직접 선택해 주세요.');
    }
  };

  return (
    <div className="app panel">
      <div className="panel-top">
        <h2 ref={headingRef} className="screen-heading" tabIndex={-1}>
          결과 카드
        </h2>
        <button type="button" className="btn-secondary" onClick={onHome}>
          처음으로
        </button>
      </div>
      <MissionStepProgress current="result" />
      {accepted && (
        <div className="complete-stamp" role="status" aria-live="polite">
          <span className="complete-stamp-check" aria-hidden>
            ✓
          </span>
          <span>미션 {missionNum} 완료</span>
        </div>
      )}
      <p className={accepted ? 'success' : 'feedback'} role="status" aria-live="polite">
        {accepted ? '목적에 맞는 경로를 선택했어요!' : feedback}
      </p>
      {accepted && (
        <p className="notice">
          홈 화면에서 이 미션에 <strong>완료</strong> 표시가 나타나요.
        </p>
      )}
      <ul className="result-summary">
        {summaryBits.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <p className="notice">{mission.constraintLabels.join(' · ')}</p>

      {score && (
        <section className="score-card" aria-label="학습 확인 점수">
          <div className="score-card-heading">
            <h3>학습 확인</h3>
            <strong>{score.earned}/{score.total}</strong>
          </div>
          <p className="score-explanation">
            {score.reason
              ? '근거 문장까지 완성했어요.'
              : accepted
                ? '경로는 맞았어요. 근거 문장까지 완성하면 4/4예요.'
                : '경로를 다시 비교한 뒤, 근거 문장도 완성해 보세요.'}
          </p>
          <ul>
            {scoreLabels.map((key) => (
              <li key={key} className={score[key] ? 'score-ok' : 'score-pending'}>
                <span aria-hidden>{score[key] ? '✓' : '○'}</span>
                <span>{scoreNames[key]}</span>
                <span>{score[key] ? '확인됨' : '다시 확인'}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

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
        <p className="success" role="status" aria-live="polite">
          {feedbackMessages.success}
        </p>
      )}

      <div className="step-nav">
        {!accepted && onRetry && (
          <button type="button" className="gi-pulse" onClick={onRetry}>
            경로 다시 비교
          </button>
        )}
        {accepted && next && onNextMission && (
          <button type="button" className="gi-pulse" onClick={() => onNextMission(next)}>
            다음 미션: {nextTitle}
          </button>
        )}
        {!accepted && (
          <button type="button" className="btn-secondary" onClick={onHome}>
            처음부터 다시
          </button>
        )}
        <button type="button" className="btn-secondary" onClick={copyResult}>
          결과 복사
        </button>
      </div>
      {copyStatus && (
        <p className="notice" role="status" aria-live="polite">
          {copyStatus}
        </p>
      )}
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
  const headingRef = useFocusOnMount<HTMLHeadingElement>();
  const segment = mission.segments[0];
  const aM = mapToRealDistanceM(segment.mapLengthCm, mission.scale);
  const altCm =
    segment.alternateMapLengthCm ??
    segment.mapLengthCm *
      (mission.scale.realValue / mission.alternateScale!.realValue);
  const bM = mapToRealDistanceM(altCm, mission.alternateScale!);
  const studentA = answers[segment.id];
  const studentB = answersB[segment.id];
  const match =
    aM === bM && Number(studentA) === aM && Number(studentB) === bM;

  return (
    <div className="app panel">
      <div className="panel-top">
        <h2 ref={headingRef} className="screen-heading" tabIndex={-1}>
          실제 거리 비교
        </h2>
        <button type="button" className="btn-secondary" onClick={onHome}>
          처음으로
        </button>
      </div>
      <MissionStepProgress current="compare" />
      <p className="notice">아래는 여러분이 입력한 값이에요.</p>
      <p>
        지도 A: {studentA != null ? `${studentA}m` : '입력 필요'} · 지도 B:{' '}
        {studentB != null ? `${studentB}m` : '입력 필요'}
      </p>
      <p className={match ? 'success' : 'feedback'} role="status" aria-live="polite">
        {match
          ? '축척이 다르지만 실제 거리는 같아요!'
          : '두 값을 다시 계산해 보세요.'}
      </p>
      <button type="button" className={match ? 'gi-pulse' : undefined} disabled={!match} onClick={onResult}>
        결과 보기
      </button>
    </div>
  );
}
