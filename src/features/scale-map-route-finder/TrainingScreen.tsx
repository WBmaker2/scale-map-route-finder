import { useEffect, useRef, useState } from 'react';
import { SCALE_100M } from '../../data/feedbackRules';
import { scaleLessons } from '../../data/scaleLessons';
import {
  formatScaleFormula,
  scaleToMetersPerCm,
} from '../../utils/scaleCalculation';
import { stepwiseWrongFeedback } from '../../utils/wrongFeedback';
import DistanceInput from './DistanceInput';
import ModelRuler from './ModelRuler';
import MissionStepProgress from './MissionStepProgress';
import useFocusOnMount from './useFocusOnMount';
import type { HintMode } from './SegmentMeasurePanel';

type TrainingScreenProps = {
  onHome: () => void;
  onComplete: () => void;
};

export default function TrainingScreen({ onHome, onComplete }: TrainingScreenProps) {
  const headingRef = useFocusOnMount<HTMLHeadingElement>();
  const inputRef = useRef<HTMLInputElement>(null);
  const [lessonIndex, setLessonIndex] = useState(0);
  const [lessonAnswers, setLessonAnswers] = useState<Record<string, number>>({});
  const [hintMode, setHintMode] = useState<HintMode>('guide');
  const [lessonAttempts, setLessonAttempts] = useState(0);
  const metersPerCm = scaleToMetersPerCm(SCALE_100M);
  const lesson = scaleLessons[lessonIndex];
  const allOk = scaleLessons.every(
    (item) => lessonAnswers[item.id] === item.expectedRealM,
  );
  const has = Object.prototype.hasOwnProperty.call(lessonAnswers, lesson.id);
  const input = has ? lessonAnswers[lesson.id] : '';
  const ok = has && input === lesson.expectedRealM;
  const guide = hintMode === 'guide';

  useEffect(() => {
    if (lessonIndex > 0) inputRef.current?.focus();
  }, [lessonIndex]);

  return (
    <div className="app panel">
      <div className="panel-top">
        <div>
          <p className="mission-chip">
            미션 0 · 연습 {lessonIndex + 1}/{scaleLessons.length}
          </p>
          <h2 ref={headingRef} className="screen-heading" tabIndex={-1}>
            축척 자 훈련
          </h2>
        </div>
        <button type="button" className="btn-secondary" onClick={onHome}>
          처음으로
        </button>
      </div>
      <MissionStepProgress current="training" />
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
          <li>모형 자 칸 수를 세요.</li>
          <li>칸 수에 {metersPerCm}m를 곱해요.</li>
          <li>답을 m 단위로 입력해요.</li>
        </ol>
        <p className="scale-chip">{SCALE_100M.label}</p>
      </div>
      <div className="segment-row">
        <ModelRuler lengthCm={lesson.mapLengthCm} revealLength={guide} />
        {guide ? (
          <p className="calc-hint">
            계산식: {formatScaleFormula(lesson.mapLengthCm, metersPerCm)}
          </p>
        ) : (
          <p className="calc-hint muted-hint">
            힌트: 칸 수 × {metersPerCm}m = 실제 거리(m)
          </p>
        )}
        <DistanceInput
          id={`lesson-${lesson.id}`}
          label="실제 거리(m)"
          inputRef={inputRef}
          value={input === '' ? '' : Number(input)}
          onChange={(value) => {
            if (Number.isNaN(value)) {
              setLessonAnswers((answers) => {
                const next = { ...answers };
                delete next[lesson.id];
                return next;
              });
              return;
            }
            setLessonAnswers((answers) => ({ ...answers, [lesson.id]: value }));
            if (value !== lesson.expectedRealM) {
              setLessonAttempts((attempts) => attempts + 1);
            }
          }}
        />
        {has && !ok && (
          <p className="feedback" role="status" aria-live="polite">
            {stepwiseWrongFeedback(
              lessonAttempts,
              metersPerCm,
              lesson.mapLengthCm,
              guide || lessonAttempts >= 3,
            )}
          </p>
        )}
        {ok && (
          <p className="success" role="status" aria-live="polite">
            맞아요!{' '}
            {formatScaleFormula(
              lesson.mapLengthCm,
              metersPerCm,
              lesson.expectedRealM,
            )}
          </p>
        )}
      </div>
      <div className="step-nav">
        <button
          type="button"
          className="btn-secondary"
          disabled={lessonIndex === 0}
          onClick={() => setLessonIndex((index) => index - 1)}
        >
          이전
        </button>
        {lessonIndex < scaleLessons.length - 1 ? (
          <button
            type="button"
            className={ok ? 'gi-pulse' : undefined}
            disabled={!ok}
            onClick={() => {
              setLessonIndex((index) => index + 1);
              setLessonAttempts(0);
            }}
          >
            다음 연습
          </button>
        ) : (
          <button
            type="button"
            className={allOk ? 'gi-pulse' : undefined}
            disabled={!allOk}
            onClick={onComplete}
          >
            훈련 완료
          </button>
        )}
      </div>
    </div>
  );
}
