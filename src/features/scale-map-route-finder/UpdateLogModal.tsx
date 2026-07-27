export default function UpdateLogModal({
  entries,
  onClose,
}: {
  entries: { date: string; text: string }[];
  onClose: () => void;
}) {
  return (
    <div className="modal" role="dialog" aria-label="업데이트 내역">
      <div className="panel">
        <h2>업데이트 내역</h2>
        <ul>
          {entries.map((c) => (
            <li key={c.date + c.text}>
              <strong>{c.date}</strong> {c.text}
            </li>
          ))}
        </ul>
        <button type="button" onClick={onClose}>
          닫기
        </button>
      </div>
    </div>
  );
}
