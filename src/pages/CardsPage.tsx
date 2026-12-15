import { useState } from 'react';
import CardInfo from '../components/CardInfo';
import { filterCards } from '../logic/filter';
import type { StatusFilter } from '../logic/filter';
import { useApp } from '../state/AppContext';

const STATUS_LABELS: Record<StatusFilter, string> = {
  all: 'همه',
  due: 'سررسیدشده',
  notDue: 'سررسیدنشده',
};

const STATUS_OPTIONS: StatusFilter[] = ['all', 'due', 'notDue'];

function isStatusFilter(value: string): value is StatusFilter {
  return value === 'all' || value === 'due' || value === 'notDue';
}

export default function CardsPage() {
  const { data } = useApp();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');

  const visible = filterCards(data.cards, query, status, Date.now());

  return (
    <section>
      <h2>همه کارت‌ها</h2>
      <div className="form-row">
        <label className="field">
          <span>جست‌وجو در سوال و پاسخ</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <label className="field">
          <span>وضعیت مرور</span>
          <select
            value={status}
            onChange={(e) => {
              if (isStatusFilter(e.target.value)) setStatus(e.target.value);
            }}
          >
            {STATUS_OPTIONS.map((key) => (
              <option key={key} value={key}>
                {STATUS_LABELS[key]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {data.cards.length === 0 ? (
        <p className="empty">هنوز کارتی وجود ندارد.</p>
      ) : visible.length === 0 ? (
        <p className="empty">کارتی با این جست‌وجو و فیلتر پیدا نشد.</p>
      ) : (
        <>
          <p className="muted">{visible.length.toLocaleString('fa-IR')} کارت</p>
          <ul className="list">
            {visible.map((card) => (
              <li key={card.id} className="item">
                <CardInfo card={card} deckName={data.decks.find((d) => d.id === card.deckId)?.name} />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
