import { useEffect } from 'react';
import { HashRouter, Route, Routes, useLocation } from 'react-router';
import { Layout } from './components/Layout.tsx';
import Einstufung from './pages/Einstufung.tsx';
import Entdecken from './pages/Entdecken.tsx';
import Laender from './pages/Laender.tsx';
import Land from './pages/Land.tsx';
import LernenStart from './pages/LernenStart.tsx';
import Lektion from './pages/Lektion.tsx';
import Lektionen from './pages/Lektionen.tsx';
import NichtGefunden from './pages/NichtGefunden.tsx';
import Rangliste from './pages/Rangliste.tsx';
import Tageslektion from './pages/Tageslektion.tsx';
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
          <Route path="/" element={<LernenStart />} />
          <Route path="/lektion/:id" element={<Lektion />} />
          <Route path="/lektionen" element={<Lektionen />} />
          <Route path="/tageslektion" element={<Tageslektion />} />
          <Route path="/einstufung" element={<Einstufung />} />
          <Route path="/entdecken" element={<Entdecken />} />
          <Route path="/rangliste" element={<Rangliste />} />
          <Route path="/laender" element={<Laender />} />
          <Route path="/laender/:id" element={<Land />} />
          <Route path="/vergleich" element={<Vergleich />} />
          <Route path="*" element={<NichtGefunden />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}
