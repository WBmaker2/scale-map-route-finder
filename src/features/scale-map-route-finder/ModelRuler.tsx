type ModelRulerProps = {
  lengthCm: number;
  /** aria / 낭독용 */
  label?: string;
};

/** 모형 눈금칸: 1칸 = 지도 1cm. 화면 확대와 무관하게 칸 수가 길이를 뜻함 */
export default function ModelRuler({ lengthCm, label }: ModelRulerProps) {
  const cells = Math.max(1, Math.round(lengthCm));
  const aria =
    label ??
    `모형 자, ${cells}칸, 지도에서 ${cells}센티미터`;

  return (
    <div className="model-ruler" role="img" aria-label={aria}>
      <div className="model-ruler-head">
        <strong>모형 자</strong>
        <span>1칸 = 지도 1cm</span>
      </div>
      <div className="model-ruler-track">
        {Array.from({ length: cells }, (_, i) => (
          <div key={i} className="model-ruler-cell">
            <span className="model-ruler-tick">{i + 1}</span>
          </div>
        ))}
      </div>
      <p className="model-ruler-caption">
        칸을 세어 보세요 → 지도 길이 <strong>{cells}cm</strong>
      </p>
    </div>
  );
}
