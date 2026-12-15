import { useState } from 'react';
import { useCountdown } from '../hooks/useCountdown';
import { TIMED_LIMIT_MS, TIMED_WARNING_MS } from '../logic/session';
import { useApp } from '../state/AppContext';
import type { Flashcard, StudySession } from '../types';

interface Props {
  session: StudySession;
  card: Flashcard | undefined;
}

export default function StudyCard({ session, card }: Props) {
  const { dispatch, history } = useApp();
  const [revealedAt, setRevealedAt] = useState<number | null>(null);
  const revealed = revealedAt === session.index;
  const total = session.queue.length;

  function submit(correct: boolean, timedOut: boolean) {
    dispatch({
      type: 'session/answer',
      correct,
      timedOut,
      expectedIndex: session.index,
      now: Date.now(),
    });
  }

  const remaining = useCountdown(session.index, TIMED_LIMIT_MS, session.timed, () =>
    submit(false, true),
  );
  const warning = remaining <= TIMED_WARNING_MS;

  return (
    <section className="study">
      <div className="stats">
        <span>
          کارت {(session.index + 1).toLocaleString('fa-IR')} از {total.toLocaleString('fa-IR')}
        </span>
        <span className="ok">درست: {session.correct.toLocaleString('fa-IR')}</span>
        <span className="bad">غلط: {session.wrong.toLocaleString('fa-IR')}</span>
      </div>

      {session.timed && (
        <div className={warning ? 'timer warning' : 'timer'} role="timer" aria-live="off">
          <span>{Math.ceil(remaining / 1000).toLocaleString('fa-IR')} ثانیه</span>
          <div className="timer-bar">
            <div style={{ width: `${(remaining / TIMED_LIMIT_MS) * 100}%` }} />
          </div>
        </div>
      )}

      {card ? (
        <div className="flashcard">
          <p className="flashcard-question">{card.question}</p>
          {revealed ? (
            <>
              <p className="flashcard-answer">{card.answer}</p>
              <div className="actions center">
                <button className="primary" onClick={() => submit(true, false)}>
                  بلد بودم
                </button>
                <button className="danger" onClick={() => submit(false, false)}>
                  بلد نبودم
                </button>
              </div>
            </>
          ) : (
            <div className="actions center">
              <button className="primary" onClick={() => setRevealedAt(session.index)}>
                نمایش پاسخ
              </button>
            </div>
          )}
        </div>
      ) : (
        <p className="error">این کارت دیگر وجود ندارد.</p>
      )}

      <div className="actions center">
        {!session.timed && (
          <>
            <button
              disabled={history.undo.length === 0}
              onClick={() => dispatch({ type: 'session/undo' })}
            >
              بازگرداندن (Undo)
            </button>
            <button
              disabled={history.redo.length === 0}
              onClick={() => dispatch({ type: 'session/redo' })}
            >
              اعمال دوباره (Redo)
            </button>
          </>
        )}
        <button onClick={() => dispatch({ type: 'session/end', now: Date.now() })}>
          پایان جلسه
        </button>
      </div>
    </section>
  );
}
