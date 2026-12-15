import { useState } from 'react';
import type { FormEvent } from 'react';
import { validateDeckName } from '../logic/validation';
import type { Deck } from '../types';

interface Props {
  decks: Deck[];
  submitLabel: string;
  initialName?: string;
  ignoreId?: string;
  onSubmit: (name: string) => void;
  onCancel?: () => void;
}

export default function DeckForm({
  decks,
  submitLabel,
  initialName = '',
  ignoreId,
  onSubmit,
  onCancel,
}: Props) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = validateDeckName(name, decks, ignoreId);
    if (problem !== null) {
      setError(problem);
      return;
    }
    onSubmit(name.trim());
    setName(initialName);
    setError(null);
  }

  return (
    <form className="form-row" onSubmit={handleSubmit} noValidate>
      <label className="field">
        <span>نام مجموعه</span>
        <input value={name} onChange={(e) => setName(e.target.value)} aria-invalid={error !== null} />
      </label>
      <button type="submit" className="primary">
        {submitLabel}
      </button>
      {onCancel && (
        <button type="button" onClick={onCancel}>
          انصراف
        </button>
      )}
      {error !== null && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
