import type { RouteCase } from '../../types/routeCase';
import { mapToRealDistanceM, scaleMatchEqual } from '../../utils/routeEvaluation';

type Persona = 'delivery' | 'child';

type ResultCardProps = {
  mission: RouteCase | null;
  trainingComplete?: boolean;
  selectedRoute: string | null;
  selectedByGoal: Partial<Record<Persona, string>>;
  onHome: () => void;
};

export default function ResultCard({
  mission,
  trainingComplete,
  selectedRoute,
  selectedByGoal,
  onHome,
}: ResultCardProps) {
  if (trainingComplete || !mission) {
    return (
      <div className="app panel">
        <h2>결과 카드</h2>
        <p>축척 자 훈련을 완료했어요!</p>
        <button type="button" onClick={onHome}>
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

  return (
    <div className="app panel">
      <h2>결과 카드</h2>
      {mission.missionType === 'dual-persona' ? (
        <>
          <p>
            배달원:{' '}
            {mission.routes.find((r) => r.id === selectedByGoal.delivery)?.label}
          </p>
          <p>
            어린이:{' '}
            {mission.routes.find((r) => r.id === selectedByGoal.child)?.label}
          </p>
        </>
      ) : mission.missionType === 'dual-scale' ? (
        <p>두 지도의 실제 거리가 같음을 확인했어요.</p>
      ) : (
        <p>
          선택 경로:{' '}
          {mission.routes.find((r) => r.id === selectedRoute)?.label}
        </p>
      )}
      <p>
        {accepted
          ? '목적에 맞는 경로를 선택했어요.'
          : '다시 거리와 조건을 비교해 보세요.'}
      </p>
      <button
        type="button"
        onClick={() =>
          navigator.clipboard?.writeText(
            document.querySelector('.panel')?.textContent ?? '',
          )
        }
      >
        결과 복사
      </button>
      <button type="button" onClick={onHome}>
        처음으로
      </button>
    </div>
  );
}

export function ScaleComparePanel({
  mission,
  answers,
  answersB,
  onResult,
}: {
  mission: RouteCase;
  answers: Record<string, number>;
  answersB: Record<string, number>;
  onResult: () => void;
}) {
  const seg = mission.segments[0];
  const aM = mapToRealDistanceM(seg.mapLengthCm, mission.scale);
  const altCm =
    seg.alternateMapLengthCm ??
    seg.mapLengthCm *
      (mission.scale.realValue / mission.alternateScale!.realValue);
  const bM = mapToRealDistanceM(altCm, mission.alternateScale!);
  const match =
    aM === bM &&
    Number(answers[seg.id]) === aM &&
    Number(answersB[seg.id]) === bM;

  return (
    <div className="app panel">
      <h2>실제 거리 비교</h2>
      <p>
        지도 A: {aM}m · 지도 B: {bM}m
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
