type MissionStep = 'training' | 'scale' | 'measure' | 'compare' | 'result';

const steps: Array<{ id: MissionStep; label: string }> = [
  { id: 'training', label: '축척 연습' },
  { id: 'scale', label: '축척 확인' },
  { id: 'measure', label: '거리 측정' },
  { id: 'compare', label: '경로 비교' },
  { id: 'result', label: '결과' },
];

export default function MissionStepProgress({ current }: { current: MissionStep }) {
  const currentIndex = steps.findIndex((step) => step.id === current);

  return (
    <nav className="mission-step-progress" aria-label="미션 진행 단계">
      <ol>
        {steps.map((step, index) => (
          <li
            key={step.id}
            className={index === currentIndex ? 'active' : index < currentIndex ? 'complete' : undefined}
            aria-current={index === currentIndex ? 'step' : undefined}
          >
            <span className="step-number" aria-hidden>
              {index < currentIndex ? '✓' : index + 1}
            </span>
            <span>{step.label}</span>
          </li>
        ))}
      </ol>
    </nav>
  );
}
