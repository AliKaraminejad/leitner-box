import DataTransfer from '../components/DataTransfer';
import { useApp } from '../state/AppContext';

export default function SettingsPage() {
  const { data, dispatch } = useApp();

  return (
    <section>
      <h2>تنظیمات</h2>
      <label className="check">
        <input
          type="checkbox"
          checked={data.settings.testMode}
          onChange={(e) => dispatch({ type: 'settings/testMode', value: e.target.checked })}
        />
        <span>حالت آزمایشی: فاصله مرور جعبه‌ها به‌جای روز، دقیقه باشد</span>
      </label>

      <h3>ورود و خروج داده</h3>
      <DataTransfer />
    </section>
  );
}
