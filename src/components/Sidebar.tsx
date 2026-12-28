import { GraduationCap, LogOut, X } from 'lucide-react';
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { signOut } from '../services/authService';
import { toFrenchAuthError } from '../utils/authErrors';
import { navigation } from '../utils/navigation';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSignOut() {
    setLeaving(true);
    setError('');
    try {
      await signOut();
    } catch (err) {
      setError(toFrenchAuthError(err));
      setLeaving(false);
    }
  }

  return (
    <aside className={open ? 'sidebar sidebar--open' : 'sidebar'}>
      <div className="sidebar__brand">
        <GraduationCap aria-hidden="true" />
        <span>App Prof</span>
        <button className="icon-button sidebar__close" onClick={onClose} aria-label="Fermer le menu">
          <X aria-hidden="true" />
        </button>
      </div>

      <nav className="sidebar__nav" aria-label="Navigation principale">
        {navigation.map(({ path, label, icon: Icon }) => (
          <NavLink key={path} to={path} end={path === '/'} className="sidebar__link" onClick={onClose}>
            <Icon size={19} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>

      {error && <p className="alert alert--error" role="alert">{error}</p>}
      <button className="sidebar__link sidebar__logout" onClick={handleSignOut} disabled={leaving}>
        <LogOut size={19} aria-hidden="true" />
        {leaving ? 'Déconnexion...' : 'Déconnexion'}
      </button>
    </aside>
  );
}
