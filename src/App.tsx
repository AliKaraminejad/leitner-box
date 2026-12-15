import { NavLink, Route, Routes } from 'react-router-dom';
import DecksPage from './pages/DecksPage';
import DeckPage from './pages/DeckPage';
import StudyPage from './pages/StudyPage';
import CardsPage from './pages/CardsPage';
import QuizPage from './pages/QuizPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>جعبه لایتنر</h1>
        <nav>
          <NavLink to="/" end>
            مجموعه‌ها
          </NavLink>
          <NavLink to="/cards">همه کارت‌ها</NavLink>
          <NavLink to="/settings">تنظیمات</NavLink>
        </nav>
      </header>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<DecksPage />} />
          <Route path="/decks/:deckId" element={<DeckPage />} />
          <Route path="/study/:deckId" element={<StudyPage />} />
          <Route path="/quiz/:deckId" element={<QuizPage />} />
          <Route path="/cards" element={<CardsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<p className="empty">این صفحه وجود ندارد.</p>} />
        </Routes>
      </main>
    </div>
  );
}
