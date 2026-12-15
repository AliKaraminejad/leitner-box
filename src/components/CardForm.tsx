import { useState } from 'react';
import type { FormEvent } from 'react';
import { validateCardFields } from '../logic/validation';

interface Props {
  submitLabel: string;
  initialQuestion?: string;
  initialAnswer?: string;
  onSubmit: (question: string, answer: string) => void;
  onCancel?: () => void;
}

export default function CardForm({
  submitLabel,
  initialQuestion = '',
  initialAnswer = '',
  onSubmit,
  onCancel,
}: Props) {
  const [question, setQuestion] = useState(initialQuestion);
  const [answer, setAnswer] = useState(initialAnswer);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = validateCardFields(question, answer);
    if (problem !== null) {
      setError(problem);
      return;
    }
    onSubmit(question.trim(), answer.trim());
    setQuestion(initialQuestion);
    setAnswer(initialAnswer);
    setError(null);
  }

  return (
    <form className="form-stack" onSubmit={handleSubmit} noValidate>
      <label className="field">
        <span>سوال</span>
        <textarea rows={2} value={question} onChange={(e) => setQuestion(e.target.value)} />
      </label>
      <label className="field">
        <span>پاسخ</span>
        <textarea rows={2} value={answer} onChange={(e) => setAnswer(e.target.value)} />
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
