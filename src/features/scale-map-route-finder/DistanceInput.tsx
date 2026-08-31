import type { RefObject } from 'react';

type DistanceInputProps = {
  id?: string;
  label: string;
  value: number | '';
  onChange: (value: number) => void;
  'aria-label'?: string;
  inputRef?: RefObject<HTMLInputElement>;
};

/** 태블릿 친화: +100 / −100 / 지우기 + 큰 숫자 입력 */
export default function DistanceInput({
  id,
  label,
  value,
  onChange,
  'aria-label': ariaLabel,
  inputRef,
}: DistanceInputProps) {
  const num = value === '' ? 0 : value;

  return (
    <div className="distance-input">
      <label htmlFor={id}>
        {label}
        <input
          ref={inputRef}
          id={id}
          type="number"
          inputMode="numeric"
          min={0}
          step={1}
          value={value}
          onChange={(e) =>
            onChange(e.target.value === '' ? Number.NaN : Number(e.target.value))
          }
          aria-label={ariaLabel ?? label}
        />
      </label>
      <div className="distance-keys" role="group" aria-label="거리 빠른 입력">
        <button
          type="button"
          className="btn-secondary"
          onClick={() => onChange(Math.max(0, num - 100))}
        >
          −100
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => onChange(num + 100)}
        >
          +100
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => onChange(Number.NaN)}
        >
          지우기
        </button>
      </div>
    </div>
  );
}
