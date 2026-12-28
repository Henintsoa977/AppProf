import { Menu } from 'lucide-react';
import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../hooks/useAuth';
import { navigation } from '../utils/navigation';

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const { session } = useAuth();
  const title = navigation.find((item) => item.path === pathname)?.label ?? (pathname.startsWith('/eleves/') ? 'Fiche élève' : 'App Prof');

  return (
    <div className="app">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      {menuOpen && <div className="backdrop" onClick={() => setMenuOpen(false)} />}
      <div className="app__content">
        <header className="topbar">
          <button className="icon-button topbar__menu" onClick={() => setMenuOpen(true)} aria-label="Ouvrir le menu">
            <Menu aria-hidden="true" />
          </button>
          <h1>{title}</h1>
          <span className="topbar__user">{session?.user.email}</span>
        </header>
        <main className="page">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
