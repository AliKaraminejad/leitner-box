import { Link, useParams } from 'react-router-dom';
import SessionResult from '../components/SessionResult';
import StudyCard from '../components/StudyCard';
import StudyStart from '../components/StudyStart';
import { activeSession, currentCardId } from '../logic/session';
import { useApp } from '../state/AppContext';

export default function StudyPage() {
  const { deckId } = useParams();
  const { data } = useApp();

  const deck = data.decks.find((d) => d.id === deckId);
  if (!deck) {
    return (
      <p className="empty">
        این مجموعه پیدا نشد. <Link to="/">بازگشت به مجموعه‌ها</Link>
      </p>
    );
  }

  const session = data.session;
  const active = activeSession(session);
  const back = (
    <p>
      <Link to="/">← مجموعه‌ها</Link>
    </p>
  );

  if (active !== null && active.deckId !== deck.id) {
    const other = data.decks.find((d) => d.id === active.deckId);
    return (
      <section>
        {back}
        <p className="empty">
          ابتدا جلسه نیمه‌تمام مجموعه «{other?.name ?? '؟'}» را ادامه دهید یا تمام کنید.
        </p>
        <Link to={`/study/${active.deckId}`} className="button primary">
          رفتن به آن جلسه
        </Link>
      </section>
    );
  }

  if (active !== null) {
    const cardId = currentCardId(active);
    const card = data.cards.find((c) => c.id === cardId);
    return (
      <>
        {back}
        <StudyCard session={active} card={card} />
      </>
    );
  }

  if (session !== null && session.deckId === deck.id && session.finishedAt !== null) {
    return (
      <>
        {back}
        <SessionResult session={session} finishedAt={session.finishedAt} />
      </>
    );
  }

  return (
    <>
      {back}
      <StudyStart deck={deck} />
    </>
  );
}
