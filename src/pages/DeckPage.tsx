import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import CardForm from '../components/CardForm';
import CardInfo from '../components/CardInfo';
import ClozeForm from '../components/ClozeForm';
import { buildClozeCards } from '../logic/cloze';
import type { ClozeBlank } from '../logic/cloze';
import { createCard } from '../logic/leitner';
import { useApp } from '../state/AppContext';

type CardKind = 'basic' | 'cloze';

export default function DeckPage() {
  const { deckId } = useParams();
  const { data, dispatch } = useApp();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [kind, setKind] = useState<CardKind>('basic');

  const deck = data.decks.find((d) => d.id === deckId);
  if (!deck) {
    return (
      <p className="empty">
        این مجموعه پیدا نشد. <Link to="/">بازگشت به مجموعه‌ها</Link>
      </p>
    );
  }

  const ownerId = deck.id;
  const cards = data.cards.filter((c) => c.deckId === ownerId);

  function handleDelete(id: string) {
    if (window.confirm('این کارت حذف شود؟')) {
      dispatch({ type: 'card/delete', id, now: Date.now() });
    }
  }

  function saveCloze(noteId: string, text: string, blanks: ClozeBlank[]) {
    const existing = data.cards.filter((c) => c.cloze?.noteId === noteId);
    const next = buildClozeCards(
      noteId,
      ownerId,
      text,
      blanks,
      existing,
      Date.now(),
      () => crypto.randomUUID(),
    );
    dispatch({ type: 'cloze/replace', noteId, cards: next });
  }

  return (
    <section>
      <p>
        <Link to="/">← مجموعه‌ها</Link>
      </p>
      <h2>{deck.name}</h2>

      <h3>کارت جدید</h3>
      <div className="actions tabs" role="group" aria-label="نوع کارت">
        <button
          className={kind === 'basic' ? 'primary' : ''}
          aria-pressed={kind === 'basic'}
          onClick={() => setKind('basic')}
        >
          کارت ساده
        </button>
        <button
          className={kind === 'cloze' ? 'primary' : ''}
          aria-pressed={kind === 'cloze'}
          onClick={() => setKind('cloze')}
        >
          کارت جای خالی
        </button>
      </div>
      {kind === 'basic' ? (
        <CardForm
          submitLabel="افزودن کارت"
          onSubmit={(question, answer) =>
            dispatch({
              type: 'card/add',
              card: createCard(crypto.randomUUID(), deck.id, question, answer, Date.now()),
            })
          }
        />
      ) : (
        <ClozeForm
          submitLabel="افزودن کارت‌های جای خالی"
          onSubmit={(text, blanks) => saveCloze(crypto.randomUUID(), text, blanks)}
        />
      )}

      <h3>کارت‌ها ({cards.length.toLocaleString('fa-IR')})</h3>
      {cards.length === 0 ? (
        <p className="empty">این مجموعه هنوز کارتی ندارد. اولین کارت را بالا بسازید.</p>
      ) : (
        <ul className="list">
          {cards.map((card) => (
            <li key={card.id} className="item">
              {editingId === card.id ? (
                card.cloze ? (
                  <ClozeForm
                    submitLabel="ذخیره"
                    initialText={card.cloze.text}
                    onSubmit={(text, blanks) => {
                      if (card.cloze) saveCloze(card.cloze.noteId, text, blanks);
                      setEditingId(null);
                    }}
                    onCancel={() => setEditingId(null)}
                  />
                ) : (
                  <CardForm
                    submitLabel="ذخیره"
                    initialQuestion={card.question}
                    initialAnswer={card.answer}
                    onSubmit={(question, answer) => {
                      dispatch({ type: 'card/update', id: card.id, question, answer });
                      setEditingId(null);
                    }}
                    onCancel={() => setEditingId(null)}
                  />
                )
              ) : (
                <>
                  <CardInfo card={card} />
                  <div className="actions">
                    <button onClick={() => setEditingId(card.id)}>ویرایش</button>
                    <button className="danger" onClick={() => handleDelete(card.id)}>
                      حذف
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
