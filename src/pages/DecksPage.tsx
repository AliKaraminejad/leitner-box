import { useState } from 'react';
import { Link } from 'react-router-dom';
import DeckForm from '../components/DeckForm';
import { isDue } from '../logic/leitner';
import { activeSession } from '../logic/session';
import { useApp } from '../state/AppContext';

export default function DecksPage() {
  const { data, dispatch } = useApp();
  const [editingId, setEditingId] = useState<string | null>(null);
  const now = Date.now();

  function handleDelete(id: string, name: string) {
    const ok = window.confirm(`مجموعه «${name}» با تمام کارت‌ها و جلسه نیمه‌تمامش حذف شود؟`);
    if (ok) dispatch({ type: 'deck/delete', id });
  }

  return (
    <section>
      <h2>مجموعه‌ها</h2>
      <DeckForm
        decks={data.decks}
        submitLabel="افزودن مجموعه"
        onSubmit={(name) => dispatch({ type: 'deck/add', deck: { id: crypto.randomUUID(), name } })}
      />

      {data.decks.length === 0 ? (
        <p className="empty">هنوز مجموعه‌ای نساخته‌اید. یک نام وارد کنید و اولین مجموعه را بسازید.</p>
      ) : (
        <ul className="list">
          {data.decks.map((deck) => {
            const deckCards = data.cards.filter((c) => c.deckId === deck.id);
            const dueCount = deckCards.filter((c) => isDue(c, now)).length;
            const hasActive = activeSession(data.session)?.deckId === deck.id;

            return (
              <li key={deck.id} className="item">
                {editingId === deck.id ? (
                  <DeckForm
                    decks={data.decks}
                    ignoreId={deck.id}
                    initialName={deck.name}
                    submitLabel="ذخیره"
                    onSubmit={(name) => {
                      dispatch({ type: 'deck/rename', id: deck.id, name });
                      setEditingId(null);
                    }}
                    onCancel={() => setEditingId(null)}
                  />
                ) : (
                  <>
                    <div className="item-main">
                      <Link to={`/decks/${deck.id}`} className="item-title">
                        {deck.name}
                      </Link>
                      <span className="muted">
                        {deckCards.length.toLocaleString('fa-IR')} کارت،{' '}
                        {dueCount.toLocaleString('fa-IR')} آماده مرور
                      </span>
                    </div>
                    <div className="actions">
                      <Link to={`/study/${deck.id}`} className="button primary">
                        {hasActive ? 'ادامه جلسه' : 'مطالعه'}
                      </Link>
                      <button onClick={() => setEditingId(deck.id)}>ویرایش</button>
                      <button className="danger" onClick={() => handleDelete(deck.id, deck.name)}>
                        حذف
                      </button>
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
