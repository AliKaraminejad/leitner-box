import { useState } from 'react';
import type { FormEvent } from 'react';
import { parseCloze } from '../logic/cloze';
import type { ClozeBlank } from '../logic/cloze';

interface Props {
  submitLabel: string;
  initialText?: string;
  onSubmit: (text: string, blanks: ClozeBlank[]) => void;
  onCancel?: () => void;
}

export default function ClozeForm({ submitLabel, initialText = '', onSubmit, onCancel }: Props) {
  const [text, setText] = useState(initialText);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = text.trim();
    const parsed = parseCloze(trimmed);
    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }
    onSubmit(trimmed, parsed.blanks);
    setText(initialText);
    setError(null);
  }

  return (
    <form className="form-stack" onSubmit={handleSubmit} noValidate>
      <label className="field">
        <span>متن (هر جای خالی را داخل [[ ]] بگذارید)</span>
        <textarea
          rows={3}
          value={text}
          placeholder="پایتخت ایران [[تهران]] است"
          onChange={(e) => setText(e.target.value)}
        />
      </label>
      {error !== null && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="actions">
        <button type="submit" className="primary">
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel}>
            انصراف
          </button>
        )}
      </div>
    </form>
  );
}
