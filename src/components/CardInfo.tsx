import { formatDateTime } from '../format';
import type { Flashcard } from '../types';

interface Props {
  card: Flashcard;
  deckName?: string;
}

export default function CardInfo({ card, deckName }: Props) {
  return (
    <div className="item-main">
      <strong>{card.question}</strong>
      <span>{card.answer}</span>
      <span className="muted">
        {deckName !== undefined && `${deckName} — `}جعبه {card.box.toLocaleString('fa-IR')} — مرور
        بعدی: {formatDateTime(card.nextReview)}
        {card.cloze !== null && ' — جای خالی'}
      </span>
    </div>
  );
}
