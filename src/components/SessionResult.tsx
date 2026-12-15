import { formatDuration } from '../format';
import { successPercent } from '../logic/session';
import { useApp } from '../state/AppContext';
import type { StudySession } from '../types';

interface Props {
  session: StudySession;
  finishedAt: number;
}

export default function SessionResult({ session, finishedAt }: Props) {
  const { dispatch } = useApp();

  return (
    <section>
      <h2>نتیجه جلسه</h2>
      <dl className="result">
        <dt>پاسخ درست</dt>
        <dd>{session.correct.toLocaleString('fa-IR')}</dd>
        <dt>پاسخ غلط</dt>
        <dd>{session.wrong.toLocaleString('fa-IR')}</dd>
        <dt>درصد موفقیت</dt>
        <dd>{successPercent(session).toLocaleString('fa-IR')}٪</dd>
        <dt>مدت جلسه</dt>
        <dd>{formatDuration(finishedAt - session.startedAt)}</dd>
        <dt>کارت‌هایی که جعبه‌شان تغییر کرد</dt>
        <dd>{session.changed.toLocaleString('fa-IR')}</dd>
        {session.timed && (
          <>
            <dt>کارت‌هایی که زمانشان تمام شد</dt>
            <dd>{session.timedOut.toLocaleString('fa-IR')}</dd>
          </>
        )}
      </dl>
      <div className="actions">
        <button className="primary" onClick={() => dispatch({ type: 'session/close' })}>
          بستن نتیجه
        </button>
      </div>
    </section>
  );
}
