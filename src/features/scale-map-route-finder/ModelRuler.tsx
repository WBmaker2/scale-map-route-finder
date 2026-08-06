type ModelRulerProps = {
  lengthCm: number;
  label?: string;
  /** false면 칸만 보이고 '지도 길이 Ncm' 문구는 숨김(도전 모드) */
  revealLength?: boolean;
};

export default function ModelRuler({
  lengthCm,
  label,
  revealLength = true,
}: ModelRulerProps) {
  const cells = Math.max(1, Math.round(lengthCm));
  const aria =
    label ??
    (revealLength
      ? `모형 자, ${cells}칸, 지도에서 ${cells}센티미터`
      : `모형 자, ${cells}칸. 칸을 세어 보세요`);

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
        {revealLength ? (
          <>
            칸을 세어 보세요 → 지도 길이 <strong>{cells}cm</strong>
          </>
        ) : (
          <>칸 수를 세어 지도 길이(cm)를 스스로 확인해요.</>
        )}
      </p>
    </div>
  );
}
