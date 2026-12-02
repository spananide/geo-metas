import { useEffect } from 'react';
import { HashRouter, Route, Routes, useLocation } from 'react-router';
import { Layout } from './components/Layout.tsx';
import Kategorie from './pages/Kategorie.tsx';
import Kategorien from './pages/Kategorien.tsx';
import Laender from './pages/Laender.tsx';
import Land from './pages/Land.tsx';
import Lernen from './pages/Lernen.tsx';
import NichtGefunden from './pages/NichtGefunden.tsx';
import Quiz from './pages/Quiz.tsx';
import Start from './pages/Start.tsx';
import Statistik from './pages/Statistik.tsx';
import Vergleich from './pages/Vergleich.tsx';

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

export default function App() {
  return (
    <HashRouter>
      <ScrollManager />
      <Layout>
        <Routes>
          <Route path="/" element={<Start />} />
          <Route path="/laender" element={<Laender />} />
          <Route path="/laender/:id" element={<Land />} />
          <Route path="/vergleich" element={<Vergleich />} />
          <Route path="/kategorien" element={<Kategorien />} />
          <Route path="/kategorien/:id" element={<Kategorie />} />
          <Route path="/lernen" element={<Lernen />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/statistik" element={<Statistik />} />
          <Route path="*" element={<NichtGefunden />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}
