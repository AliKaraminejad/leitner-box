import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  isQuizFinished,
  nextQuestion,
  startQuiz,
  submitAnswer,
  summarizeQuiz,
} from '../logic/quiz';
import type { QuizState } from '../logic/quiz';
import { useApp } from '../state/AppContext';

export default function QuizPage() {
  const { deckId } = useParams();
  const { data } = useApp();
  const [quiz, setQuiz] = useState<QuizState | null>(null);
  const [typed, setTyped] = useState('');

  const deck = data.decks.find((d) => d.id === deckId);
  if (!deck) {
    return (
      <p className="empty">
        این مجموعه پیدا نشد. <Link to="/">بازگشت به مجموعه‌ها</Link>
      </p>
    );
  }

  const cards = data.cards.filter((c) => c.deckId === deck.id);
  const back = (
    <p>
      <Link to={`/study/${deck.id}`}>← بازگشت</Link>
    </p>
  );

  if (quiz === null) {
    return (
      <section>
        {back}
        <h2>آزمون نوشتاری: {deck.name}</h2>
        {cards.length === 0 ? (
          <p className="empty">این مجموعه کارتی ندارد.</p>
        ) : (
          <>
            <p>
              {cards.length.toLocaleString('fa-IR')} سوال. این آزمون جعبه و زمان مرور کارت‌ها را
              تغییر نمی‌دهد.
            </p>
            <button className="primary" onClick={() => setQuiz(startQuiz(cards))}>
              شروع آزمون
            </button>
          </>
        )}
      </section>
    );
  }

  if (isQuizFinished(quiz)) {
    const summary = summarizeQuiz(quiz.results);
    return (
      <section>
        {back}
        <h2>نتیجه آزمون</h2>
        <p>
          <span className="ok">درست: {summary.correct.toLocaleString('fa-IR')}</span>{' '}
          <span className="bad">غلط: {summary.wrong.toLocaleString('fa-IR')}</span>
        </p>
        {summary.misses.length > 0 && (
          <ul className="list">
            {summary.misses.map((miss, i) => (
              <li key={i} className="item">
                <div className="item-main">
                  <strong>{miss.question}</strong>
                  <span className="bad">پاسخ شما: {miss.typed.trim() === '' ? '—' : miss.typed}</span>
                  <span className="ok">پاسخ درست: {miss.expected}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
        <div className="actions">
          <button
            className="primary"
            onClick={() => {
              setQuiz(null);
              setTyped('');
            }}
          >
            آزمون دوباره
          </button>
        </div>
      </section>
    );
  }

  const card = quiz.cards[quiz.index];

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (quiz === null) return;
    if (quiz.revealed === null) {
      setQuiz(submitAnswer(quiz, typed));
    } else {
      setQuiz(nextQuestion(quiz));
      setTyped('');
    }
  }

  return (
    <section className="study">
      {back}
      <div className="stats">
        <span>
          سوال {(quiz.index + 1).toLocaleString('fa-IR')} از {quiz.cards.length.toLocaleString('fa-IR')}
        </span>
      </div>
      <form className="flashcard" onSubmit={handleSubmit}>
        <p className="flashcard-question">{card?.question}</p>
        <label className="field">
          <span>پاسخ شما</span>
          <input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            readOnly={quiz.revealed !== null}
            autoFocus
          />
        </label>
        {quiz.revealed !== null && (
          <p className={quiz.revealed.correct ? 'ok' : 'bad'} role="status">
            {quiz.revealed.correct ? 'درست بود.' : `غلط بود. پاسخ درست: ${quiz.revealed.expected}`}
          </p>
        )}
        <div className="actions center">
          <button type="submit" className="primary">
            {quiz.revealed === null ? 'بررسی پاسخ' : 'سوال بعدی'}
          </button>
        </div>
      </form>
    </section>
  );
}
