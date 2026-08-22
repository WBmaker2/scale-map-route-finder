import { useId, useMemo, useState } from 'react';
import { reasonTemplates } from '../../data/feedbackRules';

type ReasonBuilderProps = {
  value: string;
  onChange: (sentence: string) => void;
  /** 미션 5용: 배달원/어린이 각각 */
  title?: string;
};

const SLOT = '___';

export default function ReasonBuilder({
  value,
  onChange,
  title = '근거 문장 만들기',
}: ReasonBuilderProps) {
  const idPrefix = useId();
  const [templateIdx, setTemplateIdx] = useState(0);
  const template = reasonTemplates[templateIdx];
  const slotCount = useMemo(
    () => template.split(SLOT).length - 1,
    [template],
  );
  const [slots, setSlots] = useState<string[]>(() =>
    Array(slotCount).fill(''),
  );

  const applyTemplate = (idx: number) => {
    setTemplateIdx(idx);
    const t = reasonTemplates[idx];
    const n = t.split(SLOT).length - 1;
    setSlots(Array(n).fill(''));
    onChange('');
  };

  const assemble = (nextSlots: string[]) => {
    setSlots(nextSlots);
    let i = 0;
    const sentence = template.replace(/___/g, () => nextSlots[i++] || '___');
    onChange(sentence.includes(SLOT) ? '' : sentence);
  };

  return (
    <div className="reason-builder">
      <p>
        <strong>{title}</strong>
      </p>
      <label htmlFor={`${idPrefix}-template`}>
        문장 틀
        <select
          id={`${idPrefix}-template`}
          value={templateIdx}
          onChange={(e) => applyTemplate(Number(e.target.value))}
        >
          {reasonTemplates.map((t, i) => (
            <option key={t} value={i}>
              {t}
            </option>
          ))}
        </select>
      </label>
      <div className="reason-slots">
        {slots.map((s, i) => (
          <label key={i} htmlFor={`${idPrefix}-slot-${i}`}>
            빈칸 {i + 1}
            <input
              id={`${idPrefix}-slot-${i}`}
              type="text"
              value={s}
              onChange={(e) => {
                const next = [...slots];
                next[i] = e.target.value.trim();
                assemble(next);
              }}
              placeholder="단어 입력"
            />
          </label>
        ))}
      </div>
      {value && (
        <p className="reason-preview" role="status" aria-live="polite">
          완성: {value}
        </p>
      )}
    </div>
  );
}
