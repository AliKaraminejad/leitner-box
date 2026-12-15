import { Link } from 'react-router-dom';
import { formatDateTime } from '../format';
import { dueCards, nearestReview } from '../logic/leitner';
import { useApp } from '../state/AppContext';
import type { Deck } from '../types';

export default function StudyStart({ deck }: { deck: Deck }) {
  const { data, dispatch } = useApp();
  const now = Date.now();
  const dueCount = dueCards(data.cards, deck.id, now).length;
  const nearest = nearestReview(data.cards, deck.id);

  function start(timed: boolean) {
    dispatch({ type: 'session/start', deckId: deck.id, timed, now });
  }

  return (
    <section>
      <h2>{deck.name}</h2>
      {dueCount === 0 ? (
        <p className="empty">
          {nearest === null
            ? 'این مجموعه کارتی ندارد.'
            : `کارتی برای مرور نیست. نزدیک‌ترین مرور: ${formatDateTime(nearest)}`}
        </p>
      ) : (
        <>
          <p>{dueCount.toLocaleString('fa-IR')} کارت آماده مرور است.</p>
          <div className="actions">
            <button className="primary" onClick={() => start(false)}>
              شروع جلسه
            </button>
            <button onClick={() => start(true)}>شروع جلسه زمان‌دار (۱۵ ثانیه)</button>
          </div>
        </>
      )}
      {data.cards.some((c) => c.deckId === deck.id) && (
        <p>
          <Link to={`/quiz/${deck.id}`}>آزمون نوشتاری این مجموعه</Link>
        </p>
      )}
    </section>
  );
}
