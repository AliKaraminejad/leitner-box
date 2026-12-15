import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { exportJson, mergeImport, parseImport } from '../logic/transfer';
import { useApp } from '../state/AppContext';

type Status =
  | { kind: 'idle' }
  | { kind: 'reading' }
  | { kind: 'error'; message: string }
  | { kind: 'success'; message: string };

export default function DataTransfer() {
  const { data, dispatch } = useApp();
  const [status, setStatus] = useState<Status>({ kind: 'idle' });

  function handleExport() {
    const blob = new Blob([exportJson(data)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'leitner-box.json';
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setStatus({ kind: 'reading' });
    try {
      const text = await file.text();
      const parsed = parseImport(text);
      if (!parsed.ok) {
        setStatus({ kind: 'error', message: parsed.error });
        return;
      }
      const merged = mergeImport(data, parsed);
      if (!merged.ok) {
        setStatus({ kind: 'error', message: merged.error });
        return;
      }
      dispatch({ type: 'data/set', data: merged.data });
      setStatus({
        kind: 'success',
        message: `${parsed.decks.length.toLocaleString('fa-IR')} مجموعه و ${parsed.cards.length.toLocaleString('fa-IR')} کارت وارد شد.`,
      });
    } catch {
      setStatus({ kind: 'error', message: 'خواندن فایل ممکن نشد.' });
    } finally {
      input.value = '';
    }
  }

  return (
    <div className="form-stack">
      <div className="actions">
        <button onClick={handleExport}>خروجی JSON</button>
        <label className="button file-button">
          ورود از فایل JSON
          <input type="file" accept="application/json,.json" onChange={handleImport} hidden />
        </label>
      </div>
      {status.kind === 'reading' && <p className="muted">در حال خواندن فایل…</p>}
      {status.kind === 'error' && (
        <p className="error" role="alert">
          {status.message}
        </p>
      )}
      {status.kind === 'success' && <p className="ok">{status.message}</p>}
    </div>
  );
}
